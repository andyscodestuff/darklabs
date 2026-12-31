import {isNull, Nullable} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {Assets} from "./Assets"
import {Discord, Fetcher} from "./Discord"
import {Env} from "./Env"
import {Failure} from "./Failure"
import {Projects} from "./Projects"

type UnusedRow = { id: string, used_at: number, reminded_at: number, meta: string, members: string }

export namespace CleanUp {
    const Hour = 60 * 60 * 1000
    const Day = 24 * Hour
    const RemindAfter = 14 * Day
    const RemindAgainAfter = 27 * Day
    const DeleteAfter = 30 * Day
    const Notice = DeleteAfter - RemindAgainAfter
    const RestoreFor = 7 * Day
    // Discord takes 5 messages in a row and Cloudflare 50 calls per request, the rest waits for the next day
    const PerRun = 5
    const NameLimit = 80
    // the daily run never starts at exactly the same time
    const Slack = Hour

    // when it was saved or kept last
    const UsedAt = `MAX(projects.kept_at, (SELECT saved_at FROM versions
        WHERE versions.project_id = projects.id AND versions.version = projects.version))`

    // null while nobody has to worry
    export const deletionTime = (usedAt: number, remindedAt: number, now: number): Nullable<number> => {
        if (now - usedAt < RemindAfter) {return null}
        const lastReminder = remindedAt >= usedAt + RemindAgainAfter ? remindedAt : now
        return Math.max(usedAt + DeleteAfter, lastReminder + Notice)
    }

    export const restorableUntil = (deletedAt: number): number => deletedAt + RestoreFor

    const purge = async (env: Env, now: number): Promise<number> => {
        const {results} = await env.DB.prepare("SELECT id FROM projects WHERE deleted_at < ? LIMIT ?")
            .bind(now - RestoreFor, PerRun).all<{ id: string }>()
        for (const {id} of results) {await Projects.destroy(env, id)}
        await Assets.cleanUp(env)
        return results.length
    }

    // nothing goes without the last reminder, however long the clean-up did not run
    const deleteUnused = async (env: Env, now: number): Promise<number> => {
        const {meta: {changes}} = await env.DB.prepare(`UPDATE projects SET deleted_at = ?1 WHERE deleted_at IS NULL
            AND ${UsedAt} <= ?2 AND reminded_at >= ${UsedAt} + ?3 AND reminded_at <= ?4`)
            .bind(now, now - DeleteAfter + Slack, RemindAgainAfter, now - Notice + Slack).run()
        return changes
    }

    const reminder = (origin: string, {used_at, meta, members}: UnusedRow, now: number) => {
        const {name}: { name?: string } = JSON.parse(meta)
        const title = (name ?? "Untitled").substring(0, NameLimit).replace(/[\\*_~`|<>[\]()@#]/g, "\\$&")
        const users: ReadonlyArray<string> = JSON.parse(members)
        const deletion = Math.floor((deletionTime(used_at, 0, now) ?? now) / 1000)
        return {
            users,
            content: `${users.map(id => `<@${id}>`).join(" ")} **${title}** hasn't been saved for `
                + `${Math.floor((now - used_at) / Day)} days. It gets deleted from the cloud <t:${deletion}:R>.\n`
                + `Open Darklabs to export it, or to keep it for another 30 days: ${origin}`
        }
    }

    const remind = async (env: Env, fetcher: Fetcher, origin: string, now: number): Promise<number> => {
        const {results} = await env.DB.prepare(`SELECT id, used_at, reminded_at,
                (SELECT meta FROM versions WHERE project_id = id AND version = unused.version) AS meta,
                (SELECT json_group_array(user_id) FROM members WHERE project_id = id) AS members
            FROM (SELECT id, version, reminded_at, ${UsedAt} AS used_at FROM projects WHERE deleted_at IS NULL) AS unused
            WHERE (used_at <= ?1 AND reminded_at < used_at + ?2) OR (used_at <= ?3 AND reminded_at < used_at + ?4)
            ORDER BY used_at LIMIT ?5`)
            .bind(now - RemindAfter, RemindAfter, now - RemindAgainAfter, RemindAgainAfter, PerRun).all<UnusedRow>()
        for (const row of results) {
            const {content, users} = reminder(origin, row, now)
            if (users.length > 0) {await Discord.post(env, fetcher, content, users)}
            await env.DB.prepare("UPDATE projects SET reminded_at = ? WHERE id = ?").bind(now, row.id).run()
        }
        return results.length
    }

    const work = async (env: Env, fetcher: Fetcher, origin: string, now: number) => {
        const isFirst = isNull(await env.DB.prepare("SELECT 1 FROM clean_ups WHERE day < ? LIMIT 1").bind(dayOf(now)).first())
        if (isFirst) {
            await Discord.post(env, fetcher, "Darklabs reminders work. I'll ping you here when a shared project "
                + "hasn't been saved for 14 days, and again before it gets deleted after 30.", [])
        }
        const purged = await purge(env, now)
        const deleted = await deleteUnused(env, now)
        const reminded = await remind(env, fetcher, origin, now)
        return {status: "done", reminded, deleted, purged}
    }

    const dayOf = (now: number): number => Math.floor(now / Day)

    // anybody may call this, it does its work once a day
    export const run = async (env: Env, fetcher: Fetcher, origin: string) => {
        if (!Env.isSet(env.DISCORD_CHANNEL_ID)) {throw new Failure(503, "DISCORD_CHANNEL_ID is missing")}
        const now = Date.now()
        const {meta: {changes}} = await env.DB.prepare("INSERT OR IGNORE INTO clean_ups (day) VALUES (?)").bind(dayOf(now)).run()
        if (changes === 0) {return {status: "already done today"}}
        const {status, value, error} = await Promises.tryCatch(work(env, fetcher, origin, now))
        if (status === "resolved") {return value}
        await env.DB.prepare("DELETE FROM clean_ups WHERE day = ?").bind(dayOf(now)).run()
        throw error
    }

    export const keep = async (env: Env, projectId: string): Promise<void> => {
        await env.DB.prepare("UPDATE projects SET kept_at = ? WHERE id = ? AND deleted_at IS NULL")
            .bind(Date.now(), projectId).run()
    }

    export const restore = async (env: Env, projectId: string, userId: string): Promise<void> => {
        const row = await env.DB.prepare(`UPDATE projects SET deleted_at = NULL, kept_at = ?1 WHERE id = ?2
            AND EXISTS (SELECT 1 FROM members WHERE project_id = ?2 AND user_id = ?3) RETURNING id`)
            .bind(Date.now(), projectId, userId).first()
        if (isNull(row)) {throw new Failure(404, "This project is gone")}
    }
}
