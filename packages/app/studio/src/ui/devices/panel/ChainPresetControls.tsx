import css from "./ChainPresetControls.sass?inline"
import {EmptyExec, Errors, Lifecycle, Procedure, Provider, RuntimeNotifier} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {Html} from "@opendaw/lib-dom"
import {createElement} from "@opendaw/lib-jsx"
import {MenuItem} from "@opendaw/studio-core"
import {AudioUnitBoxAdapter} from "@opendaw/studio-adapters"
import {Colors, IconSymbol} from "@opendaw/studio-enums"
import {Button} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {Icon} from "@/ui/components/Icon"
import {MenuButton} from "@/ui/components/MenuButton"
import {ChainPresets} from "@/ui/devices/panel/ChainPresets"

const className = Html.adoptStyleSheet(css, "ChainPresetControls")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
    unit: AudioUnitBoxAdapter
    populateMenu: Procedure<MenuItem>
}

export const ChainPresetControls = ({lifecycle, service, unit, populateMenu}: Construct) => {
    const name: HTMLElement = <span/>
    const update = () => {
        name.textContent = ChainPresets.labelOf(unit)
            .unwrapOrElse(ChainPresets.effectsOf(unit).length === 0 ? "No Preset" : "Custom")
    }
    const pagerButton = (icon: IconSymbol, tooltip: string, delta: -1 | 1): HTMLElement => (
        <Button lifecycle={lifecycle} onClick={() => ChainPresets.step(service, unit, delta)}
                appearance={{color: Colors.bright, cursor: "pointer", tooltip}}>
            <Icon symbol={icon}/>
        </Button>
    )
    const textButton = (label: string, run: Provider<Promise<void>>): HTMLElement => (
        <Button lifecycle={lifecycle} className="pill small action" appearance={{cursor: "pointer"}}
                onClick={async () => {
                    const {status, error} = await Promises.tryCatch(run())
                    if (status === "rejected" && !Errors.isAbort(error)) {
                        RuntimeNotifier.notify({message: String(error), icon: "Warning"})
                    }
                }}>
            {label}
        </Button>
    )
    const saveButton = textButton("Save Preset", () => ChainPresets.save(service, unit))
    const loadButton = textButton("Load Preset", () => ChainPresets.loadFromDisk(service, unit))
    const exportButton = textButton("Export Preset", () => ChainPresets.exportToDisk(service, unit))
    const refresh = () => {
        const empty = ChainPresets.effectsOf(unit).length === 0
        saveButton.classList.toggle("disabled", empty)
        exportButton.classList.toggle("disabled", empty)
        update()
    }
    unit.audioEffects.ifSome(chain =>
        lifecycle.own(chain.catchupAndSubscribe({onAdd: refresh, onRemove: refresh, onReorder: EmptyExec})))
    lifecycle.own(ChainPresets.subscribe(update))
    refresh()
    return (
        <div className={className}>
            <div className="top">
                <div className="tile"><Icon symbol={IconSymbol.Effects}/></div>
                <MenuButton className="menu" root={MenuItem.root().setRuntimeChildrenProcedure(populateMenu)}
                            appearance={{color: Colors.bright, tooltip: "Track options"}}>
                    <Icon symbol={IconSymbol.Menu}/>
                </MenuButton>
            </div>
            <div className="pill group pager">
                {pagerButton(IconSymbol.ChevronLeft, "Previous preset", -1)}
                <MenuButton className="name" appearance={{color: Colors.bright, tooltip: "Effect presets"}}
                            root={MenuItem.root().setRuntimeChildrenProcedure(parent => parent.addMenuItem(
                                MenuItem.default({label: "No Preset", selectable: ChainPresets.effectsOf(unit).length > 0})
                                    .setTriggerProcedure(() => ChainPresets.clear(service, unit)),
                                ...ChainPresets.list(service).map((preset, index) => MenuItem.default({
                                    label: preset.name, separatorBefore: index === 0,
                                    checked: ChainPresets.nameOf(unit).contains(preset.name)
                                }).setTriggerProcedure(() => ChainPresets.apply(service, unit, preset)))
                            ))}>
                    {name}
                </MenuButton>
                {pagerButton(IconSymbol.ChevronRight, "Next preset", 1)}
            </div>
            {saveButton}
            {loadButton}
            {exportButton}
        </div>
    )
}
