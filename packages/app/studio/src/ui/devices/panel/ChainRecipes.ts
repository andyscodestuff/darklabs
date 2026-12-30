import {asDefined, asInstanceOf, int, isDefined, isInstanceOf, panic, UUID} from "@opendaw/lib-std"
import {BooleanField, Box, Field, Float32Field, IndexedBox, Int32Field, ObjectField, PointerField, StringField} from "@opendaw/lib-box"
import {Pointers} from "@opendaw/studio-enums"
import {AudioEffectCompositeBox, AudioEffectCompositeCellBox, AudioFileBox} from "@opendaw/studio-boxes"
import {EffectFactories, PluginLoader, Project, SampleService} from "@opendaw/studio-core"
import {AudioUnitBoxAdapter, EffectPointerType, Sample} from "@opendaw/studio-adapters"
import {SwgEffects} from "@/ui/devices/panel/SwgEffects"

export type RecipeValue = number | boolean | string

export type RecipeEffect = {
    key: EffectFactories.AudioEffectKeys
    values: Readonly<Record<string, RecipeValue>>
    // the parallel chains of an FX composite
    cells?: ReadonlyArray<RecipeCell>
    // names this effect for the sideChain of a later one
    id?: string
    sideChain?: string
    // the impulse response of a convolver
    impulse?: RecipeImpulse
}

export type RecipeCell = {
    gain?: number
    effects: ReadonlyArray<RecipeEffect>
}

export type RecipeImpulse = {
    name: string
    url: string
}

export type RecipeSamples = ReadonlyMap<string, Sample>

export type ChainRecipe = {
    name: string
    effects: ReadonlyArray<RecipeEffect>
}

export namespace ChainRecipes {
    export const All: ReadonlyArray<ChainRecipe> = [
        {
            // EQ3-M is switched off in the original chain
            name: "SWG MAIN", effects: SwgEffects.All.map(({name, effect}) =>
                name === "EQ3-M" ? {...effect, values: {...effect.values, enabled: false}} : effect)
        },
        {
            name: "Clean Vocal", effects: [
                {key: "Gate", values: {threshold: -48, release: 200, floor: -24}},
                {key: "Revamp", values: {"highPass/enabled": true, "highPass/frequency": 90, "highShelf/enabled": true, "highShelf/frequency": 9000, "highShelf/gain": 2.5}},
                {key: "Compressor", values: {threshold: -20, ratio: 3, knee: 6, attack: 8, release: 90}},
                {key: "Reverb", values: {decay: 0.35, damp: 0.6, wet: -20}}
            ]
        },
        {
            name: "Tuned Vocal", effects: [
                {key: "Autotune", values: {retune: 0.9, amount: 1, follow: true}},
                {key: "Compressor", values: {threshold: -22, ratio: 4, knee: 6, attack: 4, release: 80}},
                {key: "Delay", values: {feedback: 0.3, wet: -20}},
                {key: "DattorroReverb", values: {decay: 0.55, wet: -18}}
            ]
        },
        {
            name: "Telephone", effects: [
                {key: "Revamp", values: {"highPass/enabled": true, "highPass/frequency": 450, "highPass/order": 2, "lowPass/enabled": true, "lowPass/frequency": 3200, "lowPass/order": 2}},
                {key: "Waveshaper", values: {equation: "tanh", inputGain: 14, outputGain: -6}}
            ]
        },
        {
            name: "Dreamy Space", effects: [
                {key: "Delay", values: {feedback: 0.55, wet: -12, lfoDepth: 2}},
                {key: "DattorroReverb", values: {decay: 0.88, preDelay: 30, wet: -8}}
            ]
        },
        {
            name: "Lo-Fi", effects: [
                {key: "Crusher", values: {crush: 0.35, bits: 10, mix: 0.7}},
                {key: "Revamp", values: {"highPass/enabled": true, "highPass/frequency": 120, "lowPass/enabled": true, "lowPass/frequency": 6500}}
            ]
        },
        {
            name: "Punchy Beat", effects: [
                {key: "Compressor", values: {threshold: -18, ratio: 4, knee: 3, attack: 25, release: 60}},
                {key: "Revamp", values: {"lowShelf/enabled": true, "lowShelf/frequency": 80, "lowShelf/gain": 3}},
                {key: "Maximizer", values: {}}
            ]
        }
    ]

    // a path of field names, "highPass/frequency"
    const findField = (box: Box, path: string): Field => {
        const [head, ...rest] = path.split("/")
        return rest.reduce((field: Field, name: string) => isInstanceOf(field, ObjectField)
                ? asDefined(field.fields().find(child => child.fieldName === name), `No field '${path}'`)
                : panic(`'${path}' is not an object`),
            asDefined(box.fields().find(child => child.fieldName === head), `No field '${path}'`))
    }

