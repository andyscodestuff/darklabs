import {isNull, Option, TimeSpan} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import type {Env} from "./Env"
import {Discord, DiscordUser, Fetcher} from "./Discord"

type SessionRow = { id: string, username: string, role_checked_at: number, expires_at: number }

export namespace Sessions {
    export const Lifetime = TimeSpan.days(30)
    const RoleCheckInterval = TimeSpan.days(1)
    // how long a session outlives its last check while Discord does not answer
    const RoleCheckGrace = TimeSpan.days(3)

    const toHex = (bytes: Uint8Array): string =>
        Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("")

    export const randomToken = (): string => toHex(crypto.getRandomValues(new Uint8Array(32)))

    export const hash = async (token: string): Promise<string> =>
        toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))))

    export const create = async (env: Env, {id, username}: DiscordUser): Promise<string> => {
        const token = randomToken()
        const now = Date.now()
        await env.DB.batch([
            env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now),
            env.DB.prepare(`INSERT INTO users (id, username, role_checked_at) VALUES (?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET username = excluded.username, role_checked_at = excluded.role_checked_at`)
                .bind(id, username, now),
            env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
                .bind(await hash(token), id, now + Lifetime.millis())
        ])
        return token
    }

    export const find = async (env: Env, fetcher: Fetcher, token: string): Promise<Option<DiscordUser>> => {
        const row = await env.DB.prepare(`SELECT users.id, users.username, users.role_checked_at, sessions.expires_at
            FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ?`)
            .bind(await hash(token)).first<SessionRow>()
        const now = Date.now()
        if (isNull(row) || row.expires_at < now) {return Option.None}
        const {id, username, role_checked_at} = row
        const age = now - role_checked_at
        if (age < RoleCheckInterval.millis()) {return Option.wrap({id, username})}
        const {status, value: hasRole, error} = await Promises.tryCatch(Discord.hasRole(env, fetcher, id))
        if (status === "rejected") {
            console.warn("role check failed", error)
            return age < RoleCheckGrace.millis() ? Option.wrap({id, username}) : Option.None
        }
        if (!hasRole) {
            await removeAll(env, id)
            return Option.None
        }
        await env.DB.prepare("UPDATE users SET role_checked_at = ? WHERE id = ?").bind(now, id).run()
        return Option.wrap({id, username})
    }

    export const remove = async (env: Env, token: string): Promise<void> => {
        await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await hash(token)).run()
    }

    export const removeAll = async (env: Env, userId: string): Promise<void> => {
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).run()
    }

    export const deleteUser = async (env: Env, userId: string): Promise<void> => {
        await env.DB.batch([
            env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
            env.DB.prepare("DELETE FROM users WHERE id = ?").bind(userId)
        ])
    }
}
