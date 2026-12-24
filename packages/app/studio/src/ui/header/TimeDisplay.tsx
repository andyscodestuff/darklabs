import css from "./TimeDisplay.sass?inline"
import {Lifecycle, Terminator} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Events, Html} from "@opendaw/lib-dom"
import {ProjectProfile, StudioPreferences} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"

const className = Html.adoptStyleSheet(css, "TimeDisplay")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

const formatTime = (seconds: number): string => {
    const tenths = Math.floor(Math.abs(seconds) * 10.0)
    const minutes = Math.floor(tenths / 600).toString().padStart(2, "0")
    const remaining = Math.floor(tenths / 10) % 60
    return `${minutes}:${remaining.toString().padStart(2, "0")}.${tenths % 10}`
}

export const TimeDisplay = ({lifecycle, service}: Construct) => {
    const settings = StudioPreferences.settings["time-display"]
    const element: HTMLElement = (
        <div className={className} title="Click to switch between time and bars"/>
    )
    const runtime = lifecycle.own(new Terminator())
    const listen = ({project: {engine: {position}, tempoMap, timelineBoxAdapter}}: ProjectProfile) => {
        const update = () => {
            const ppqn = position.getValue()
            element.classList.toggle("negative", ppqn < 0)
            if (settings.absolute) {
                element.textContent = formatTime(tempoMap.ppqnToSeconds(ppqn))
            } else {
                const {bars, beats, semiquavers} = timelineBoxAdapter.signatureTrack.toParts(ppqn)
                const offset = settings["count-bars-from-zero"] ? 0 : 1
                element.textContent = `${bars + offset}.${beats + 1}.${semiquavers + 1}`
            }
        }
        runtime.ownAll(
            service.engine.position.catchupAndSubscribe(update),
            timelineBoxAdapter.catchupAndSubscribeTempoAutomation(update),
            StudioPreferences.subscribe(update, "time-display", "absolute"),
            StudioPreferences.subscribe(update, "time-display", "count-bars-from-zero")
        )
    }
    lifecycle.ownAll(
        Events.subscribe(element, "click", () => settings.absolute = !settings.absolute),
        service.projectProfileService.catchupAndSubscribe(optProfile => {
            runtime.terminate()
            optProfile.match({
                none: () => {element.textContent = formatTime(0.0)},
                some: listen
            })
        })
    )
    return element
}
