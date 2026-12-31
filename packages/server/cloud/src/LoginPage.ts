import {Sessions} from "./Sessions"

export namespace LoginPage {
    export type Result = "ok" | "no-role" | "cancelled" | "role-check-failed" | "failed"

    const Messages: Readonly<Record<Result, string>> = {
        "ok": "You are logged in. You can close this window.",
        "no-role": "You need the Darklabs role on our Discord server to log in. Ask for it there, then try again.",
        "cancelled": "Login cancelled.",
        "role-check-failed": "Discord didn't let our bot check your role. Tell whoever runs Darklabs, then try again later.",
        "failed": "That didn't work. Please try again."
    }

    export const create = (result: Result, cookies: ReadonlyArray<string>, forInvite: boolean = false): Response => {
        const nonce = Sessions.randomToken()
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Darklabs login</title>
<style nonce="${nonce}">
body {margin: 0; min-height: 100vh; display: grid; place-items: center; background: #111416; color: #fff; font: 16px/1.5 system-ui, sans-serif}
a {color: inherit}
p {max-width: 24em; padding: 2em; text-align: center}
</style>
</head>
<body>
<p>${Messages[result]}${forInvite ? `<br><br><a href="/invite">Try again</a>` : ""}</p>
<script nonce="${nonce}">
new BroadcastChannel("darklabs-login").postMessage("${result}")
if ("${result}" === "ok") {window.close()}
</script>
</body>
</html>`
        const headers = new Headers({
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
            "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; frame-ancestors 'none'`
        })
        cookies.forEach(cookie => headers.append("Set-Cookie", cookie))
        return new Response(html, {headers})
    }
}
