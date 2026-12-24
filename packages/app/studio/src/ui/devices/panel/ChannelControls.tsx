import css from "./ChannelControls.sass?inline"
import {Lifecycle} from "@opendaw/lib-std"
import {Html} from "@opendaw/lib-dom"
import {createElement} from "@opendaw/lib-jsx"
import {AudioUnitBoxAdapter} from "@opendaw/studio-adapters"
import {Knob, RelativeUnitValueDragging, VolumeSlider} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {AutomationControl} from "@/ui/components/AutomationControl"
import {SnapCenter} from "@/ui/configs"

const className = Html.adoptStyleSheet(css, "ChannelControls")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    unit: AudioUnitBoxAdapter
}

export const ChannelControls = ({lifecycle, service, unit}: Construct) => {
    const {editing, midiLearning} = service.project
    const {volume, panning} = unit.namedParameter
    const {tracks} = unit
    return (
        <div className={className}>
            <div className="volume">
                <AutomationControl lifecycle={lifecycle} editing={editing} midiLearning={midiLearning}
                                   tracks={tracks} parameter={volume}>
                    <VolumeSlider lifecycle={lifecycle} editing={editing} parameter={volume}/>
                </AutomationControl>
            </div>
            <span>Volume</span>
            <div className="panning">
                <AutomationControl lifecycle={lifecycle} editing={editing} midiLearning={midiLearning}
                                   tracks={tracks} parameter={panning}>
                    <RelativeUnitValueDragging lifecycle={lifecycle} editing={editing} parameter={panning} options={SnapCenter}>
                        <Knob lifecycle={lifecycle} value={panning} anchor={0.5}/>
                    </RelativeUnitValueDragging>
                </AutomationControl>
            </div>
            <span>Pan</span>
        </div>
    )
}
