import {asDefined, int, isInstanceOf, panic} from "@opendaw/lib-std"
import {BooleanField, Field, Float32Field, Int32Field, ObjectField, SchemaBox, StringField} from "@opendaw/lib-box"
import {EffectFactories, Project} from "@opendaw/studio-core"
import {AudioUnitBoxAdapter} from "@opendaw/studio-adapters"

export type RecipeValue = number | boolean | string

export type RecipeEffect = {
    key: EffectFactories.AudioEffectKeys
    values: Readonly<Record<string, RecipeValue>>
}

export type ChainRecipe = {
    name: string
    effects: ReadonlyArray<RecipeEffect>
}

export namespace ChainRecipes {
    export const All: ReadonlyArray<ChainRecipe> = [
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
    const findField = (box: SchemaBox, path: string): Field => {
        const [head, ...rest] = path.split("/")
        return rest.reduce((field: Field, name: string) => isInstanceOf(field, ObjectField)
                ? asDefined(field.fields().find(child => child.fieldName === name), `No field '${path}'`)
                : panic(`'${path}' is not an object`),
            box.field(head).unwrap(path))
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

    export const insert = (project: Project, unit: AudioUnitBoxAdapter, recipe: ChainRecipe, startIndex: int): void =>
        recipe.effects.forEach(({key, values}, index) => {
            const box = EffectFactories.AudioNamed[key].create(project, unit.box.audioEffects, startIndex + index)
            if (!isInstanceOf(box, SchemaBox)) {return panic(`${key} has no schema`)}
            Object.entries(values).forEach(([path, value]) => write(findField(box, path), value))
        })
}
