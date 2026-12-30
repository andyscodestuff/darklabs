// the page cannot talk to the extension directly
window.addEventListener("message", ({source, data}) => {
    if (source !== window || data?.type !== "darklabs-load") {return}
    const {id, url} = data
    chrome.runtime.sendMessage({url})
        .catch(reason => ({error: String(reason)}))
        .then(result => window.postMessage({type: "darklabs-loaded", id, ...result}, location.origin))
})
