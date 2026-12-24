import "./main.sass"
import mobileCss from "./mobile.sass?inline"
import workersUrl from "@opendaw/studio-core/workers-main.js?worker&url"
import workletsUrl from "@opendaw/studio-core/processors.js?url"
import wasmProcessorUrl from "@opendaw/studio-core-wasm/wasm-processor.js?url"
import wasmOfflineWorkerUrl from "@opendaw/studio-core-wasm/wasm-offline-worker.js?worker&url"
import {boot} from "@/boot"
import {initializeColors} from "@opendaw/studio-enums"
import {DisplayPaint} from "@opendaw/plugin-ui"
import {Browser, Html} from "@opendaw/lib-dom"
import {mountMobileContestPage} from "@/ui/pages/contest/MobileContestPage"
import {StudioUiHost} from "@/ui/StudioUiHost"

initializeColors(document.documentElement)
DisplayPaint.initialize(document.documentElement)
StudioUiHost.install()
const mobileContest = /^\/contests\/([^/]+)\/?$/.exec(location.pathname)
if (Browser.isMobile() && mobileContest !== null) {
    mountMobileContestPage(document.body, mobileContest[1])
} else if (Browser.isMobile()) {
    const className = Html.adoptStyleSheet(mobileCss, "Mobile")
    document.body.innerHTML = `<div class="${className}">
        <div>
            <img class="logo" src="/favicon.svg" alt="Darklabs logo">
            <h1>Darklabs</h1>
            <p class="claim">Create Music Online</p>
            <img class="screenshot" src="/images/studio-meta.jpg" alt="The Darklabs Studio timeline, devices and mixer running in a web browser.">
            <p>Hey there, thanks for stopping by!</p>
            <p>Darklabs is a full music studio and needs the screen space of a computer, so it does not run on your phone.</p>
            <p>It is well worth coming back on a desktop or laptop browser. See you there!</p>
        </div>
    </div>`
} else if (window.crossOriginIsolated) {
    const now = Date.now()
    boot({
        workersUrl,
        workletsUrl,
        wasmProcessorUrl,
        wasmOfflineWorkerUrl
    }).then(() => console.debug(`Booted in ${Math.ceil(Date.now() - now)}ms`))
} else {
    alert("crossOriginIsolated must be enabled")
}