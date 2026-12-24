import {EmptyExec, Lifecycle, ObservableValue} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {AudioUnitBoxAdapter, TrackType} from "@opendaw/studio-adapters"
import {IconSymbol} from "@opendaw/studio-enums"
import {Button} from "@opendaw/plugin-ui"
import {Icon} from "@/ui/components/Icon.tsx"
import {StudioService} from "@/service/StudioService"

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    audioUnitBoxAdapter: AudioUnitBoxAdapter
    head: ObservableValue<boolean>
}

// a unit without automation gets a volume lane on the first press
export const CollapseAutomationButton = ({lifecycle, service, audioUnitBoxAdapter, head}: Construct) => {
    const {editing, api, userEditingManager: {viewStates}} = service.project
    const collapsed = viewStates.automationCollapsed(audioUnitBoxAdapter.box)
    const groupCollapsed = viewStates.groupCollapsed(audioUnitBoxAdapter.box)
    const hasAutomation = () => audioUnitBoxAdapter.tracks.values().some(track => track.type === TrackType.Value)
    const button: HTMLElement = (
        <Button lifecycle={lifecycle} className="pill round collapse-automation"
                appearance={{tooltip: "Automation"}}
                onClick={() => editing.modify(() => {
                    if (hasAutomation()) {
                        collapsed.setValue(!collapsed.getValue())
                    } else {
                        api.createAutomationTrack(audioUnitBoxAdapter.box, audioUnitBoxAdapter.namedParameter.volume.field)
                        collapsed.setValue(false)
                    }
                })}>
            <Icon symbol={IconSymbol.ChevronDown}/>
        </Button>
    )
    const update = () => {
        button.classList.toggle("hidden", !head.getValue() || groupCollapsed.getValue())
        button.classList.toggle("open", hasAutomation() && !collapsed.getValue())
    }
    lifecycle.ownAll(
        collapsed.subscribe(update),
        head.subscribe(update),
        groupCollapsed.subscribe(update),
        audioUnitBoxAdapter.tracks.catchupAndSubscribe({onAdd: update, onRemove: update, onReorder: EmptyExec})
    )
    update()
    return button
}
