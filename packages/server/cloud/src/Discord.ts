import {isDefined, panic} from "@opendaw/lib-std"
import type {Env} from "./Env"
import {Failure} from "./Failure"

export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>

export type DiscordUser = Readonly<{ id: string, username: string }>

export namespace Discord {
    const Api = "https://discord.com/api/v10"
    // Discord refuses requests without this form
    const UserAgent = "DiscordBot (https://github.com/andyscodestuff/darklabs, 1.0)"

    export const loginUrl = (env: Env, redirectUri: string, state: string): string =>
        `https://discord.com/oauth2/authorize?${new URLSearchParams({
            client_id: env.DISCORD_CLIENT_ID, response_type: "code", scope: "identify", redirect_uri: redirectUri, state
        })}`

    export const identify = async (env: Env, fetcher: Fetcher, code: string, redirectUri: string): Promise<DiscordUser> => {
        const tokenResponse = await fetcher(`${Api}/oauth2/token`, {
            method: "POST",
            headers: {"Content-Type": "application/x-www-form-urlencoded", "User-Agent": UserAgent},
            body: new URLSearchParams({
                client_id: env.DISCORD_CLIENT_ID,
                client_secret: env.DISCORD_CLIENT_SECRET,
                grant_type: "authorization_code",
                redirect_uri: redirectUri,
                code
            }).toString()
        })
        if (!tokenResponse.ok) {return panic(`Discord token request failed (${tokenResponse.status})`)}
        const {access_token} = await tokenResponse.json<{access_token?: string}>()
        if (!isDefined(access_token)) {return panic("Discord sent no token")}
        const userResponse = await fetcher(`${Api}/users/@me`, {
            headers: {"Authorization": `Bearer ${access_token}`, "User-Agent": UserAgent}
        })
        if (!userResponse.ok) {return panic(`Discord user request failed (${userResponse.status})`)}
        const {id, username} = await userResponse.json<Partial<DiscordUser>>()
        return isDefined(id) && isDefined(username) ? {id, username} : panic("Discord sent no user")
    }

    export const hasRole = async (env: Env, fetcher: Fetcher, userId: string): Promise<boolean> => {
        const response = await fetcher(`${Api}/guilds/${env.DISCORD_SERVER_ID}/members/${userId}`, {
            headers: {"Authorization": `Bot ${env.DISCORD_BOT_TOKEN}`, "User-Agent": UserAgent}
        })
        const body = await response.json<{code?: number, roles?: ReadonlyArray<string>}>()
        // 10007: not a member, any other 404 means a wrong server id
        if (response.status === 404 && body.code === 10007) {return false}
        if (!response.ok) {return panic(`Discord member request failed (${response.status}, code ${body.code})`)}
        return body.roles?.includes(env.DISCORD_ROLE_ID) ?? false
    }

    export const post = async (env: Env, fetcher: Fetcher, content: string, users: ReadonlyArray<string>): Promise<void> => {
        const response = await fetcher(`${Api}/channels/${env.DISCORD_CHANNEL_ID}/messages`, {
            method: "POST",
            headers: {
                "Authorization": `Bot ${env.DISCORD_BOT_TOKEN}`, "Content-Type": "application/json", "User-Agent": UserAgent
            },
            // names in the text must not ping anybody else
            body: JSON.stringify({content, allowed_mentions: {parse: [], users}})
        })
        if (response.ok) {return}
        console.error("Discord message failed", response.status, await response.text())
        throw new Failure(502, response.status === 403
            ? "The bot is not allowed to write in the reminder channel"
            : response.status === 404
                ? "The bot can't find the reminder channel, check DISCORD_CHANNEL_ID"
                : `Discord refused the message (${response.status})`)
    }
}
