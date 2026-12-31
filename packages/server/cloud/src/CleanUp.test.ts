import {beforeEach, describe, expect, it, vi} from "vitest"
import {Origin, setup} from "./testing"

const Day = 86_400_000
const Start = Date.UTC(2027, 0, 1, 9)
const P = "00000000-0000-4000-8000-000000000001"

const studio = async () => {
    vi.useFakeTimers({now: Start, toFake: ["Date"]})
    const context = setup()
    const {send, login, discord, sqlite, env} = context
    env.DISCORD_CHANNEL_ID = "channel"
    const save = (base: number, name = "Night Drive") => {
        const form = new FormData()
        form.set("info", JSON.stringify({base, assets: [], meta: {name}}))
        form.set("file", new Blob(["song"]))
        return send(`/api/projects/${P}/versions`, "POST", Origin, form)
    }
    // the clean-up as the daily worker calls it
    const day = async (days: number) => {
        vi.setSystemTime(Start + days * Day)
        return (await send("/api/clean-up")).json<any>()
    }
    const days = async (from: number, to: number) => {for (let at = from; at <= to; at++) {await day(at)}}
    const list = async () => {
        await login()
        return (await (await send("/api/projects")).json<any>()).projects
    }
    const post = (path: string) => send(`/api/projects/${P}/${path}`, "POST")
    await login()
    await save(0)
    await day(0)
    discord.posts.length = 0
    return {...context, save, day, days, list, post, posts: discord.posts, sqlite}
}

describe("CleanUp", () => {
    beforeEach(() => {
        vi.useRealTimers()
        vi.spyOn(console, "error").mockImplementation(() => {})
    })

    it("reminds after 14 and 27 days, deletes after 30 and purges after 37", async () => {
        const {days, day, posts, list, count, files} = await studio()
        await days(1, 13)
        expect(posts).toHaveLength(0)
        expect((await list())[0].deletesAt).toBeNull()
        await days(14, 26)
        expect(posts).toHaveLength(1)
        expect(posts[0].content).toContain("<@42> **Night Drive** hasn't been saved for 14 days")
        expect(posts[0].content).toContain(`<t:${(Start + 30 * Day) / 1000}:R>`)
        expect(posts[0].allowed_mentions).toEqual({parse: [], users: ["42"]})
        expect((await list())[0].deletesAt).toBe(Start + 30 * Day)
        await days(27, 29)
        expect(posts).toHaveLength(2)
        expect((await list())[0].restorableUntil).toBeNull()
        expect(await day(30)).toMatchObject({deleted: 1})
        expect((await list())[0].restorableUntil).toBe(Start + 37 * Day)
        await days(31, 37)
        expect(count("projects")).toBe(1)
        expect(await day(38)).toMatchObject({purged: 1})
        expect(count("projects") + count("versions") + files.size).toBe(0)
        expect(posts).toHaveLength(2)
    })

    it("starts again after a save and after keep", async () => {
        const {days, day, posts, save, post, list, login} = await studio()
        await days(1, 28)
        expect(posts).toHaveLength(2)
        await login()
        await save(1)
        await days(29, 41)
        expect(posts).toHaveLength(2)
        await day(42)
        expect(posts).toHaveLength(3)
        await login()
        expect((await post("keep")).status).toBe(200)
        expect((await list())[0].deletesAt).toBeNull()
        await days(43, 55)
        expect(posts).toHaveLength(3)
        await day(56)
        expect(posts).toHaveLength(4)
    })

    it("restores a deleted project, which nobody can use until then", async () => {
        const {days, send, login, post, save, list} = await studio()
        await days(1, 31)
        await login()
        expect((await send(`/api/projects/${P}/versions`)).status).toBe(410)
        expect((await save(1)).status).toBe(410)
        expect((await post("keep")).status).toBe(410)
        expect((await post("restore")).status).toBe(200)
        expect((await send(`/api/projects/${P}/versions/latest/file`)).status).toBe(200)
        expect(await list()).toMatchObject([{deletesAt: null, restorableUntil: null}])
        await days(32, 44)
        expect((await list())[0].restorableUntil).toBeNull()
    })

    it("lets only members restore", async () => {
        const {days, login, post, discord, jar} = await studio()
        await days(1, 31)
        jar.clear()
        discord.id = "7"
        await login()
        expect((await post("restore")).status).toBe(404)
    })

    it("gives notice first when it did not run for long", async () => {
        const {day, posts, list} = await studio()
        expect(await day(100)).toMatchObject({reminded: 1, deleted: 0})
        expect((await list())[0].deletesAt).toBe(Start + 103 * Day)
        expect(posts[0].content).toContain(`<t:${(Start + 103 * Day) / 1000}:R>`)
        expect(await day(102)).toMatchObject({reminded: 0, deleted: 0})
        expect(await day(103)).toMatchObject({deleted: 1})
    })

    it("deletes nothing while the reminders do not arrive, and tries again", async () => {
        const {day, discord, posts, list, send} = await studio()
        discord.postStatus = 403
        expect(await day(40)).toEqual({error: "The bot is not allowed to write in the reminder channel"})
        await day(80)
        expect((await list())[0].restorableUntil).toBeNull()
        discord.postStatus = 200
        expect(await (await send("/api/clean-up")).json()).toMatchObject({status: "done", reminded: 1, deleted: 0})
        expect(posts).toHaveLength(1)
    })

    it("runs once a day and says hello only the first time", async () => {
        const context = setup()
        const {send, env, discord} = context
        expect((await send("/api/clean-up")).status).toBe(503)
        env.DISCORD_CHANNEL_ID = "channel"
        discord.postStatus = 404
        expect((await send("/api/clean-up")).status).toBe(502)
        discord.postStatus = 200
        expect(await (await send("/api/clean-up")).json()).toMatchObject({status: "done"})
        expect(await (await send("/api/clean-up")).json()).toEqual({status: "already done today"})
        vi.setSystemTime(Date.now() + Day)
        await send("/api/clean-up")
        expect(discord.posts).toHaveLength(1)
    })

    it("keeps a name from writing its own markup", async () => {
        const {save, day, posts} = await studio()
        await save(1, "**@everyone** <@1>")
        await day(20)
        expect(posts[0].content).toContain("\\*\\*\\@everyone")
        expect(posts[0].allowed_mentions.parse).toEqual([])
    })
})
