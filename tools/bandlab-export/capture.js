(() => {
    if (globalThis.DarklabsCapture) {return}
    globalThis.DarklabsCapture = true
    const state = {project: null, files: new Map(), failed: false}
    const isProject = value => Array.isArray(value?.tracks) && Array.isArray(value?.samples)
    const take = payload => {
        const project = [payload, payload?.revision].find(isProject)
        if (!project) {return false}
        project.samples.filter(({file}) => file).forEach(({id, file}) => state.files.set(id, file))
        state.project = project
        update()
        return true
    }
    const read = response => response.json().then(take, () => false)
    const isApi = url => /\/api\//.test(url) && /revisions|songs/.test(url)
    const nativeFetch = globalThis.fetch
    globalThis.fetch = function (...args) {
        const request = nativeFetch.apply(this, args)
        request.then(response => {if (response.ok && isApi(response.url)) {read(response.clone())}}, () => {})
        return request
    }
    const nativeSend = XMLHttpRequest.prototype.send
    XMLHttpRequest.prototype.send = function (...args) {
        this.addEventListener("load", () => {
            if (!isApi(this.responseURL) || this.status >= 300) {return}
            if (this.responseType === "json") {take(this.response)}
            else if (this.responseType === "" || this.responseType === "text") {read(new Response(this.responseText))}
        })
        return nativeSend.apply(this, args)
    }
    const reload = async () => {
        const urls = performance.getEntriesByType("resource").map(({name}) => name).filter(url => /\/revisions\/[0-9a-f-]{36}/.test(url))
        for (const url of [...new Set(urls)].reverse()) {
            const found = await nativeFetch(url, {credentials: "include"}).then(response => response.ok && read(response), () => false)
            if (found) {return}
        }
    }
    const save = () => {
        const project = {...state.project, samples: state.project.samples
                .map(sample => ({...sample, file: sample.file ?? state.files.get(sample.id) ?? null}))}
        const anchor = document.createElement("a")
        anchor.href = URL.createObjectURL(new Blob([DarklabsReport.render(project)], {type: "text/html"}))
        anchor.download = `${DarklabsReport.title(project).replace(/[\\/:*?"<>|]/g, "-")} - BandLab export.html`
        anchor.click()
        setTimeout(() => URL.revokeObjectURL(anchor.href), 10_000)
    }
    const host = document.createElement("div")
    const root = host.attachShadow({mode: "closed"})
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(`button{position:fixed;right:1rem;bottom:4.5rem;z-index:2147483647;border:0;border-radius:2rem;
padding:.7rem 1.1rem;background:#f43f2f;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 12px #0008}`)
    root.adoptedStyleSheets = [sheet]
    const button = document.createElement("button")
    root.append(button)
    button.addEventListener("click", async () => {
        if (!state.project) {await reload()}
        if (state.project) {save()}
        else {
            state.failed = true
            update()
        }
    })
    const update = () => {
        if (!state.project && !location.pathname.startsWith("/studio")) {return}
        button.textContent = state.project ? `Export "${DarklabsReport.title(state.project)}"` 
            : state.failed ? "No project found. Refresh the page and try again." : "Export to Darklabs"
        if (document.body && !host.isConnected) {document.body.append(host)}
    }
    if (document.body) {update()} else {document.addEventListener("DOMContentLoaded", update)}
    setInterval(update, 2000)
})()
