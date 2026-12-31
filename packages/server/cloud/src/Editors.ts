import {isNull, Nullable} from "@opendaw/lib-std"
import type {Env} from "./Env"

export type Editor = Readonly<{ username: string, isYou: boolean }>

export namespace Editors {
    // browsers send a sign once a minute
    const Lifetime = 3 * 60 * 1000

    export const oldestSign = (): number => Date.now() - Lifetime

    // null when the caller holds the project now, otherwise who does
    export const hold = async (env: Env, projectId: string, userId: string, client: string,
                               takeOver: boolean): Promise<Nullable<Editor>> => {
        const {meta: {changes}} = await env.DB.prepare(`INSERT INTO editors (project_id, user_id, client, seen_at)
            VALUES (?1, ?2, ?3, ?4) ON CONFLICT(project_id) DO UPDATE
            SET user_id = excluded.user_id, client = excluded.client, seen_at = excluded.seen_at
            WHERE editors.client = excluded.client OR editors.seen_at <= ?5
                OR (?6 = 1 AND editors.user_id = excluded.user_id)`)
            .bind(projectId, userId, client, Date.now(), oldestSign(), takeOver ? 1 : 0).run()
        if (changes > 0) {return null}
        const row = await env.DB.prepare(`SELECT users.id, username FROM editors
            JOIN users ON users.id = editors.user_id WHERE project_id = ?`)
            .bind(projectId).first<{ id: string, username: string }>()
        return isNull(row) ? null : {username: row.username, isYou: row.id === userId}
    }

    export const release = async (env: Env, projectId: string, client: string): Promise<void> => {
        await env.DB.prepare("DELETE FROM editors WHERE project_id = ? AND client = ?").bind(projectId, client).run()
    }
}
