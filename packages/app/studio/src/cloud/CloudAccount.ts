import {
    DefaultObservableValue, isNull, MutableObservableOption, MutableObservableValue, Nullable, Optional
} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"

export type CloudUser = Readonly<{ username: string }>

type Session = { available?: boolean, user?: Nullable<CloudUser> }

export class CloudAccount {
    readonly available: MutableObservableValue<boolean> = new DefaultObservableValue(false)
    readonly user = new MutableObservableOption<CloudUser>()

    readonly #loginChannel: BroadcastChannel

    constructor() {
        this.#loginChannel = new BroadcastChannel("darklabs-login")
        this.#loginChannel.onmessage = () => this.refresh()
        this.refresh().then()
    }

    async refresh(): Promise<void> {
        const {status, value, error} = await Promises.tryCatch(this.#readSession())
        if (status === "rejected") {
            console.warn("Could not read the login", error)
            return
        }
        this.available.setValue(value?.available ?? false)
        this.user.wrap(value?.user)
    }

    login(): boolean {return !isNull(window.open("/api/auth/login", "darklabs-login", "width=520,height=780"))}

    // leaves the page and comes back to /invite
    loginForInvite(): void {location.assign("/api/auth/login?invite")}

    async logout(): Promise<void> {
        await this.#send("POST", "/api/auth/logout")
        this.#clear()
    }

    async deleteAccount(): Promise<void> {
        await this.#send("DELETE", "/api/account")
        this.#clear()
    }

    #clear(): void {
        this.user.clear()
        this.#loginChannel.postMessage("logged-out")
    }

    // a site without our backend answers with a page instead of json
    async #readSession(): Promise<Optional<Session>> {
        const response = await fetch("/api/session")
        const isJson = response.headers.get("Content-Type")?.startsWith("application/json") ?? false
        return response.ok && isJson ? response.json() : undefined
    }

    async #send(method: string, path: string): Promise<void> {
        const response = await fetch(path, {method})
        if (!response.ok) {throw new Error(`The server answered with ${response.status}`)}
    }
}
