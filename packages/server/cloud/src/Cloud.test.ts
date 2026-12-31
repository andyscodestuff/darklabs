import {beforeEach, describe, expect, it, vi} from "vitest"
import {Cloud} from "./Cloud"
import {Env} from "./Env"

const Origin = "https://darklabs.test"
const Day = 86_400_000

// D1 is sqlite, node brings its own
const createDatabase = () => {
    const {DatabaseSync} = process.getBuiltinModule("node:sqlite")
    const sqlite = new DatabaseSync(":memory:")
    sqlite.exec("PRAGMA foreign_keys = ON")
    const prepare = (sql: string, args: ReadonlyArray<any> = []): any => ({
        bind: (...values: ReadonlyArray<any>) => prepare(sql, values),
        first: async () => sqlite.prepare(sql).get(...args) ?? null,
        run: async () => sqlite.prepare(sql).run(...args)
    })
    const batch = async (statements: ReadonlyArray<any>) => {
        sqlite.exec("BEGIN")
        try {
            for (const statement of statements) {await statement.run()}
            sqlite.exec("COMMIT")
        } catch (error) {
            sqlite.exec("ROLLBACK")
            throw error
        }
    }
    return {sqlite, d1: {prepare, batch} as any}
}

const setup = () => {
    const {sqlite, d1} = createDatabase()
    const env: Env = {
        DB: d1, DISCORD_CLIENT_ID: "client", DISCORD_CLIENT_SECRET: "secret", DISCORD_BOT_TOKEN: "bot",
        DISCORD_SERVER_ID: "server", DISCORD_ROLE_ID: "role"
    }
    const discord = {member: {status: 200, body: {roles: ["other", "role"]} as any}, tokenStatus: 200, calls: [] as Array<string>, username: "wilf"}
    const fetcher = async (url: string, init?: RequestInit): Promise<Response> => {
        discord.calls.push(url)
        const auth = new Headers(init?.headers).get("Authorization")
        if (url.endsWith("/oauth2/token")) {
            expect(new URLSearchParams(String(init?.body)).get("redirect_uri")).toBe(`${Origin}/api/auth/callback`)
            return Response.json({access_token: "access"}, {status: discord.tokenStatus})
        }
        if (url.endsWith("/users/@me")) {
            expect(auth).toBe("Bearer access")
            return Response.json({id: "42", username: discord.username, email: "secret@mail"})
        }
        expect(auth).toBe("Bot bot")
        expect(url).toContain("/guilds/server/members/42")
        return Response.json(discord.member.body, {status: discord.member.status})
    }
    const jar = new Map<string, string>()
    const send = async (path: string, method = "GET", origin = Origin): Promise<Response> => {
        const headers = new Headers({Cookie: [...jar].map(([name, value]) => `${name}=${value}`).join("; ")})
        if (method !== "GET") {headers.set("Origin", origin)}
        const response = await Cloud.handle(new Request(`${Origin}${path}`, {method, headers}), env, fetcher)
        response.headers.getSetCookie().forEach(cookie => {
            const [pair] = cookie.split(";")
            const [name, value] = pair.split("=")
            if (cookie.includes("Max-Age=0")) {jar.delete(name)} else {jar.set(name, value)}
        })
        return response
    }
    const login = async (): Promise<string> => {
        const start = await send("/api/auth/login")
        const state = new URL(start.headers.get("Location")!).searchParams.get("state")
        return (await send(`/api/auth/callback?code=abc&state=${state}`)).text()
    }
    const session = async () => (await send("/api/session")).json<any>()
    const count = (table: string) => (sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as any).n
    return {env, discord, jar, send, login, session, sqlite, count, fetcher}
}

