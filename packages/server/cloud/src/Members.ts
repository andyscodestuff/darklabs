import type {Env} from "./Env"
import {Failure} from "./Failure"
import {Invites} from "./Invites"

type MemberRow = { id: string, username: string }

export type Member = Readonly<{ id: string, username: string, isOwner: boolean, isYou: boolean }>

export namespace Members {
    export const list = async (env: Env, projectId: string, userId: string): Promise<ReadonlyArray<Member>> => {
        const {results} = await env.DB.prepare(`SELECT users.id, username FROM members
            JOIN users ON users.id = members.user_id WHERE project_id = ? ORDER BY joined_at, members.rowid`)
            .bind(projectId).all<MemberRow>()
        return results.map(({id, username}, index) => ({id, username, isOwner: index === 0, isYou: id === userId}))
    }

    export const add = async (env: Env, projectId: string, userId: string): Promise<void> => {
        await env.DB.prepare(`INSERT OR IGNORE INTO members (project_id, user_id, permission, joined_at)
            VALUES (?, ?, 'edit', ?)`).bind(projectId, userId, Date.now()).run()
    }

    export const remove = async (env: Env, projectId: string, userId: string): Promise<void> => {
        await env.DB.batch([
            env.DB.prepare("DELETE FROM editors WHERE project_id = ? AND user_id = ?").bind(projectId, userId),
            env.DB.prepare("DELETE FROM members WHERE project_id = ? AND user_id = ?").bind(projectId, userId)
        ])
    }

    // an open invite link would let them right back in, so it ends too
    export const removeOther = async (env: Env, projectId: string, userId: string, otherId: string): Promise<void> => {
        const members = await list(env, projectId, userId)
        if (!members.some(({isOwner, isYou}) => isOwner && isYou)) {
            throw new Failure(403, "Only the owner can remove members")
        }
        if (otherId === userId) {throw new Failure(400, "Stop sharing to leave the project")}
        await Invites.removeAll(env, projectId)
        await remove(env, projectId, otherId)
    }
}
