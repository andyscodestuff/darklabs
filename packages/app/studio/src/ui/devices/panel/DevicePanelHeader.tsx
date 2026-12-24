import {Lifecycle} from "@opendaw/lib-std"
import {createElement, Frag} from "@opendaw/lib-jsx"
import {AudioUnitBoxAdapter} from "@opendaw/studio-adapters"
import {StudioService} from "@/service/StudioService"
import {TrackIcon} from "@/ui/timeline/tracks/audio-unit/headers/TrackIcon"

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    unit: AudioUnitBoxAdapter
}

export const DevicePanelHeader = ({lifecycle, service, unit}: Construct) => (
    <Frag>
        <TrackIcon lifecycle={lifecycle} service={service} audioUnitBoxAdapter={unit}/>
        <span onInit={element => lifecycle.own(unit.input.catchupAndSubscribeLabelChange(option =>
            element.textContent = option.unwrapOrElse("")))}/>
    </Frag>
)
