import {isNull, Nullable} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import type {Env} from "./Env"
import {Members} from "./Members"
import {Assets} from "./Assets"
import {CleanUp} from "./CleanUp"
import {Editors} from "./Editors"
import {Failure} from "./Failure"

type VersionRow = { version: number, saved_at: number }

export type NewVersion = Readonly<{
    projectId: string
    userId: string
    base: number
    meta: string
    assets: ReadonlyArray<string>
    file: ArrayBuffer
}>

export namespace Projects {
    const FileLimit = 64 * 1024 ** 2
    const MetaLimit = 256 * 1024
    const Day = 24 * 60 * 60 * 1000
    const KeptSaves = 10
    const KeptDays = 7

    export const list = async (env: Env, userId: string) => {
        const {results} = await env.DB.prepare(`SELECT projects.id, versions.version, versions.meta,
                versions.saved_at AS savedAt, users.username AS savedBy, kept_at, reminded_at, deleted_at,
                (SELECT COUNT(*) FROM members WHERE members.project_id = projects.id) AS members,
                (SELECT username FROM editors JOIN users ON users.id = editors.user_id
                    WHERE editors.project_id = projects.id AND editors.seen_at > ?1) AS editor
            FROM members AS mine
            JOIN projects ON projects.id = mine.project_id
            JOIN versions ON versions.project_id = projects.id AND versions.version = projects.version
            LEFT JOIN users ON users.id = versions.saved_by
            WHERE mine.user_id = ?2 ORDER BY versions.saved_at DESC`).bind(Editors.oldestSign(), userId).all<{
            id: string, version: number, meta: string, savedAt: number, savedBy: Nullable<string>, members: number,
            editor: Nullable<string>, kept_at: number, reminded_at: number, deleted_at: Nullable<number>
        }>()
        const now = Date.now()
        return results.map(({meta, kept_at, reminded_at, deleted_at, ...rest}) => ({
            ...rest, meta: JSON.parse(meta),
            deletesAt: isNull(deleted_at) ? CleanUp.deletionTime(Math.max(kept_at, rest.savedAt), reminded_at, now) : null,
            restorableUntil: isNull(deleted_at) ? null : CleanUp.restorableUntil(deleted_at)
        }))
    }

    export const requireMember = async (env: Env, projectId: string, userId: string): Promise<void> => {
        const row = await env.DB.prepare(`SELECT deleted_at FROM members
            JOIN projects ON projects.id = project_id WHERE project_id = ? AND user_id = ?`)
            .bind(projectId, userId).first<{ deleted_at: Nullable<number> }>()
        if (isNull(row)) {throw new Failure(404, "This project is not shared with you")}
        if (!isNull(row.deleted_at)) {
            throw new Failure(410, "Nobody used this project for 30 days, so it was deleted. You can restore it in the Shared tab")
        }
    }

    export const latest = async (env: Env, projectId: string): Promise<number> => {
        const row = await env.DB.prepare("SELECT version FROM projects WHERE id = ?")
            .bind(projectId).first<{ version: number }>()
        return row?.version ?? 0
    }

    export const versions = async (env: Env, projectId: string) => {
        const {results} = await env.DB.prepare(`SELECT version, saved_at AS savedAt, users.username AS savedBy
            FROM versions LEFT JOIN users ON users.id = versions.saved_by WHERE project_id = ? ORDER BY version DESC`)
            .bind(projectId).all()
        return results
    }

    export const version = async (env: Env, projectId: string, version: number) => {
        const row = await env.DB.prepare("SELECT meta FROM versions WHERE project_id = ? AND version = ?")
            .bind(projectId, version).first<{ meta: string }>()
        if (isNull(row)) {throw new Failure(404, "This version is gone")}
        const {results} = await env.DB.prepare(`SELECT assets.id, kind, size, meta FROM version_assets
            JOIN assets ON assets.id = version_assets.asset_id WHERE project_id = ? AND version = ?`)
            .bind(projectId, version).all<{ id: string, kind: string, size: number, meta: string }>()
        return {
            version, meta: JSON.parse(row.meta),
            assets: results.map(({meta, ...rest}) => ({...rest, meta: JSON.parse(meta)}))
        }
    }

    export const readFile = async (env: Env, projectId: string, version: number): Promise<Response> => {
        const row = await env.DB.prepare("SELECT file FROM versions WHERE project_id = ? AND version = ?")
            .bind(projectId, version).first<{ file: string }>()
        if (isNull(row)) {throw new Failure(404, "This version is gone")}
        return Assets.fileResponse(env, row.file)
    }

    export const readAsset = async (env: Env, projectId: string, assetId: string): Promise<Response> => {
        const row = await env.DB.prepare("SELECT 1 FROM version_assets WHERE project_id = ? AND asset_id = ? LIMIT 1")
            .bind(projectId, assetId).first()
        if (isNull(row)) {throw new Failure(404, "This file does not belong to the project")}
        return Assets.read(env, assetId)
    }

