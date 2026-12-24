import css from "./TimelineHeader.sass?inline"
import {Lifecycle, MutableObservableValue} from "@opendaw/lib-std"
import {StudioService} from "@/service/StudioService.ts"
import {createElement} from "@opendaw/lib-jsx"
import {Button} from "@opendaw/plugin-ui"
import {Icon} from "@/ui/components/Icon.tsx"
import {Colors, IconSymbol} from "@opendaw/studio-enums"
import {Html} from "@opendaw/lib-dom"
import {MenuButton} from "@/ui/components/MenuButton"
import {MenuItem} from "@opendaw/studio-core"
import {TrackType} from "@opendaw/studio-adapters"
import {GlobalShortcuts} from "@/ui/shortcuts/GlobalShortcuts"
import {CreateTrack} from "@/ui/browse/CreateTrackButtons"
import {TourAnchors} from "@/ui/tour/TourAnchors"

const className = Html.adoptStyleSheet(css, "TimelineHeader")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

export const TimelineHeader = ({lifecycle, service}: Construct) => {
    const {followCursor, tool, primaryVisibility: {markers, tempo, signature}} = service.timeline
    const toggleAutomation = () => {
        const {editing, rootBoxAdapter, userEditingManager: {viewStates}} = service.project
        const states = rootBoxAdapter.audioUnits.adapters()
            .filter(unit => unit.tracks.values().some(track => track.type === TrackType.Value))
            .map(unit => viewStates.automationCollapsed(unit.box))
        if (states.length === 0) {return}
        const collapse = states.some(state => !state.getValue())
        editing.modify(() => states.forEach(state => state.setValue(collapse)))
    }
    const toggleItem = (label: string, model: MutableObservableValue<boolean>,
                        shortcut: keyof typeof GlobalShortcuts, separatorBefore: boolean = false): MenuItem =>
        MenuItem.default({
            label, separatorBefore, checked: model.getValue(), shortcut: GlobalShortcuts[shortcut].shortcut.format()
        }).setTriggerProcedure(() => model.setValue(!model.getValue()))
    return (
        <div className={className} onInit={element => TourAnchors.register(lifecycle, element, "presets")}>
            <MenuButton className="pill small" pointer
                        appearance={{color: Colors.bright}}
                        root={MenuItem.root().setRuntimeChildrenProcedure(parent => parent.addMenuItem(
                            MenuItem.default({
                                label: "Audio Track", icon: IconSymbol.Mic, selectable: service.hasProfile,
                                shortcut: GlobalShortcuts["add-audio-track"].shortcut.format()
                            }).setTriggerProcedure(() => CreateTrack.audioTrack(service)),
                            MenuItem.default({
                                label: "Instrument…", icon: IconSymbol.Piano, selectable: service.hasProfile,
                                shortcut: GlobalShortcuts["add-instrument"].shortcut.format()
                            }).setTriggerProcedure(() => CreateTrack.instrument(service))
                        ))}>
                <label><Icon symbol={IconSymbol.Plus}/> <span>Add Track</span></label>
            </MenuButton>
            <Button lifecycle={lifecycle} className="pill small round automation" onClick={toggleAutomation}
                    appearance={{color: Colors.bright, tooltip: "Show or hide automation"}}>
                <Icon symbol={IconSymbol.Automation}/>
            </Button>
            <MenuButton className="pill small round"
                        appearance={{color: Colors.bright, tooltip: "Timeline options"}}
                        root={MenuItem.root().setRuntimeChildrenProcedure(parent => parent.addMenuItem(
                            MenuItem.default({
                                label: "Pointer", checked: tool.getValue() === "pointer",
                                shortcut: GlobalShortcuts["tool-pointer"].shortcut.format()
                            }).setTriggerProcedure(() => tool.setValue("pointer")),
                            MenuItem.default({
                                label: "Time Selection", checked: tool.getValue() === "time-selection",
                                shortcut: GlobalShortcuts["tool-time-selection"].shortcut.format()
                            }).setTriggerProcedure(() => tool.setValue("time-selection")),
                            toggleItem("Follow Cursor", followCursor, "toggle-follow-cursor", true),
                            toggleItem("Markers", markers, "toggle-markers-track", true),
                            toggleItem("Tempo", tempo, "toggle-tempo-track"),
                            toggleItem("Signature", signature, "toggle-signature-track")
                        ))}>
                <Icon symbol={IconSymbol.Primary}/>
            </MenuButton>
        </div>
    )
}
