const e=`globalThis.DarklabsAudio = (() => {
    const nativeFetch = globalThis.fetch
    const Timeout = 60_000
    const OriginalTypes = ["m4a", "wav", "mp3", "flac", "ogg"]
    // the project links to converted copies, the uploads are next to them
    const originalsOf = url => {
        const original = url.split("?")[0].replace("-formatted/", "-original/")
        return original === url.split("?")[0] ? [] : OriginalTypes.map(type => original.replace(/\\.[^./]+$/, \`.\${type}\`))
    }
    const direct = url => nativeFetch(url, {credentials: "omit"}).then(async response => response.ok
        ? {bytes: new Uint8Array(await response.arrayBuffer())}
        : {error: \`error \${response.status}\`, refused: true}, reason => ({error: String(reason)}))
    const viaExtension = url => new Promise(resolve => {
        const id = crypto.randomUUID()
        const finish = result => {
            clearTimeout(timer)
            window.removeEventListener("message", receive)
            resolve(result)
        }
        const receive = ({source, data}) => {
            if (source !== window || data?.type !== "darklabs-loaded" || data.id !== id) {return}
            finish(data.data === undefined ? {error: data.error ?? "no answer"}
                : {bytes: Uint8Array.from(atob(data.data), char => char.charCodeAt(0))})
        }
        const timer = setTimeout(() => finish({error: "timed out"}), Timeout)
        window.addEventListener("message", receive)
        window.postMessage({type: "darklabs-load", id, url}, location.origin)
    })
    const load = async url => {
        const result = await direct(url)
        return result.bytes || result.refused ? result : viaExtension(url)
    }
    const loadBest = async url => {
        const log = []
        for (const original of originalsOf(url)) {
            // the page may not send cookies to the audio host, the extension may
            const {bytes, error} = await viaExtension(original)
            log.push(\`\${original} \${error ?? "ok"}\`)
            if (bytes) {return {bytes, url: original, original: true, log}}
        }
        const {bytes, error} = await load(url)
        log.push(\`\${url} \${error ?? "ok"}\`)
        return {bytes, error, url, original: false, log}
    }
    const loadAll = async (urls, onProgress) => {
        const results = new Map()
        const queue = [...new Set(urls)]
        const total = queue.length
        const work = async () => {
            while (queue.length > 0) {
                const url = queue.shift()
                results.set(url, await loadBest(url))
                onProgress(results.size, total)
            }
        }
        await Promise.all(Array.from({length: 4}, work))
        return results
    }
    return {loadAll}
})()
`;export{e as default};
//# sourceMappingURL=audio.1bda6d9f-e39c-4439-bebe-d66b118b831a.js.map
