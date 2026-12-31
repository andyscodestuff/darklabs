import {beforeEach, describe, expect, it, vi} from "vitest"
import {Assets} from "./Assets"
import {Projects} from "./Projects"
import {Origin, setup} from "./testing"

const Day = 86_400_000
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`
const P = id(1)

const studio = async () => {
    const context = setup()
    const {send, login, discord, jar} = context
    const post = (path: string, body: unknown) => send(path, "POST", Origin, JSON.stringify(body))
    const upload = async (assetId: string, bytes: Uint8Array, size = bytes.byteLength) => {
        const reserved = await post(`/api/assets/${assetId}`, {kind: "sample", size, meta: {name: "kick"}})
        return reserved.ok ? send(`/api/assets/${assetId}`, "PUT", Origin, bytes as BodyInit) : reserved
    }
    const save = (project: string, base: number, assets: ReadonlyArray<string> = [], text = `v${base + 1}`) => {
        const form = new FormData()
        form.set("info", JSON.stringify({base, assets, meta: {name: "Night Drive"}}))
        form.set("file", new Blob([text]))
        return send(`/api/projects/${project}/versions`, "POST", Origin, form)
    }
    const as = async (user: string) => {
        jar.clear()
        discord.id = user
        discord.username = `user${user}`
        await login()
    }
    const join = (project: string, user: string, permission: string) => context.sqlite
        .prepare("INSERT INTO members VALUES (?, ?, ?, ?)").run(project, user, permission, Date.now() + 1)
    await login()
    return {...context, post, upload, save, as, join}
}

describe("Projects", () => {
    beforeEach(() => {
        vi.useRealTimers()
        vi.spyOn(console, "error").mockImplementation(() => {})
    })

    it("needs a login", async () => {
        const {send} = setup()
        expect((await send("/api/projects")).status).toBe(401)
        expect((await send(`/api/assets/${id(2)}`, "PUT")).status).toBe(401)
    })

    it("stores a project with its files and gives everything back", async () => {
        const {send, post, upload, save} = await studio()
        const bytes = new Uint8Array([1, 2, 3])
        expect(await (await post("/api/assets/missing", {ids: [id(2)]})).json()).toEqual({missing: [id(2)]})
        expect((await save(P, 0, [id(2)])).status).toBe(422)
        expect((await upload(id(2), bytes)).status).toBe(200)
        expect(await (await post("/api/assets/missing", {ids: [id(2), id(3)]})).json()).toEqual({missing: [id(3)]})
        expect(await (await save(P, 0, [id(2)])).json()).toEqual({version: 1})
        const {projects} = await (await send("/api/projects")).json<any>()
        expect(projects).toMatchObject([{id: P, version: 1, savedBy: "wilf", members: 1, meta: {name: "Night Drive"}}])
        const version = await (await send(`/api/projects/${P}/versions/latest`)).json()
        expect(version).toEqual({version: 1, meta: {name: "Night Drive"},
            assets: [{id: id(2), kind: "sample", size: 3, meta: {name: "kick"}}]})
        expect(await (await send(`/api/projects/${P}/versions/1/file`)).text()).toBe("v1")
        expect(new Uint8Array(await (await send(`/api/projects/${P}/assets/${id(2)}`)).arrayBuffer())).toEqual(bytes)
    })

    it("refuses a save on top of an outdated version and keeps the newer one", async () => {
        const {send, save, files} = await studio()
        await save(P, 0)
        await save(P, 1)
        expect((await save(P, 1, [], "late")).status).toBe(409)
        expect((await save(P, 0, [], "late")).status).toBe(409)
        expect(await (await send(`/api/projects/${P}/versions/latest/file`)).text()).toBe("v2")
        expect(files.size).toBe(2)
    })

    it("lets only one of two saves at the same moment win", async () => {
        const {send, save, files} = await studio()
        await save(P, 0)
        const statuses = (await Promise.all([save(P, 1, [], "a"), save(P, 1, [], "b")])).map(({status}) => status)
        expect(statuses.toSorted()).toEqual([200, 409])
        expect(["a", "b"]).toContain(await (await send(`/api/projects/${P}/versions/latest/file`)).text())
        expect(files.size).toBe(2)
    })

    it("keeps strangers out", async () => {
        const {send, save, upload, as} = await studio()
        await upload(id(2), new Uint8Array([1]))
        await save(P, 0, [id(2)])
        await as("7")
        expect(await (await send("/api/projects")).json()).toEqual({projects: []})
        for (const path of ["versions", "versions/1", "versions/1/file", `assets/${id(2)}`]) {
            expect((await send(`/api/projects/${P}/${path}`)).status).toBe(404)
        }
        expect((await send(`/api/projects/${P}`, "DELETE")).status).toBe(404)
        expect((await save(P, 1)).status).toBe(404)
        expect((await save(P, 0)).status).toBe(404)
    })

    it("gives a file only to members of a project that uses it", async () => {
        const {send, save, upload} = await studio()
        await upload(id(2), new Uint8Array([1]))
        await save(P, 0)
        expect((await send(`/api/projects/${P}/assets/${id(2)}`)).status).toBe(404)
    })

    it("refuses wrong sizes, kinds and ids, and never replaces a stored file", async () => {
        const {post, upload, send, files} = await studio()
        expect((await upload(id(2), new Uint8Array([1, 2]), 5)).status).toBe(400)
        expect((await post(`/api/assets/${id(2)}`, {kind: "movie", size: 1})).status).toBe(400)
        expect((await post(`/api/assets/${id(2)}`, {kind: "sample", size: -1})).status).toBe(400)
        expect((await post("/api/assets/..%2Fx", {kind: "sample", size: 1})).status).toBe(400)
        expect((await send(`/api/assets/${id(9)}`, "PUT", Origin, new Uint8Array([1]))).status).toBe(404)
        await upload(id(2), new Uint8Array([1]))
        expect((await upload(id(2), new Uint8Array([9]))).status).toBe(409)
        expect(files.get(`assets/${id(2)}`)).toEqual(new Uint8Array([1]))
    })

    it("takes a large file in parts", async () => {
        const {post, send, files} = await studio()
        const size = Assets.PartSize + 2
        await post(`/api/assets/${id(2)}`, {kind: "sample", size, meta: {}})
        const {uploadId} = await (await post(`/api/assets/${id(2)}/parts`, {})).json<any>()
        const put = (part: number, bytes: Uint8Array) =>
            send(`/api/assets/${id(2)}/parts/${part}?upload=${uploadId}`, "PUT", Origin, bytes as BodyInit)
        const second = await (await put(2, new Uint8Array([1, 2]))).json()
        expect((await put(3, new Uint8Array([1]))).status).toBe(400)
        const incomplete = await post(`/api/assets/${id(2)}/complete?upload=${uploadId}`, {parts: [second]})
        expect(incomplete.status).toBe(400)
        expect(files.size).toBe(0)
    })

    it("stops at the limit, counting announced files too", async () => {
        const {post, save, sqlite} = await studio()
        await save(P, 0)
        sqlite.prepare("INSERT INTO assets VALUES (?, 'sample', ?, '{}', 1, 0)").run(id(8), Assets.StorageLimit - 100)
        expect((await post(`/api/assets/${id(2)}`, {kind: "sample", size: 60})).status).toBe(200)
        expect((await post(`/api/assets/${id(3)}`, {kind: "sample", size: 60})).status).toBe(507)
        expect((await save(P, 1, [], "x".repeat(60))).status).toBe(507)
    })

    it("keeps the last ten saves and the last one of each day for a week", () => {
        const now = 100 * Day + Day / 2
        const rows = Array.from({length: 40}, (_, index) => ({version: 40 - index, saved_at: now - index * Day / 4}))
        const outdated = Projects.outdatedVersions(rows, now)
        const kept = rows.filter(({version}) => !outdated.includes(version))
        expect(kept.slice(0, 10).map(({version}) => version)).toEqual([40, 39, 38, 37, 36, 35, 34, 33, 32, 31])
        expect(kept.length).toBe(15)
        expect(new Set(kept.slice(10).map(({saved_at}) => Math.floor(saved_at / Day))).size).toBe(5)
        expect(kept.every(({saved_at}) => now - saved_at < 7 * Day)).toBe(true)
    })

    it("removes pruned versions and files nobody uses any more, after a day", async () => {
        const {save, upload, files, send} = await studio()
        await upload(id(2), new Uint8Array([1]))
        await upload(id(3), new Uint8Array([2]))
        await save(P, 0, [id(2), id(3)])
        for (let base = 1; base < 12; base++) {await save(P, base, [id(3)])}
        const {versions} = await (await send(`/api/projects/${P}/versions`)).json<any>()
        expect(versions.map(({version}: any) => version)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3])
        expect(files.size).toBe(12)
        vi.useFakeTimers({now: Date.now() + Day * 2, toFake: ["Date"]})
        await save(P, 12, [id(3)])
        expect(files.has(`assets/${id(2)}`)).toBe(false)
        expect(files.has(`assets/${id(3)}`)).toBe(true)
    })

    it("stays for the others when one leaves and goes with the last", async () => {
        const {send, save, upload, as, join, files, count} = await studio()
        await upload(id(2), new Uint8Array([1]))
        await upload(id(3), new Uint8Array([1]))
        await save(P, 0, [id(2), id(3)])
        await save(id(5), 0, [id(3)])
        await as("7")
        join(P, "7", "edit")
        await as("42")
        await send(`/api/projects/${P}`, "DELETE")
        expect((await send(`/api/projects/${P}/versions`)).status).toBe(404)
        await as("7")
        expect((await save(P, 1, [id(2)])).status).toBe(200)
        await send(`/api/projects/${P}`, "DELETE")
        expect([...files.keys()].filter(key => key.startsWith("assets"))).toEqual([`assets/${id(3)}`])
        expect([...files.keys()].some(key => key.includes(P))).toBe(false)
        expect(count("projects")).toBe(1)
    })

    it("survives the account of a member", async () => {
        const {send, save, as, join} = await studio()
        await save(P, 0)
        await as("7")
        join(P, "7", "edit")
        await as("42")
        await send("/api/account", "DELETE")
        await as("7")
        const {projects} = await (await send("/api/projects")).json<any>()
        expect(projects).toMatchObject([{id: P, savedBy: null, members: 1}])
    })

    describe("invites", () => {
        const invite = async (context: Awaited<ReturnType<typeof studio>>): Promise<string> =>
            (await (await context.post(`/api/projects/${P}/invites`, {})).json<any>()).code

        it("lets everybody with the link in, to edit", async () => {
            const context = await studio()
            const {save, as, post, send} = context
            await save(P, 0)
            const code = await invite(context)
            for (const user of ["7", "8"]) {
                await as(user)
                expect(await (await post(`/api/invites/${code}`, {})).json()).toEqual({id: P})
                expect((await post(`/api/invites/${code}`, {})).status).toBe(200)
            }
            expect((await save(P, 1)).status).toBe(200)
            const {members} = await (await send(`/api/projects/${P}/members`)).json<any>()
            expect(members.map(({username, isOwner, isYou}: any) => [username, isOwner, isYou]))
                .toEqual([["wilf", true, false], ["user7", false, false], ["user8", false, true]])
        })

        it("ends after a week, when switched off, and is no use to strangers", async () => {
            const context = await studio()
            const {save, as, post, send} = context
            await save(P, 0)
            const first = await invite(context)
            await as("7")
            expect((await post(`/api/projects/${P}/invites`, {})).status).toBe(404)
            expect((await post("/api/invites/guess", {})).status).toBe(410)
            await as("42")
            await send(`/api/projects/${P}/invites`, "DELETE")
            await as("7")
            expect((await post(`/api/invites/${first}`, {})).status).toBe(410)
            await as("42")
            const second = await invite(context)
            vi.useFakeTimers({now: Date.now() + 7 * Day + 1000, toFake: ["Date"]})
            await as("7")
            expect((await post(`/api/invites/${second}`, {})).status).toBe(410)
        })

        it("keeps one link per project, across saves, until it is reset or over", async () => {
            const context = await studio()
            const {save, as, post, send} = context
            await save(P, 0)
            const code = await invite(context)
            await save(P, 1)
            expect(await invite(context)).toBe(code)
            const start = Date.now()
            vi.useFakeTimers({now: start + 5 * Day, toFake: ["Date"]})
            expect(await invite(context)).toBe(code)
            vi.setSystemTime(start + 11 * Day)
            await as("7")
            expect((await post(`/api/invites/${code}`, {})).status).toBe(200)
            expect(await invite(context)).toBe(code)
            await send(`/api/projects/${P}/invites`, "DELETE")
            const next = await invite(context)
            expect(next).not.toBe(code)
            vi.setSystemTime(start + 30 * Day)
            await as("42")
            expect(await invite(context)).not.toBe(next)
        })

        it("lets only the owner remove members, and ends their link", async () => {
            const context = await studio()
            const {save, as, post, send} = context
            await save(P, 0)
            const code = await invite(context)
            await as("7")
            await post(`/api/invites/${code}`, {})
            expect((await send(`/api/projects/${P}/members/42`, "DELETE")).status).toBe(403)
            await as("42")
            expect((await send(`/api/projects/${P}/members/42`, "DELETE")).status).toBe(400)
            expect((await send(`/api/projects/${P}/members/7`, "DELETE")).status).toBe(200)
            await as("7")
            expect((await save(P, 1)).status).toBe(404)
            expect((await post(`/api/invites/${code}`, {})).status).toBe(410)
        })

        it("passes the project on to who joined next", async () => {
            const context = await studio()
            const {save, as, post, send} = context
            await save(P, 0)
            const code = await invite(context)
            await as("7")
            await post(`/api/invites/${code}`, {})
            await as("42")
            await send(`/api/projects/${P}`, "DELETE")
            await as("7")
            const {members} = await (await send(`/api/projects/${P}/members`)).json<any>()
            expect(members).toMatchObject([{username: "user7", isOwner: true}])
        })
    })

    describe("editors", () => {
        const hold = async ({send}: Awaited<ReturnType<typeof studio>>, client: number, takeOver = false) =>
            (await (await send(`/api/projects/${P}/editor`, "PUT", Origin,
                JSON.stringify({client: id(client), takeOver}))).json<any>()).editor

        it("lets one tab edit at a time until it is released or silent", async () => {
            const context = await studio()
            const {save, as, join, send} = context
            await save(P, 0)
            await as("7")
            await as("42")
            join(P, "7", "edit")
            expect(await hold(context, 1)).toBeNull()
            expect(await hold(context, 1)).toBeNull()
            await as("7")
            expect(await hold(context, 2)).toEqual({username: "user42", isYou: false})
            expect(await hold(context, 2, true)).toEqual({username: "user42", isYou: false})
            const {projects} = await (await send("/api/projects")).json<any>()
            expect(projects[0].editor).toBe("user42")
            await as("42")
            await send(`/api/projects/${P}/editor/${id(1)}`, "DELETE")
            await as("7")
            expect(await hold(context, 2)).toBeNull()
            vi.useFakeTimers({now: Date.now() + 3 * 60_000 + 1, toFake: ["Date"]})
            await as("42")
            expect((await (await send("/api/projects")).json<any>()).projects[0].editor).toBeNull()
            expect(await hold(context, 1)).toBeNull()
        })

        it("lets the same person move to another tab", async () => {
            const context = await studio()
            await context.save(P, 0)
            await hold(context, 1)
            expect(await hold(context, 2)).toEqual({username: "wilf", isYou: true})
            expect(await hold(context, 2, true)).toBeNull()
            expect(await hold(context, 1)).toEqual({username: "wilf", isYou: true})
        })

        it("is freed when the editor leaves", async () => {
            const context = await studio()
            const {save, as, join, send} = context
            await save(P, 0)
            await as("7")
            await as("42")
            join(P, "7", "edit")
            await hold(context, 1)
            await send(`/api/projects/${P}`, "DELETE")
            await as("7")
            expect(await hold(context, 2)).toBeNull()
        })
    })
})
