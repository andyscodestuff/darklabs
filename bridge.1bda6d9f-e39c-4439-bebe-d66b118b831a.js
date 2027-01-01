const e=`// the page cannot talk to the extension directly
window.addEventListener("message", ({source, data}) => {
    if (source !== window || data?.type !== "darklabs-load") {return}
    const {id, url} = data
    chrome.runtime.sendMessage({url})
        .catch(reason => ({error: String(reason)}))
        .then(result => window.postMessage({type: "darklabs-loaded", id, ...result}, location.origin))
})
`;export{e as default};
//# sourceMappingURL=bridge.1bda6d9f-e39c-4439-bebe-d66b118b831a.js.map