    const write = (field: Field, value: RecipeValue): void => {
        if (isInstanceOf(field, BooleanField) && typeof value === "boolean") {
            field.setValue(value)
        } else if (isInstanceOf(field, StringField) && typeof value === "string") {
            field.setValue(value)
        } else if ((isInstanceOf(field, Float32Field) || isInstanceOf(field, Int32Field)) && typeof value === "number") {
            field.setValue(value)
        } else {
            panic(`Cannot write ${value} to ${field.fieldName}`)
        }
    }

    const pointerOf = (box: Box, pointerType: Pointers): PointerField => {
        const field = findField(box, pointerType === Pointers.SideChain ? "sideChain" : "file")
        return isInstanceOf(field, PointerField) ? field : panic(`${box.name}: '${field.fieldName}' is no pointer`)
    }

    const fileOf = ({boxGraph}: Project, {uuid: uuidAsString, name, duration}: Sample): AudioFileBox => {
        const uuid = UUID.parse(uuidAsString)
        return boxGraph.findBox<AudioFileBox>(uuid).unwrapOrElse(() => AudioFileBox.create(boxGraph, uuid, box => {
            box.fileName.setValue(name)
            box.endInSeconds.setValue(duration)
        }))
    }

    const create = (project: Project,
                    samples: RecipeSamples,
                    named: Map<string, Box>,
                    host: Field<EffectPointerType>,
                    {key, values, cells, id, sideChain, impulse}: RecipeEffect,
                    index: int): Box => {
        const box = EffectFactories.AudioNamed[key].create(project, host, index)
        Object.entries(values).forEach(([path, value]) => write(findField(box, path), value))
        if (isDefined(id)) {named.set(id, box)}
        if (isDefined(sideChain)) {
            pointerOf(box, Pointers.SideChain).refer(asDefined(named.get(sideChain), `No effect '${sideChain}'`))
        }
        if (isDefined(impulse)) {
            const sample = asDefined(samples.get(impulse.url), `No sample '${impulse.url}'`)
            pointerOf(box, Pointers.AudioFile).refer(fileOf(project, sample))
        }
        cells?.forEach(({gain, effects}, cellIndex) => {
            const {entries} = asInstanceOf(box, AudioEffectCompositeBox)
            const cell = AudioEffectCompositeCellBox.create(project.boxGraph, UUID.generate(), cell => {
                cell.composite.refer(entries)
                cell.index.setValue(cellIndex)
                cell.gain.setValue(gain ?? 0.0)
            })
            effects.forEach((effect, index) => create(project, samples, named, cell.audioEffects, effect, index))
        })
        return box
    }

    const flatten = (effects: ReadonlyArray<RecipeEffect>): ReadonlyArray<RecipeEffect> => effects.flatMap(effect =>
        [effect, ...(effect.cells ?? []).flatMap(cell => flatten(cell.effects))])

    const boxNamesOf = (effects: ReadonlyArray<RecipeEffect>): ReadonlyArray<string> =>
        flatten(effects).map(({key}) => EffectFactories.AudioNamed[key].boxName)

    const loadSamples = async (sampleService: SampleService, effects: ReadonlyArray<RecipeEffect>): Promise<RecipeSamples> =>
        new Map(await Promise.all(Array.from(new Map(flatten(effects).flatMap(({impulse}) => isDefined(impulse) ? [[impulse.url, impulse.name]] : [])),
            async ([url, name]): Promise<[string, Sample]> => {
                const response = await fetch(url)
                if (!response.ok) {return panic(`Cannot load '${url}' (${response.status})`)}
                // bpm 0 is 'unknown' and skips the tempo detection
                return [url, await sampleService.importFile({name, bpm: 0, arrayBuffer: await response.arrayBuffer()})]
            })))

    // the plugins and samples the effects need, before the transaction that inserts them
    export const load = async (sampleService: SampleService, effects: ReadonlyArray<RecipeEffect>): Promise<RecipeSamples> => {
        const [samples] = await Promise.all([loadSamples(sampleService, effects), PluginLoader.ensure(PluginLoader.idsOf(boxNamesOf(effects)))])
        return samples
    }

    export const insert = (project: Project, unit: AudioUnitBoxAdapter, recipe: ChainRecipe, samples: RecipeSamples, startIndex: int): void =>
        recipe.effects.forEach((effect, index) => create(project, samples, new Map<string, Box>(), unit.box.audioEffects, effect, startIndex + index))

    // one effect among those already in the chain, the later ones move up
    export const insertEffect = (project: Project, host: Field<EffectPointerType>, effect: RecipeEffect, samples: RecipeSamples, index: int): Box =>
        create(project, samples, new Map<string, Box>(), host, effect, IndexedBox.insertOrder(host, index))
}
