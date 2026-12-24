import {asDefined, asInstanceOf, int, isDefined, isInstanceOf, panic} from "@opendaw/lib-std"
import {BooleanField, Box, Field, Float32Field, Int32Field, ObjectField, StringField} from "@opendaw/lib-box"
import {Pointers} from "@opendaw/studio-enums"
import {AudioEffectCompositeCellBox, FrequencySplitBox} from "@opendaw/studio-boxes"
import {EffectFactories, Project} from "@opendaw/studio-core"
import {AudioUnitBoxAdapter} from "@opendaw/studio-adapters"

export type RecipeValue = number | boolean | string

export type RecipeEffect = {
    key: EffectFactories.AudioEffectKeys
    values: Readonly<Record<string, RecipeValue>>
    // the effects of each band of a frequency split, as many bands as listed
    bands?: ReadonlyArray<ReadonlyArray<RecipeEffect>>
}

export type ChainRecipe = {
    name: string
    effects: ReadonlyArray<RecipeEffect>
}

export namespace ChainRecipes {
    export const All: ReadonlyArray<ChainRecipe> = [
        {
            name: "SWG MAIN", effects: [
                {key: "Compressor", values: {label: "DIGI Comp", threshold: -29, ratio: 3.1, knee: 11, attack: 0, release: 300}},
                {key: "Gate", values: {label: "Noise Gate", threshold: -48.5, attack: 5, release: 200}},
                {
                    key: "FrequencySplit", values: {label: "DeEsser", crossover1: 6392},
                    bands: [[], [{key: "Compressor", values: {threshold: -13.8, ratio: 2.5, knee: 6, attack: 1, release: 60, automakeup: false}}]]
                },
                {
                    key: "Revamp", values: {
                        label: "EQ3-M", enabled: false, "highPass/enabled": false,
                        "lowShelf/enabled": true, "lowShelf/frequency": 100, "lowShelf/gain": 0,
                        "midBell/enabled": true, "midBell/frequency": 1800, "midBell/gain": 1,
                        "highShelf/enabled": true, "highShelf/frequency": 8000, "highShelf/gain": 5
                    }
                },
                {
                    key: "Delay", values: {
                        label: "D-Delay", delayMusical: 0, delayMillis: 390, preSyncTimeLeft: 0, preSyncTimeRight: 0,
                        feedback: 0, cross: 0, filter: 0.79, lfoDepth: 0, dry: 0, wet: -21.5
                    }
                },
                {
                    // the seven sliders of the graphic EQ, fitted to five bands
                    key: "Revamp", values: {
                        label: "Graphic EQ", "highPass/enabled": false,
                        "lowShelf/enabled": true, "lowShelf/frequency": 585, "lowShelf/gain": 0.33,
                        "lowBell/enabled": true, "lowBell/frequency": 103, "lowBell/gain": -4.65, "lowBell/q": 1.1,
                        "midBell/enabled": true, "midBell/frequency": 1357, "midBell/gain": -5.89, "midBell/q": 0.213,
                        "highBell/enabled": true, "highBell/frequency": 3116, "highBell/gain": 6.92, "highBell/q": 0.927,
                        "highShelf/enabled": true, "highShelf/frequency": 7625, "highShelf/gain": 0.34
                    }
                },
                {key: "Reverb", values: {label: "Studio Reverb", decay: 0.26, damp: 0.83, dry: -2.2, wet: -13.2}}
            ]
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

    const fillBands = (project: Project, split: FrequencySplitBox, bands: ReadonlyArray<ReadonlyArray<RecipeEffect>>): void => {
        const cells = split.entries.pointerHub.incoming()
            .map(({box}) => asInstanceOf(box, AudioEffectCompositeCellBox))
            .toSorted((left, right) => left.index.getValue() - right.index.getValue())
        // not setFrequencySplitBandCount: its adapters fail on a split created in the same transaction
        cells.slice(bands.length).forEach(cell => cell.delete())
        bands.forEach((effects, index) => insertAll(project, cells[index].audioEffects, effects, 0))
    }

    const insertAll = (project: Project, host: Field<Pointers.AudioEffectHost>, effects: ReadonlyArray<RecipeEffect>, startIndex: int): void =>
        effects.forEach(({key, values, bands}, index) => {
            const box = EffectFactories.AudioNamed[key].create(project, host, startIndex + index)
            Object.entries(values).forEach(([path, value]) => write(findField(box, path), value))
            if (isDefined(bands)) {fillBands(project, asInstanceOf(box, FrequencySplitBox), bands)}
        })

    const boxNames = (effects: ReadonlyArray<RecipeEffect>): ReadonlyArray<string> => effects.flatMap(({key, bands}) =>
        [EffectFactories.AudioNamed[key].boxName, ...(bands ?? []).flatMap(boxNames)])

    export const boxNamesOf = ({effects}: ChainRecipe): ReadonlyArray<string> => boxNames(effects)

    export const insert = (project: Project, unit: AudioUnitBoxAdapter, recipe: ChainRecipe, startIndex: int): void =>
        insertAll(project, unit.box.audioEffects, recipe.effects, startIndex)
}
