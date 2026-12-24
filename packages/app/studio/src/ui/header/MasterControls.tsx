import css from "./MasterControls.sass?inline"
import {isDefined, Lifecycle, Terminator} from "@opendaw/lib-std"
import {createElement, replaceChildren} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {Colors, IconSymbol} from "@opendaw/studio-enums"
import {EngineAddresses} from "@opendaw/studio-adapters"
import {Project} from "@opendaw/studio-core"
import {Button, Checkbox} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {Icon} from "@/ui/components/Icon"
import {HorizontalSlider} from "@/ui/components/HorizontalSlider"
import {EditWrapper} from "@/ui/wrapper/EditWrapper"

const className = Html.adoptStyleSheet(css, "MasterControls")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

const formatDecibel = (value: number): string =>
    Number.isFinite(value) ? `${value < 0.0 ? "" : "+"}${value.toFixed(1)} dB` : "-∞ dB"

export const MasterControls = ({lifecycle, service}: Construct) => {
    const {mastering, screen} = service.layout
    const masteringLabel: HTMLElement = <span/>
    const volume: HTMLElement = <div className="volume"/>
    const runtime = lifecycle.own(new Terminator())
    const showVolume = ({rootBoxAdapter, editing, liveStreamReceiver}: Project) => {
        const output = rootBoxAdapter.audioUnits.adapters().find(({isOutput}) => isOutput)
        if (!isDefined(output)) {return}
        const {volume: parameter, mute} = output.namedParameter
        const label: HTMLOutputElement = <output/>
        const masteringHub = output.box.mastering.pointerHub
        const updateMastering = () => masteringLabel.textContent = masteringHub.isEmpty() ? "Off ›" : "On ›"
        replaceChildren(volume, (
            <Checkbox lifecycle={runtime} model={EditWrapper.forAutomatableParameter(editing, mute)}
                      appearance={{color: Colors.bright, activeColor: Colors.red, tooltip: "Mute master"}}>
                <Icon symbol={IconSymbol.Volume}/>
            </Checkbox>
        ), <HorizontalSlider lifecycle={runtime} editing={editing} parameter={parameter} className="slider"/>, label)
        runtime.ownAll(
            parameter.catchupAndSubscribe(() => label.textContent = formatDecibel(parameter.getControlledValue())),
            liveStreamReceiver.subscribeFloats(EngineAddresses.PEAKS, ([left, right]) =>
                label.classList.toggle("clipping", Math.max(left, right) > 1.0)),
            masteringHub.catchupAndSubscribe({onAdded: updateMastering, onRemoved: updateMastering})
        )
        updateMastering()
    }
    lifecycle.own(service.projectProfileService.catchupAndSubscribe(optProfile => {
        runtime.terminate()
        replaceChildren(volume)
        optProfile.ifSome(({project}) => showVolume(project))
    }))
    const toggleMastering = () => {
        const open = screen.getValue() === "mixer" && mastering.getValue()
        mastering.setValue(!open)
        service.switchScreen(open ? "default" : "mixer")
    }
    return (
        <div className={className}>
            <Button lifecycle={lifecycle} className="pill" onClick={toggleMastering}
                    appearance={{cursor: "pointer", tooltip: "Master the whole mix"}}>
                <Icon symbol={IconSymbol.Mixing}/>
                <span className="mastering-label"><b>Mastering</b> {masteringLabel}</span>
            </Button>
            {volume}
        </div>
    )
}
