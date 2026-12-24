import css from "./RetiredDeviceEditor.sass?inline"
import {Lifecycle} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {Box} from "@opendaw/lib-box"
import {DeviceBoxAdapter, DeviceHost, Devices} from "@opendaw/studio-adapters"
import {IconSymbol} from "@opendaw/studio-enums"
import {DeviceEditor} from "@/ui/devices/DeviceEditor.tsx"
import {MenuItems} from "@/ui/devices/menu-items.ts"
import {DevicePeakMeter} from "@/ui/devices/panel/DevicePeakMeter.tsx"
import {StudioService} from "@/service/StudioService"

const className = Html.adoptStyleSheet(css, "RetiredDeviceEditor")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    box: Box
    deviceHost: DeviceHost
}

export const RetiredDeviceEditor = ({lifecycle, service, box, deviceHost}: Construct) => {
    const {project} = service
    const adapter: DeviceBoxAdapter = project.boxAdapters.adapterFor(box, Devices.isAny)
    return (
        <DeviceEditor lifecycle={lifecycle}
                      service={service}
                      adapter={adapter}
                      populateMenu={parent => Devices.isEffect(adapter)
                          ? MenuItems.forEffectDevice(parent, service, deviceHost, adapter)
                          : MenuItems.forAudioUnitInput(parent, service, deviceHost)}
                      populateControls={() => (
                          <div className={className}>
                              <span className="title">Scripted device</span>
                              <span>It still plays, but its code cannot be edited here.</span>
                          </div>
                      )}
                      populateMeter={() => (
                          <DevicePeakMeter lifecycle={lifecycle}
                                           receiver={project.liveStreamReceiver}
                                           address={adapter.address}/>
                      )}
                      icon={IconSymbol.Effects}/>
    )
}
