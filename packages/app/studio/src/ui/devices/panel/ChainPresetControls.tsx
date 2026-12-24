import css from "./ChainPresetControls.sass?inline"
import {EmptyExec, Lifecycle, Procedure} from "@opendaw/lib-std"
import {Html} from "@opendaw/lib-dom"
import {createElement} from "@opendaw/lib-jsx"
import {MenuItem} from "@opendaw/studio-core"
import {AudioUnitBoxAdapter, PresetHeader} from "@opendaw/studio-adapters"
import {IndexedBox} from "@opendaw/lib-box"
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
    const saveButton: HTMLElement = (
        <Button lifecycle={lifecycle} className="pill small save" appearance={{cursor: "pointer"}}
                onClick={() => {
                    const effects = ChainPresets.effectsOf(unit)
                    if (effects.length === 0) {return}
                    service.presets.saveAsChainPreset(PresetHeader.ChainKind.Audio, effects.map(({box}) => box)
                        .filter(IndexedBox.isIndexedBox))
                }}>
            Save Preset
        </Button>
    )
    const refresh = () => {
        saveButton.classList.toggle("disabled", ChainPresets.effectsOf(unit).length === 0)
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
        </div>
    )
}
