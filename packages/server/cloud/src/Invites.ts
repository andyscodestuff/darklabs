import {isNull} from "@opendaw/lib-std"
import type {Env} from "./Env"
import {Failure} from "./Failure"
import {Members} from "./Members"
import {Sessions} from "./Sessions"

export namespace Invites {
    const Lifetime = 7 * 24 * 60 * 60 * 1000

    export const create = async (env: Env, projectId: string): Promise<string> => {
        const code = Sessions.randomToken()
        const now = Date.now()
        await env.DB.batch([
            env.DB.prepare("DELETE FROM invites WHERE expires_at < ?").bind(now),
            env.DB.prepare("INSERT INTO invites (code_hash, project_id, expires_at) VALUES (?, ?, ?)")
                .bind(await Sessions.hash(code), projectId, now + Lifetime)
        ])
        return code
    }

    export const accept = async (env: Env, code: string, userId: string): Promise<string> => {
        const row = await env.DB.prepare("SELECT project_id FROM invites WHERE code_hash = ? AND expires_at > ?")
            .bind(await Sessions.hash(code), Date.now()).first<{ project_id: string }>()
        if (isNull(row)) {throw new Failure(410, "This invite link has ended. Ask for a new one.")}
        await Members.add(env, row.project_id, userId)
        return row.project_id
    }

    export const removeAll = async (env: Env, projectId: string): Promise<void> => {
        await env.DB.prepare("DELETE FROM invites WHERE project_id = ?").bind(projectId).run()
    }
}
