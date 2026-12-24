import {asDefined, Errors, isDefined, isNull, panic, Provider, RuntimeNotifier, TimeSpan} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {SoundCloudApi} from "./SoundCloudApi"

type ClientIds = {
    SoundCloud?: string
}

export class CloudAuthManager {
    static create(clientIds: ClientIds): CloudAuthManager {return new CloudAuthManager(clientIds)}

    static async #createCodes(): Promise<{ codeVerifier: string; codeChallenge: string }> {
        const array = new Uint8Array(32)
        crypto.getRandomValues(array)
        const codeVerifier = btoa(String.fromCharCode(...array))
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=/g, "")
        const encoder = new TextEncoder()
        const data = encoder.encode(codeVerifier)
        const digest = await crypto.subtle.digest("SHA-256", data)
        const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=/g, "")
        return {codeVerifier, codeChallenge}
    }

    readonly #clientIds: ClientIds

    #memoizedSoundCloud: Provider<Promise<SoundCloudApi>>

    private constructor(clientIds: ClientIds) {
        this.#clientIds = clientIds
        this.#memoizedSoundCloud = this.#createSoundCloudMemo()
    }

    soundCloud(): Promise<SoundCloudApi> {return this.#memoizedSoundCloud()}

    #createSoundCloudMemo(): Provider<Promise<SoundCloudApi>> {
        return Promises.memoizeAsync(() => this.#oauthPkceFlow({
            service: "SoundCloud",
            clientId: asDefined(this.#clientIds.SoundCloud, "No SoundCloud client id"),
            authUrlBase: "https://secure.soundcloud.com/authorize",
            tokenUrl: "https://api.opendaw.studio/soundcloud/token.php",
            scope: ""
        }).then(token => new SoundCloudApi(token, () => this.#memoizedSoundCloud = this.#createSoundCloudMemo())),
            TimeSpan.minutes(55))
    }

    async #oauthPkceFlow(config: {
        service: string
        clientId: string
        authUrlBase: string
        tokenUrl: string
        scope: string
        extraAuthParams?: Record<string, string>
        extraTokenParams?: Record<string, string>
    }): Promise<string> {
        const redirectUri = `${location.origin}/auth-callback.html`
        const {codeVerifier, codeChallenge} = await CloudAuthManager.#createCodes()
        const params = new URLSearchParams({
            client_id: config.clientId,
            response_type: "code",
            redirect_uri: redirectUri,
            scope: config.scope,
            code_challenge: codeChallenge,
            code_challenge_method: "S256",
            ...(config.extraAuthParams ?? {})
        })
        const authUrl = `${config.authUrlBase}?${params.toString()}`
        console.debug("[CloudAuth] Opening auth window:", authUrl)
        const authWindow = window.open(authUrl, "cloudAuth")
        if (isNull(authWindow)) {
            return Errors.warn("Failed to open authentication window. Please check popup blockers.")
        }
        const {resolve, reject, promise} = Promise.withResolvers<string>()
        const channel = new BroadcastChannel("auth-callback")
        const dialog = RuntimeNotifier.progress({
            headline: "Cloud Service",
            message: "Please wait for authentication...",
            cancel: () => reject("cancelled")
        })
        let handled = false
        channel.onmessage = async (event: MessageEvent<any>) => {
            const data = asDefined(event.data, "No data")
            console.debug("[CloudAuth] Received via BroadcastChannel")
            if (data.type === "auth-callback" && isDefined(data.code)) {
                if (handled) {return}
                handled = true
                console.debug("[CloudAuth] Processing code from BroadcastChannel...", data.type, data.code)
                try {
                    const tokenParams = new URLSearchParams({
                        code: data.code,
                        grant_type: "authorization_code",
                        client_id: config.clientId,
                        redirect_uri: redirectUri,
                        code_verifier: codeVerifier,
                        ...(config.extraTokenParams ?? {})
                    })
                    const response = await fetch(config.tokenUrl, {
                        method: "POST",
                        headers: {"Content-Type": "application/x-www-form-urlencoded"},
                        body: tokenParams.toString()
                    })
                    if (!response.ok) {
                        const errorText = await response.text()
                        console.error("[CloudAuth] Token exchange error:", errorText)
                        return panic(`Token exchange failed: ${errorText}`)
                    }
                    const dataJson = await response.json()
                    const accessToken = dataJson.access_token
                    if (!accessToken) {
                        return panic("No access_token in token response")
                    }
                    resolve(accessToken)
                } catch (err) {
                    console.debug("[CloudAuth] Token exchange failed:", err)
                    reject(err)
                }
            } else if (data.type === "closed") {
                // Only reject if we did not already start handling a code
                if (!handled) {
                    console.debug("[CloudAuth] Callback window closed before code received")
                    reject(null)
                }
            }
        }
        return promise.finally(() => {
            console.debug("[CloudAuth] Closing auth window")
            authWindow.close()
            dialog.terminate()
            channel.close()
        })
    }
}