describe("Cloud", () => {
    beforeEach(() => {
        vi.useRealTimers()
        vi.spyOn(console, "error").mockImplementation(() => {})
        vi.spyOn(console, "warn").mockImplementation(() => {})
    })

    it("names what is missing and offers no login until it is complete", async () => {
        const {env, fetcher} = setup()
        const partial = {...env, DISCORD_BOT_TOKEN: ""}
        const get = (path: string) => Cloud.handle(new Request(`${Origin}${path}`), partial, fetcher)
        expect(await (await get("/api/health")).json()).toEqual({status: "ok", missing: ["DISCORD_BOT_TOKEN"]})
        expect(await (await get("/api/session")).json()).toEqual({available: false, user: null})
        expect((await get("/api/auth/login")).status).toBe(503)
    })

    it("logs in a member with the role and stores nothing but id and username", async () => {
        const {login, session, sqlite, jar} = setup()
        expect(await session()).toEqual({available: true, user: null})
        expect(await login()).toContain("You are logged in")
        expect(await session()).toEqual({available: true, user: {username: "wilf"}})
        expect(Object.keys(sqlite.prepare("SELECT * FROM users").get()!)).toEqual(["id", "username", "role_checked_at"])
        const row = sqlite.prepare("SELECT token_hash FROM sessions").get() as any
        expect(row.token_hash).not.toBe(jar.get("__Host-session"))
    })

    it("asks Discord for the identity only", async () => {
        const {send} = setup()
        const url = new URL((await send("/api/auth/login")).headers.get("Location")!)
        expect(url.searchParams.get("scope")).toBe("identify")
        expect(url.toString()).not.toContain("secret")
    })

    it.each([
        ["without the role", 200, {roles: ["other"]}, "You need the Darklabs role"],
        ["outside the server", 404, {code: 10007}, "You need the Darklabs role"],
        ["with a wrong server id", 404, {code: 10004}, "didn't let our bot check"],
        ["with a wrong bot token", 401, {code: 0}, "didn't let our bot check"]
    ])("turns away %s", async (_, status, body, message) => {
        const {discord, login, session, jar} = setup()
        discord.member = {status, body}
        expect(await login()).toContain(message)
        expect(jar.size).toBe(0)
        expect((await session()).user).toBeNull()
    })

    it("refuses a callback that this browser did not start", async () => {
        const {send, discord, jar} = setup()
        expect(await (await send("/api/auth/callback?code=abc&state=forged")).text()).toContain("didn't work")
        await send("/api/auth/login")
        expect(await (await send("/api/auth/callback?code=abc&state=forged")).text()).toContain("didn't work")
        expect(await (await send("/api/auth/callback?code=abc")).text()).toContain("didn't work")
        expect(discord.calls).toEqual([])
        expect(jar.size).toBe(0)
    })

    it("reports a refused code and a cancelled login", async () => {
        const {send, discord, login} = setup()
        discord.tokenStatus = 401
        expect(await login()).toContain("didn't work")
        const state = new URL((await send("/api/auth/login")).headers.get("Location")!).searchParams.get("state")
        expect(await (await send(`/api/auth/callback?error=access_denied&state=${state}`)).text()).toContain("cancelled")
    })

    it("logs out this browser only", async () => {
        const {login, send, session, count, jar} = setup()
        await login()
        const first = jar.get("__Host-session")!
        await login()
        await send("/api/auth/logout", "POST")
        expect((await session()).user).toBeNull()
        jar.set("__Host-session", first)
        expect((await session()).user).toEqual({username: "wilf"})
        expect(count("sessions")).toBe(1)
    })

    it("deletes everything about the user", async () => {
        const {login, send, session, count} = setup()
        expect((await send("/api/account", "DELETE")).status).toBe(401)
        await login()
        expect((await send("/api/account", "DELETE")).status).toBe(200)
        expect([count("users"), count("sessions")]).toEqual([0, 0])
        expect((await session()).user).toBeNull()
    })

    it("refuses changes sent by another site", async () => {
        const {login, send, count} = setup()
        await login()
        expect((await send("/api/account", "DELETE", "https://evil.test")).status).toBe(403)
        expect((await send("/api/auth/logout", "POST", "https://evil.test")).status).toBe(403)
        expect(count("sessions")).toBe(1)
    })

    it("checks the role once a day and logs out everywhere when it is gone", async () => {
        const {login, session, discord, count} = setup()
        await login()
        const calls = discord.calls.length
        await session()
        expect(discord.calls.length).toBe(calls)
        vi.useFakeTimers({now: Date.now() + Day + 1000, toFake: ["Date"]})
        expect((await session()).user).toEqual({username: "wilf"})
        await session()
        expect(discord.calls.length).toBe(calls + 1)
        discord.member = {status: 200, body: {roles: []}}
        vi.setSystemTime(Date.now() + Day + 1000)
        expect((await session()).user).toBeNull()
        expect(count("sessions")).toBe(0)
    })

    it("survives a short outage of Discord but not a long one", async () => {
        const {login, session, discord} = setup()
        await login()
        const start = Date.now()
        discord.member = {status: 503, body: {}}
        vi.useFakeTimers({now: start + 2 * Day, toFake: ["Date"]})
        expect((await session()).user).toEqual({username: "wilf"})
        vi.setSystemTime(start + 4 * Day)
        expect((await session()).user).toBeNull()
    })

    it("ends a session after 30 days and clears old ones", async () => {
        const {login, session, count} = setup()
        await login()
        vi.useFakeTimers({now: Date.now() + 31 * Day, toFake: ["Date"]})
        expect((await session()).user).toBeNull()
        await login()
        expect(count("sessions")).toBe(1)
    })

    it("answers unknown addresses with 404", async () => {
        const {send} = setup()
        expect((await send("/api/nothing")).status).toBe(404)
    })
})