    export const store = async (env: Env, {projectId, userId, base, meta, assets, file}: NewVersion): Promise<number> => {
        if (file.byteLength === 0 || file.byteLength > FileLimit || meta.length > MetaLimit) {
            throw new Failure(400, "This project cannot be stored")
        }
        const current = await latest(env, projectId)
        if (current > 0 || base > 0) {await requireMember(env, projectId, userId)}
        if (current !== base) {throw new Failure(409, "Somebody saved a newer version")}
        if ((await Assets.missing(env, assets)).length > 0) {throw new Failure(422, "Some files are not uploaded")}
        if (await Assets.usedStorage(env) + file.byteLength > Assets.StorageLimit) {
            throw new Failure(507, "The cloud storage is full")
        }
        const version = base + 1
        const now = Date.now()
        // its own name, so that two saves at the same time never write to one file
        const key = `projects/${projectId}/${crypto.randomUUID()}.od`
        await env.FILES.put(key, file)
        const created = base === 0 ? [
            env.DB.prepare("INSERT INTO projects (id, version) VALUES (?, 0)").bind(projectId),
            env.DB.prepare("INSERT INTO members (project_id, user_id, permission, joined_at) VALUES (?, ?, 'edit', ?)")
                .bind(projectId, userId, now)
        ] : []
        const {status, error} = await Promises.tryCatch(env.DB.batch([
            ...created,
            env.DB.prepare(`INSERT INTO versions (project_id, version, file, size, meta, saved_at, saved_by)
                VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(projectId, version, key, file.byteLength, meta, now, userId),
            env.DB.prepare(`INSERT INTO version_assets (project_id, version, asset_id)
                SELECT DISTINCT ?, ?, value FROM json_each(?)`).bind(projectId, version, JSON.stringify(assets)),
            env.DB.prepare("UPDATE projects SET version = ? WHERE id = ?").bind(version, projectId)
        ]))
        if (status === "rejected") {
            await env.FILES.delete(key)
            if (await latest(env, projectId) !== base) {throw new Failure(409, "Somebody saved a newer version")}
            throw error
        }
        await tidy(prune(env, projectId, now))
        return version
    }

    // the next save tidies up again, so a failure here must not fail the save
    const tidy = async (promise: Promise<void>): Promise<void> => {
        const {status, error} = await Promises.tryCatch(promise)
        if (status === "rejected") {console.error("clean-up failed", error)}
    }

    const prune = async (env: Env, projectId: string, now: number): Promise<void> => {
        const {results} = await env.DB.prepare(
            "SELECT version, saved_at FROM versions WHERE project_id = ? ORDER BY version DESC")
            .bind(projectId).all<VersionRow>()
        const outdated = outdatedVersions(results, now)
        if (outdated.length > 0) {
            const {results: removed} = await env.DB.prepare(`DELETE FROM versions WHERE project_id = ?
                AND version IN (SELECT value FROM json_each(?)) RETURNING file`)
                .bind(projectId, JSON.stringify(outdated)).all<{ file: string }>()
            if (removed.length > 0) {await env.FILES.delete(removed.map(({file}) => file))}
        }
        await Assets.cleanUp(env)
    }

    // expects the newest first
    export const outdatedVersions = (rows: ReadonlyArray<VersionRow>, now: number): ReadonlyArray<number> => {
        const days = new Set<number>()
        return rows.filter(({saved_at}, index) => {
            const day = Math.floor(saved_at / Day)
            const lastOfDay = !days.has(day)
            days.add(day)
            return index >= KeptSaves && !(lastOfDay && now - saved_at < KeptDays * Day)
        }).map(({version}) => version)
    }

    // the last member to leave takes the project out of the cloud
    export const leave = async (env: Env, projectId: string, userId: string): Promise<void> => {
        await Members.remove(env, projectId, userId)
        const remaining = await env.DB.prepare("SELECT 1 FROM members WHERE project_id = ? LIMIT 1").bind(projectId).first()
        if (!isNull(remaining)) {return}
        await destroy(env, projectId)
        await tidy(Assets.cleanUp(env))
    }

    export const destroy = async (env: Env, projectId: string): Promise<void> => {
        const {results} = await env.DB.prepare("SELECT file FROM versions WHERE project_id = ?")
            .bind(projectId).all<{ file: string }>()
        await env.DB.batch([
            env.DB.prepare(`UPDATE assets SET used_at = 0 WHERE id IN
                (SELECT asset_id FROM version_assets WHERE project_id = ?)`).bind(projectId),
            env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(projectId)
        ])
        if (results.length > 0) {await env.FILES.delete(results.map(({file}) => file))}
    }
}
