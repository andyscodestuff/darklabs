import {isNull} from "@opendaw/lib-std"
import type {Env} from "./Env"
import {Failure} from "./Failure"
import {Members} from "./Members"
import {Sessions} from "./Sessions"

export namespace Invites {
    const Lifetime = 7 * 24 * 60 * 60 * 1000

    const CodeLength = 32

    // the same link every time, asking for it starts its week again
    export const link = async (env: Env, projectId: string): Promise<string> => {
        const now = Date.now()
        const row = await env.DB.prepare(`INSERT INTO invites (project_id, code, expires_at) VALUES (?1, ?2, ?3)
            ON CONFLICT(project_id) DO UPDATE SET expires_at = excluded.expires_at,
                code = CASE WHEN invites.expires_at > ?4 THEN invites.code ELSE excluded.code END
            RETURNING code`)
            .bind(projectId, Sessions.randomToken().substring(0, CodeLength), now + Lifetime, now)
            .first<{ code: string }>()
        if (isNull(row)) {throw new Failure(500, "Could not create the invite link")}
        return row.code
    }

    export const accept = async (env: Env, code: string, userId: string): Promise<string> => {
        const row = await env.DB.prepare(`SELECT project_id FROM invites
            JOIN projects ON projects.id = project_id WHERE code = ? AND expires_at > ? AND deleted_at IS NULL`)
            .bind(code, Date.now()).first<{ project_id: string }>()
        if (isNull(row)) {throw new Failure(410, "This invite link has ended. Ask for a new one.")}
        await Members.add(env, row.project_id, userId)
        return row.project_id
    }

    export const reset = async (env: Env, projectId: string): Promise<void> => {
        await env.DB.prepare("DELETE FROM invites WHERE project_id = ?").bind(projectId).run()
    }
}
