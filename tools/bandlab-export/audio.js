globalThis.DarklabsAudio = (() => {
    const nativeFetch = globalThis.fetch
    const Timeout = 60_000
    const direct = url => nativeFetch(url, {credentials: "omit"}).then(async response => response.ok
        ? {bytes: new Uint8Array(await response.arrayBuffer())}
        : {error: `error ${response.status}`}, reason => ({error: String(reason)}))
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
        return result.bytes ? result : viaExtension(url)
    }
    const loadAll = async (urls, onProgress) => {
        const results = new Map()
        const queue = [...new Set(urls)]
        const total = queue.length
        const work = async () => {
            while (queue.length > 0) {
                const url = queue.shift()
                results.set(url, await load(url))
                onProgress(results.size, total)
            }
        }
        await Promise.all(Array.from({length: 4}, work))
        return results
    }
    return {loadAll}
})()
