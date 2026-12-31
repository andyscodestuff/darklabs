import css from "./Header.sass?inline"
import {Icon} from "@/ui/components/Icon.tsx"
import {Lifecycle} from "@opendaw/lib-std"
import {TransportGroup} from "@/ui/header/TransportGroup.tsx"
import {Button, Checkbox} from "@opendaw/plugin-ui"
import {createElement, Group} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService"
import {MenuButton} from "@/ui/components/MenuButton.tsx"
import {Colors, IconSymbol} from "@opendaw/studio-enums"
import {Events, Html} from "@opendaw/lib-dom"
import {StudioPreferences} from "@opendaw/studio-core"
import {GlobalShortcuts} from "@/ui/shortcuts/GlobalShortcuts"
import {ShortcutTooltip} from "@/ui/shortcuts/ShortcutTooltip"
import {UndoRedoButtons} from "@/ui/header/UndoRedoButtons"
import {MetronomeControl} from "@/ui/header/MetronomeControl"
import {PerformanceStats} from "@/ui/header/PerformanceStats"
import {BaseFrequencyControl} from "@/ui/header/BaseFrequencyControl"
import {CaptureMidiButton} from "@/ui/header/CaptureMidiButton"
import {MidiButton} from "@/ui/header/MidiButton"
import {TempoControl} from "@/ui/header/TempoControl"
import {MeterControl} from "@/ui/header/MeterControl"
import {KeyControl} from "@/ui/header/KeyControl"
import {AutoButton} from "@/ui/header/AutoButton"
import {ProjectAnalysis} from "@/service/ProjectAnalysis"
import {ProjectTitle} from "@/ui/header/ProjectTitle"
import {SaveControls} from "@/ui/header/SaveControls"
import {AccountControls} from "@/ui/header/AccountControls"
import {MasterControls} from "@/ui/header/MasterControls"
import {ViewsMenu} from "@/ui/header/ViewsMenu"
import {TourAnchors} from "@/ui/tour/TourAnchors"

const className = Html.adoptStyleSheet(css, "Header")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

export const Header = ({lifecycle, service}: Construct) => {
    const {preferences} = service.engine
    const transport: HTMLElement = <TransportGroup lifecycle={lifecycle} service={service}/>
    const tempo: HTMLElement = (
        <div className="pill group">
            <MetronomeControl lifecycle={lifecycle} service={service} preferences={preferences}/>
            <TempoControl lifecycle={lifecycle} service={service}/>
            <AutoButton lifecycle={lifecycle} tooltip="Set the BPM from the audio in your project"
                        run={() => ProjectAnalysis.detectTempo(service)}/>
            <MeterControl lifecycle={lifecycle} service={service}/>
        </div>
    )
    const spotlight: HTMLElement = (
        <Checkbox lifecycle={lifecycle}
                  model={service.spotlight.isOpen}
                  className="pill round"
                  onInit={element => lifecycle.own(
                      Events.subscribe(element, "mousedown", event => event.preventDefault()))}
                  appearance={{
                      cursor: "pointer",
                      tooltip: ShortcutTooltip.create("Search", GlobalShortcuts["open-spotlight"].shortcut)
                  }}>
            <Icon symbol={IconSymbol.Search}/>
        </Checkbox>
    )
    const views: HTMLElement = (
        <MenuButton root={ViewsMenu.create(service)} className="pill round" appearance={{tooltip: "Views"}}>
            <Icon symbol={IconSymbol.Panel}/>
        </MenuButton>
    )
    TourAnchors.register(lifecycle, transport, "transport")
    TourAnchors.register(lifecycle, tempo, "timecodes")
    TourAnchors.register(lifecycle, views, "screens")
    return (
        <header className={className} data-app-header>
            <div className="title">
                <div>
                    <MenuButton root={service.menu} className="menu"
                                onInit={element => TourAnchors.register(lifecycle, element, "menu")}
                                appearance={{activeColor: Colors.shadow}}>
                        <Icon symbol={IconSymbol.Hamburger}/>
                    </MenuButton>
                    <div className="brand" title="Dashboard" onclick={() => service.closeProject()}>
                        <Icon symbol={IconSymbol.Darklabs}/> <span>Darklabs</span>
                    </div>
                </div>
                <ProjectTitle lifecycle={lifecycle} service={service}/>
                <div className="right">
                    <SaveControls lifecycle={lifecycle} service={service}/>
                    <AccountControls lifecycle={lifecycle} account={service.cloudAccount}/>
                </div>
            </div>
            <div className="tools">
                <div>
                    <Group onInit={element => StudioPreferences.catchupAndSubscribe(enabled =>
                        element.classList.toggle("hidden", !enabled), "visibility", "enable-history-buttons")}>
                        <UndoRedoButtons lifecycle={lifecycle} service={service}/>
                    </Group>
                    <Button lifecycle={lifecycle}
                            className="pill round"
                            onClick={() => service.toggleSoftwareKeyboard()}
                            appearance={{
                                cursor: "pointer",
                                tooltip: ShortcutTooltip.create("Keyboard",
                                    GlobalShortcuts["toggle-software-keyboard"].shortcut)
                            }}>
                        <Icon symbol={IconSymbol.Piano}/>
                    </Button>
                    <MidiButton lifecycle={lifecycle} service={service}/>
                    <CaptureMidiButton lifecycle={lifecycle} service={service}/>
                </div>
                <div className="center">
                    {tempo}
                    <div className="pill group">
                        <KeyControl lifecycle={lifecycle} service={service}/>
                        <AutoButton lifecycle={lifecycle} tooltip="Set the key from the music in your project"
                                    run={() => ProjectAnalysis.detectKey(service)}/>
                    </div>
                    <div className="pill group" onInit={element => StudioPreferences.catchupAndSubscribe(enabled =>
                        element.classList.toggle("hidden", !enabled), "visibility", "base-frequency")}>
                        <BaseFrequencyControl lifecycle={lifecycle} service={service}/>
                    </div>
                    <div className="transport">{transport}</div>
                </div>
                <div className="right">
                    <PerformanceStats lifecycle={lifecycle} service={service}/>
                    <MasterControls lifecycle={lifecycle} service={service}/>
                    {spotlight}
                    {views}
                </div>
            </div>
        </header>
    )
}
