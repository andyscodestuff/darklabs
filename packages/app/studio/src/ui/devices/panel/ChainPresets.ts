import {Arrays, Errors, int, Notifier, Observer, Option, RuntimeNotifier, Subscription, UUID} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {AudioUnitBoxAdapter, Devices, EffectDeviceBoxAdapter, PresetDecoder, PresetHeader} from "@opendaw/studio-adapters"
import {PluginLoader, PresetEntry} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {PresetApplication} from "@/ui/browse/PresetApplication"
import {ChainRecipe, ChainRecipes} from "@/ui/devices/panel/ChainRecipes"

export type ChainPreset =
    | { type: "recipe", name: string, recipe: ChainRecipe }
    | { type: "entry", name: string, entry: PresetEntry }

type Applied = { name: string, chain: string }

export namespace ChainPresets {
    // which preset a unit's chain came from, for this session only
    const applied = new Map<string, Applied>()

    const changes = new Notifier<AudioUnitBoxAdapter>()

    export const subscribe = (observer: Observer<AudioUnitBoxAdapter>): Subscription => changes.subscribe(observer)

    export const effectsOf = (unit: AudioUnitBoxAdapter): ReadonlyArray<EffectDeviceBoxAdapter> =>
        unit.audioEffects.mapOr(chain => chain.adapters(), Arrays.empty())

    const chainOf = (unit: AudioUnitBoxAdapter): string =>
        effectsOf(unit).map(effect => UUID.toString(effect.uuid)).join()

    export const list = ({presets}: StudioService): ReadonlyArray<ChainPreset> => [
        ...ChainRecipes.All.map((recipe): ChainPreset => ({type: "recipe", name: recipe.name, recipe})),
        ...presets.presets().filter(entry => entry.category === "audio-effect-chain")
            .map((entry): ChainPreset => ({type: "entry", name: entry.name, entry}))
    ]

    export const nameOf = (unit: AudioUnitBoxAdapter): Option<string> =>
        Option.wrap(applied.get(UUID.toString(unit.uuid))).map(({name}) => name)

    // a star marks a chain that was changed since the preset was loaded
    export const labelOf = (unit: AudioUnitBoxAdapter): Option<string> => effectsOf(unit).length === 0
        ? Option.None
        : Option.wrap(applied.get(UUID.toString(unit.uuid)))
            .map(({name, chain}) => chain === chainOf(unit) ? name : `${name}*`)

    export const remember = (unit: AudioUnitBoxAdapter, name: string): void => {
        applied.set(UUID.toString(unit.uuid), {name, chain: chainOf(unit)})
        changes.notify(unit)
    }

    export const clear = ({project}: StudioService, unit: AudioUnitBoxAdapter): void => {
        applied.delete(UUID.toString(unit.uuid))
        project.editing.modify(() => Devices.deleteEffectDevices(effectsOf(unit)))
    }

    export const step = (service: StudioService, unit: AudioUnitBoxAdapter, delta: -1 | 1): Promise<void> => {
        const presets = list(service)
        const current = nameOf(unit).mapOr(name => presets.findIndex(preset => preset.name === name), -1)
        const next: int = current === -1 ? delta === 1 ? 0 : presets.length - 1 : (current + delta + presets.length) % presets.length
        return apply(service, unit, presets[next])
    }

    export const apply = async (service: StudioService, unit: AudioUnitBoxAdapter, preset: ChainPreset): Promise<void> => {
        const {project} = service
        if (preset.type === "recipe") {
            const {recipe} = preset
            const loaded = await Promises.tryCatch(Promise.all([
                ChainRecipes.loadSamples(service.sampleService, recipe),
                PluginLoader.ensure(PluginLoader.idsOf(ChainRecipes.boxNamesOf(recipe)))
            ]))
            if (loaded.status === "rejected") {
                console.warn(loaded.error)
                RuntimeNotifier.notify({message: "Cannot load the effects of this preset.", icon: "Warning"})
                return
            }
            if (!unit.box.isAttached()) {return}
            const [samples] = loaded.value
            project.editing.modify(() => {
                Devices.deleteEffectDevices(effectsOf(unit))
                ChainRecipes.insert(project, unit, recipe, samples, 0)
            })
            remember(unit, preset.name)
            return
        }
        const loaded = await Promises.tryCatch(PresetApplication.loadBytes(preset.entry.uuid, preset.entry.source))
        if (loaded.status === "rejected") {
            if (Errors.isAbort(loaded.error)) {return}
            console.warn(loaded.error)
            RuntimeNotifier.notify({message: "Cannot load preset.", icon: "Warning"})
            return
        }
        if (!unit.box.isAttached()) {return}
        project.editing.modify(() => {
            const previous = effectsOf(unit)
            const attempt = PresetDecoder.insertEffectChain(loaded.value, unit.box.audioEffects, previous.length, PresetHeader.ChainKind.Audio)
            if (attempt.isFailure()) {
                RuntimeNotifier.notify({message: "Cannot apply preset.", icon: "Warning"})
                return
            }
            Devices.deleteEffectDevices(previous)
        })
        remember(unit, preset.name)
    }
}
