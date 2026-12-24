import {isDefined, Lifecycle, Terminator} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {AudioUnitBoxAdapter} from "@opendaw/studio-adapters"
import {Button} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {DeviceDialog} from "@/ui/browse/DeviceDialog"
import {ChainPresets} from "@/ui/devices/panel/ChainPresets"
import {PanelType} from "@/ui/workspace/PanelType"

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    audioUnitBoxAdapter: AudioUnitBoxAdapter
}

export const TrackEffectsButton = ({lifecycle, service, audioUnitBoxAdapter}: Construct) => {
    const effects = () => audioUnitBoxAdapter.audioEffects.mapOr(chain => chain.adapters(), [])
    const label: HTMLElement = <span/>
    const element: HTMLElement = (
        <Button lifecycle={lifecycle} className="track-effects" appearance={{cursor: "pointer", tooltip: "Effects"}}
                onClick={() => {
                    service.project.userEditingManager.audioUnit.edit(audioUnitBoxAdapter.box.editing)
                    service.panelLayout.showIfAvailable(PanelType.DevicePanel)
                    if (effects().length > 0) {return}
                    DeviceDialog.open(service, {type: "insert", host: audioUnitBoxAdapter, accepts: "audio", index: 0})
                }}>
            {label}
        </Button>
    )
    const labels = lifecycle.own(new Terminator())
    const updateLabel = () => {
        const [first, ...others] = effects()
        element.classList.toggle("filled", isDefined(first))
        label.textContent = isDefined(first)
            ? `FX ${ChainPresets.labelOf(audioUnitBoxAdapter).unwrapOrElse(() =>
                `${first.labelField.getValue()}${others.length > 0 ? ` +${others.length}` : ""}`)}`
            : "+FX"
    }
    const update = () => {
        labels.terminate()
        labels.ownAll(...effects().map(effect => effect.labelField.subscribe(updateLabel)))
        updateLabel()
    }
    audioUnitBoxAdapter.audioEffects.ifSome(chain =>
        lifecycle.own(chain.catchupAndSubscribe({onAdd: update, onRemove: update, onReorder: update})))
    lifecycle.own(ChainPresets.subscribe(updateLabel))
    update()
    return element
}
