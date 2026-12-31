import {expect} from "vitest"
import {Cloud} from "./Cloud"
import {Env} from "./Env"

export const Origin = "https://darklabs.test"

// D1 is sqlite, node brings its own
const createBucket = () => {
    const files = new Map<string, Uint8Array>()
    const bytesOf = async (body: any) => new Uint8Array(await new Response(body).arrayBuffer())
    const uploads = new Map<string, Map<number, Uint8Array>>()
    const bucket: any = {
        put: async (key: string, body: any) => {
            files.set(key, await bytesOf(body))
            return {size: files.get(key)!.byteLength}
        },
        get: async (key: string) => files.has(key) ? {size: files.get(key)!.byteLength, body: files.get(key)} : null,
        delete: async (keys: string | ReadonlyArray<string>) => [keys].flat().forEach(key => files.delete(key)),
        createMultipartUpload: async () => {
            const uploadId = crypto.randomUUID()
            uploads.set(uploadId, new Map())
            return {uploadId}
        },
        resumeMultipartUpload: (key: string, uploadId: string) => ({
            uploadPart: async (partNumber: number, body: any) => {
                uploads.get(uploadId)!.set(partNumber, await bytesOf(body))
                return {partNumber, etag: `etag${partNumber}`}
            },
            complete: async (parts: ReadonlyArray<{partNumber: number}>) => {
                const chunks = parts.map(({partNumber}) => uploads.get(uploadId)!.get(partNumber)!)
                files.set(key, new Uint8Array(chunks.flatMap(chunk => [...chunk])))
                return {size: files.get(key)!.byteLength}
            }
        })
    }
    return {files, bucket}
}

const createDatabase = () => {
    const {DatabaseSync} = process.getBuiltinModule("node:sqlite")
    const sqlite = new DatabaseSync(":memory:")
    sqlite.exec("PRAGMA foreign_keys = ON")
    const prepare = (sql: string, args: ReadonlyArray<any> = []): any => ({
        bind: (...values: ReadonlyArray<any>) => prepare(sql, values),
        first: async () => sqlite.prepare(sql).get(...args) ?? null,
        all: async () => ({results: sqlite.prepare(sql).all(...args)}),
        run: async () => ({meta: {changes: Number(sqlite.prepare(sql).run(...args).changes)}})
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

export const setup = () => {
    const {files, bucket} = createBucket()
    const {sqlite, d1} = createDatabase()
    const env: Env = {
        DB: d1, FILES: bucket, DISCORD_CLIENT_ID: "client", DISCORD_CLIENT_SECRET: "secret", DISCORD_BOT_TOKEN: "bot",
        DISCORD_SERVER_ID: "server", DISCORD_ROLE_ID: "role"
    }
    const discord = {member: {status: 200, body: {roles: ["other", "role"]} as any}, tokenStatus: 200, calls: [] as Array<string>, posts: [] as Array<any>, postStatus: 200, username: "wilf", id: "42"}
    const fetcher = async (url: string, init?: RequestInit): Promise<Response> => {
        discord.calls.push(url)
        const auth = new Headers(init?.headers).get("Authorization")
        if (url.endsWith("/oauth2/token")) {
            expect(new URLSearchParams(String(init?.body)).get("redirect_uri")).toBe(`${Origin}/api/auth/callback`)
            return Response.json({access_token: "access"}, {status: discord.tokenStatus})
        }
        if (url.endsWith("/users/@me")) {
            expect(auth).toBe("Bearer access")
            return Response.json({id: discord.id, username: discord.username, email: "secret@mail"})
        }
        expect(auth).toBe("Bot bot")
        if (url.endsWith("/channels/channel/messages")) {
            if (discord.postStatus === 200) {discord.posts.push(JSON.parse(String(init?.body)))}
            return Response.json({}, {status: discord.postStatus})
        }
        expect(url).toContain(`/guilds/server/members/${discord.id}`)
        return Response.json(discord.member.body, {status: discord.member.status})
    }
    const jar = new Map<string, string>()
    const send = async (path: string, method = "GET", origin = Origin, body?: BodyInit): Promise<Response> => {
        const headers = new Headers({Cookie: [...jar].map(([name, value]) => `${name}=${value}`).join("; ")})
        if (method !== "GET") {headers.set("Origin", origin)}
        if (body instanceof Uint8Array) {headers.set("Content-Length", String(body.byteLength))}
        const response = await Cloud.handle(new Request(`${Origin}${path}`, {method, headers, body}), env, fetcher)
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
    return {env, files, discord, jar, send, login, session, sqlite, count, fetcher}
}
