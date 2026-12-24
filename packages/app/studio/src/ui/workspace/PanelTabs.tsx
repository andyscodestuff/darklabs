import css from "./PanelTabs.sass?inline"
import {Exec, Lifecycle, Provider} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {IconSymbol} from "@opendaw/studio-enums"
import {Button} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {Icon} from "@/ui/components/Icon"
import {PanelType} from "@/ui/workspace/PanelType"

const className = Html.adoptStyleSheet(css, "PanelTabs")

export type PanelTab = {
    label: string
    icon: IconSymbol
    isActive: Provider<boolean>
    isAvailable: Provider<boolean>
    onClick: Exec
}

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    tabs: ReadonlyArray<PanelTab>
}

export const panelTab = ({panelLayout}: StudioService, label: string, icon: IconSymbol, type: PanelType): PanelTab => ({
    label, icon,
    isActive: () => panelLayout.getByType(type).isVisible,
    isAvailable: () => panelLayout.getByType(type).panelState.nonEmpty(),
    onClick: () => panelLayout.toggle(type)
})

export const PanelTabs = ({lifecycle, service, tabs}: Construct) => {
    const entries = tabs.map(tab => {
        const element: HTMLElement = (
            <Button lifecycle={lifecycle} className="tab" onClick={tab.onClick} appearance={{cursor: "pointer"}}>
                <Icon symbol={tab.icon}/> <span>{tab.label}</span>
            </Button>
        )
        return {tab, element}
    })
    const element: HTMLElement = <div className={className}>{entries.map(({element}) => element)}</div>
    const update = () => {
        entries.forEach(({tab, element}) => {
            element.classList.toggle("active", tab.isActive())
            element.classList.toggle("hidden", !tab.isAvailable())
        })
        element.classList.toggle("hidden", !tabs.some(tab => tab.isAvailable()))
    }
    lifecycle.ownAll(
        service.panelLayout.subscribe(update),
        service.layout.screen.subscribe(update)
    )
    update()
    return element
}
