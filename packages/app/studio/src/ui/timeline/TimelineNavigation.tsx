import css from "./TimelineNavigation.sass?inline"
import {Lifecycle} from "@opendaw/lib-std"
import {StudioService} from "@/service/StudioService.ts"
import {LoopAreaEditor} from "@/ui/timeline/LoopAreaEditor.tsx"
import {TimeAxis} from "@/ui/timeline/TimeAxis.tsx"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {Colors, IconSymbol} from "@opendaw/studio-enums"
import {Button} from "@opendaw/plugin-ui"
import {Icon} from "@/ui/components/Icon"
import {MenuButton} from "@/ui/components/MenuButton"
import {Snapping} from "@/ui/timeline/Snapping"

const className = Html.adoptStyleSheet(css, "TimelineNavigation")

const ZoomStep = 0.25

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

export const TimelineNavigation = ({lifecycle, service}: Construct) => {
    const {range, snapping} = service.timeline
    const {editing, timelineBox} = service.project
    return (
        <div className={className}>
            <LoopAreaEditor lifecycle={lifecycle}
                            range={range}
                            snapping={snapping}
                            editing={editing}
                            loopArea={timelineBox.loopArea}/>
            <TimeAxis lifecycle={lifecycle} service={service}
                      snapping={snapping}
                      range={range}/>
            <div className="tools">
                <MenuButton root={Snapping.createMenuRoot(snapping)} appearance={{color: Colors.bright, tooltip: "Snap"}}>
                    <Icon symbol={IconSymbol.Magnet}/>
                </MenuButton>
                <Button lifecycle={lifecycle} onClick={() => range.scaleBy(ZoomStep, 0.5)}
                        appearance={{color: Colors.bright, tooltip: "Zoom out"}}>
                    <Icon symbol={IconSymbol.ZoomOut}/>
                </Button>
                <Button lifecycle={lifecycle} onClick={() => range.scaleBy(-ZoomStep, 0.5)}
                        appearance={{color: Colors.bright, tooltip: "Zoom in"}}>
                    <Icon symbol={IconSymbol.ZoomIn}/>
                </Button>
            </div>
        </div>
    )
}