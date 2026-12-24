import {Objects, Option} from "@opendaw/lib-std"
import {IconSymbol} from "@opendaw/studio-enums"
import {DeviceFactory, DeviceHost, Devices, InstrumentFactories, InstrumentFactory} from "@opendaw/studio-adapters"
import {EffectFactories, EffectFactory, PresetEntry, Project} from "@opendaw/studio-core"
import type {StudioService} from "@/service/StudioService"
import {WclapDescriber} from "@/service/WclapDescriber"
import {SpotlightEntry} from "@/ui/spotlight/SpotlightEntry"
import {SpotlightCreate} from "@/ui/spotlight/SpotlightCreate"
import {SwgEffects} from "@/ui/devices/panel/SwgEffects"
import {StudioFeatures} from "@/StudioFeatures"

const enum Group {Device, Plugin, UserPreset, StockPreset}

type Accepts = "audio" | "midi"

type Owned = { readonly owner: Option<DeviceFactory>, readonly entry: SpotlightEntry }

const instrumentOf = (key: string): Option<InstrumentFactory> =>
    Option.wrap(StudioFeatures.offersDevice(key) ? (InstrumentFactories.Named as Record<string, InstrumentFactory>)[key] : null)

const effectOf = (key: string): Option<EffectFactory> =>
    Option.wrap(StudioFeatures.offersDevice(key) ? (EffectFactories.MergedNamed as Record<string, EffectFactory>)[key] : null)

export namespace SpotlightCreateEntries {
    export const collect = (service: StudioService, wclaps: ReadonlyArray<SpotlightCreate.Wclap>): ReadonlyArray<SpotlightEntry> => {
        const blocked = effectBlocker(service.hasProfile ? Option.wrap(service.project) : Option.None)
        const create = (label: string, names: ReadonlyArray<string>, qualifiers: ReadonlyArray<string>, icon: IconSymbol,
                        detail: string, group: Group, disabled: Option<string>, run: () => void,
                        children: ReadonlyArray<SpotlightEntry> = []): SpotlightEntry => ({
            verb: "create", label, names, qualifiers, icon, detail, group, disabled, children, run
        })
        const presets = service.presets.presets().flatMap((entry: PresetEntry): ReadonlyArray<Owned> => {
            const group = entry.source === "user" ? Group.UserPreset : Group.StockPreset
            const source = entry.source === "user" ? "User" : entry.source === "community" ? "Community" : "Stock"
            switch (entry.category) {
                case "instrument":
                case "audio-unit": {
                    const key = entry.category === "instrument" ? entry.device : entry.instrument
                    const kind = entry.category === "instrument" ? "Preset" : "Rack"
                    return instrumentOf(key).match({
                        none: () => [],
                        some: factory => [{owner: Option.wrap(factory), entry: create(`Create ${factory.defaultName} · ${entry.name}`,
                            [entry.name], [factory.defaultName], factory.defaultIcon, `${source} ${kind}`, group, Option.None,
                            () => SpotlightCreate.preset(service, entry))}]
                    })
                }
                case "audio-effect":
                case "midi-effect":
                    return effectOf(entry.device).match({
                        none: () => [],
                        some: factory => [{owner: Option.wrap(factory), entry: create(`Create ${factory.defaultName} · ${entry.name}`,
                            [entry.name], [factory.defaultName], factory.defaultIcon, `${source} Preset`, group,
                            blocked(factory.type), () => SpotlightCreate.preset(service, entry))}]
                    })
                case "audio-effect-chain":
                    return [{owner: Option.None, entry: create(`Create Audio Effect Chain · ${entry.name}`, [entry.name],
                        ["Audio Effect Chain"], EffectFactories.AudioNamed.AudioEffectComposite.defaultIcon,
                        `${source} Chain`, group, blocked("audio"), () => SpotlightCreate.preset(service, entry))}]
                case "midi-effect-chain":
                    return [{owner: Option.None, entry: create(`Create MIDI Effect Chain · ${entry.name}`, [entry.name],
                        ["MIDI Effect Chain"], EffectFactories.MidiNamed.Arpeggio.defaultIcon,
                        `${source} Chain`, group, blocked("midi"), () => SpotlightCreate.preset(service, entry))}]
            }
        })
        const wclapEntries = wclaps.flatMap((wclap): ReadonlyArray<SpotlightEntry> => {
            const {name, info} = wclap
            const vendor = info.vendor.length > 0 ? ` · ${info.vendor}` : ""
            switch (WclapDescriber.kindOf(info)) {
                case "instrument":
                    return [create(`Create ${name}`, [name, "WebCLAP"], [info.vendor], IconSymbol.WebClap,
                        `Instrument${vendor}`, Group.Plugin, Option.None, () => SpotlightCreate.wclap(service, wclap))]
                case "audio-effect":
                    return [create(`Create ${name}`, [name, "WebCLAP"], [info.vendor], IconSymbol.WebClap,
                        `Effect${vendor}`, Group.Plugin, blocked("audio"), () => SpotlightCreate.wclap(service, wclap))]
                case "note-effect":
                    return [create(`Create ${name}`, [name, "WebCLAP"], [info.vendor], IconSymbol.WebClap,
                        `Note Effect${vendor}`, Group.Plugin, blocked("midi"), () => SpotlightCreate.wclap(service, wclap))]
            }
        })
        const childrenOf = (factory: DeviceFactory): ReadonlyArray<SpotlightEntry> =>
            presets.filter(({owner}) => owner.contains(factory)).map(({entry}) => entry)
        const instruments = InstrumentFactories.sorted().filter(([key]) => StudioFeatures.offersDevice(key)).map(([, factory]) => create(`Create ${factory.defaultName}`,
            [factory.defaultName, factory.briefDescription], [], factory.defaultIcon, "Instrument", Group.Device,
            Option.None, () => SpotlightCreate.instrument(service, factory), childrenOf(factory)))
        const effects = Objects.entries(EffectFactories.MergedNamed)
            .filter(([key]) => StudioFeatures.offersDevice(key)).map(([, factory]) => create(
            `Create ${factory.defaultName}`, [factory.defaultName, factory.briefDescription], [], factory.defaultIcon,
            factory.type === "audio" ? "Audio Effect" : "MIDI Effect", Group.Device, blocked(factory.type),
            () => SpotlightCreate.effect(service, factory), childrenOf(factory)))
        const swgEffects = SwgEffects.All.map(effect => create(`Create ${effect.name}`, [effect.name, effect.brief], ["SWG"], effect.icon,
            "Audio Effect", Group.Device, blocked("audio"), () => SpotlightCreate.swgEffect(service, effect)))
        return [...instruments, ...effects, ...swgEffects, ...wclapEntries, ...presets.map(({entry}) => entry)]
    }

    const effectBlocker = (project: Option<Project>) => {
        const host: Option<DeviceHost> = project.flatMap(({userEditingManager, boxAdapters}) => userEditingManager.audioUnit.get()
            .map(vertex => boxAdapters.adapterFor(vertex.box, Devices.isHost)))
        return (accepts: Accepts): Option<string> => host.match({
            none: () => Option.wrap("Select an audio unit first"),
            some: host => DeviceHost.takesEffect(host, accepts) ? Option.None
                : Option.wrap(accepts === "midi" ? "Takes no MIDI effects" : "Takes no audio effects")
        })
    }
}
