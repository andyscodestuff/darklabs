const n=`const Host = "https://static.bandlab.com/"

const toBase64 = buffer => {
    const bytes = new Uint8Array(buffer)
    const parts = []
    for (let index = 0; index < bytes.length; index += 0x8000) {
        parts.push(String.fromCharCode(...bytes.subarray(index, index + 0x8000)))
    }
    return btoa(parts.join(""))
}

chrome.runtime.onMessage.addListener(({url}, _sender, respond) => {
    if (typeof url !== "string" || !url.startsWith(Host)) {
        respond({error: "unknown address"})
        return false
    }
    fetch(url, {credentials: "include"})
        .then(async response => response.ok
            ? {data: toBase64(await response.arrayBuffer())}
            : {error: \`error \${response.status}\`})
        .then(respond, reason => respond({error: String(reason)}))
    return true
})
`;export{n as default};
//# sourceMappingURL=background.1bda6d9f-e39c-4439-bebe-d66b118b831a.js.map
