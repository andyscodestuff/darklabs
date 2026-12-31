import {isDefined, isNull, Option, TimeSpan} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {CleanUp} from "./CleanUp"
import {Cookies} from "./Cookies"
import {Discord, DiscordUser, Fetcher} from "./Discord"
import {Env} from "./Env"
import {Failure} from "./Failure"
import {LoginPage} from "./LoginPage"
import {ProjectRoutes} from "./ProjectRoutes"
import {Schema} from "./Schema"
import {Sessions} from "./Sessions"

export namespace Cloud {
    const json = (body: unknown, status: number = 200, cookie?: string): Response => Response.json(body, {
        status, headers: {"Cache-Control": "no-store", ...(isDefined(cookie) ? {"Set-Cookie": cookie} : {})}
    })

    const InviteSuffix = "-invite"

    const redirectUri = (url: URL): string => `${url.origin}/api/auth/callback`

    const currentUser = async (request: Request, env: Env, fetcher: Fetcher): Promise<Option<DiscordUser>> =>
        Cookies.read(request, Cookies.Session).match<Promise<Option<DiscordUser>>>({
            none: async () => Option.None,
            some: token => Sessions.find(env, fetcher, token)
        })

    const login = (url: URL, env: Env): Response => {
        // invites log in without a window of their own and go back to the invite
        const state = `${Sessions.randomToken()}${url.searchParams.has("invite") ? InviteSuffix : ""}`
        return new Response(null, {
            status: 302,
            headers: {
                "Location": Discord.loginUrl(env, redirectUri(url), state),
                "Cache-Control": "no-store",
                "Set-Cookie": Cookies.write(Cookies.LoginState, state, TimeSpan.minutes(10))
            }
        })
    }

    const callback = async (request: Request, url: URL, env: Env, fetcher: Fetcher): Promise<Response> => {
        const done = Cookies.clear(Cookies.LoginState)
        const state = url.searchParams.get("state")
        const code = url.searchParams.get("code")
        const forInvite = state?.endsWith(InviteSuffix) ?? false
        const expected = Cookies.read(request, Cookies.LoginState)
        if (isNull(state) || expected.isEmpty() || expected.unwrap("expected") !== state) {
            return LoginPage.create("failed", [done], forInvite)
        }
        if (url.searchParams.get("error") === "access_denied") {return LoginPage.create("cancelled", [done], forInvite)}
        if (isNull(code)) {return LoginPage.create("failed", [done], forInvite)}
        const identity = await Promises.tryCatch(Discord.identify(env, fetcher, code, redirectUri(url)))
        if (identity.status === "rejected") {
            console.error("login failed", identity.error)
            return LoginPage.create("failed", [done], forInvite)
        }
        const user = identity.value
        const role = await Promises.tryCatch(Discord.hasRole(env, fetcher, user.id))
        if (role.status === "rejected") {
            console.error("role check failed", role.error)
            return LoginPage.create("role-check-failed", [done], forInvite)
        }
        if (!role.value) {return LoginPage.create("no-role", [done], forInvite)}
        const session = await Promises.tryCatch(Schema.migrate(env.DB).then(() => Sessions.create(env, user)))
        if (session.status === "rejected") {
            console.error("session failed", session.error)
            return LoginPage.create("failed", [done], forInvite)
        }
        const cookies = [done, Cookies.write(Cookies.Session, session.value, Sessions.Lifetime)]
        if (!forInvite) {return LoginPage.create("ok", cookies)}
        const headers = new Headers({"Location": "/invite", "Cache-Control": "no-store"})
        cookies.forEach(cookie => headers.append("Set-Cookie", cookie))
        return new Response(null, {status: 302, headers})
    }

    const logout = async (request: Request, env: Env): Promise<Response> => {
        const token = Cookies.read(request, Cookies.Session)
        if (token.nonEmpty()) {await Sessions.remove(env, token.unwrap())}
        return json({}, 200, Cookies.clear(Cookies.Session))
    }

    const deleteAccount = async (request: Request, env: Env, fetcher: Fetcher): Promise<Response> => {
        const user = await currentUser(request, env, fetcher)
        if (user.isEmpty()) {return json({error: "Not logged in"}, 401)}
        await Sessions.deleteUser(env, user.unwrap().id)
        return json({}, 200, Cookies.clear(Cookies.Session))
    }

    const route = async (request: Request, env: Partial<Env>, fetcher: Fetcher): Promise<Response> => {
        const url = new URL(request.url)
        const target = `${request.method} ${url.pathname}`
        if (target === "GET /api/health") {
            return json({
                status: "ok", missing: Env.missing(env),
                reminders: Env.isSet(env.DISCORD_CHANNEL_ID) ? "ready" : "DISCORD_CHANNEL_ID is missing"
            })
        }
        if (!Env.isComplete(env)) {
            return target === "GET /api/session"
                ? json({available: false, user: null})
                : json({error: "Login is not set up"}, 503)
        }
        // cookies travel along with requests from other sites, only our own pages may change anything
        if (request.method !== "GET" && request.headers.get("Origin") !== url.origin) {
            return json({error: "Wrong origin"}, 403)
        }
        switch (target) {
            case "GET /api/session": {
                const user = await currentUser(request, env, fetcher)
                return json({available: true, user: user.mapOr(({username}) => ({username}), null)})
            }
            case "GET /api/clean-up":
                await Schema.migrate(env.DB)
                return json(await CleanUp.run(env, fetcher, url.origin))
            case "GET /api/auth/login": return login(url, env)
            case "GET /api/auth/callback": return callback(request, url, env, fetcher)
            case "POST /api/auth/logout": return logout(request, env)
            case "DELETE /api/account": return deleteAccount(request, env, fetcher)
        }
        const user = await currentUser(request, env, fetcher)
        if (user.isEmpty()) {return json({error: "Not logged in"}, 401)}
        await Schema.migrate(env.DB)
        const response = await ProjectRoutes.handle(request, url, env, user.unwrap())
        return response.unwrapOrElse(() => json({error: "Not found"}, 404))
    }

    export const handle = async (request: Request, env: Partial<Env>, fetcher: Fetcher): Promise<Response> => {
        const {status, value, error} = await Promises.tryCatch(route(request, env, fetcher))
        if (status === "resolved") {return value}
        if (error instanceof Failure) {return json({error: error.message}, error.status)}
        console.error(error)
        return json({error: "Something went wrong"}, 500)
    }
}
