import {Option, TimeSpan} from "@opendaw/lib-std"

export namespace Cookies {
    // the prefix makes browsers refuse the cookie unless it is Secure and bound to this exact host
    export const Session = "__Host-session"
    export const LoginState = "__Host-login"

    export const read = (request: Request, name: string): Option<string> =>
        Option.wrap((request.headers.get("Cookie") ?? "").split(";")
            .map(pair => pair.trim())
            .find(pair => pair.startsWith(`${name}=`))
            ?.substring(name.length + 1))

    export const write = (name: string, value: string, lifetime: TimeSpan): string =>
        `${name}=${value}; Path=/; Max-Age=${Math.floor(lifetime.absSeconds())}; Secure; HttpOnly; SameSite=Lax`

    export const clear = (name: string): string => `${name}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax`
}
