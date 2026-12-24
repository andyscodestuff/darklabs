import {asDefined, asInstanceOf, int, isDefined, isInstanceOf, panic, UUID} from "@opendaw/lib-std"
import {BooleanField, Box, Field, Float32Field, Int32Field, ObjectField, PointerField, StringField} from "@opendaw/lib-box"
import {Pointers} from "@opendaw/studio-enums"
import {AudioEffectCompositeBox, AudioEffectCompositeCellBox, AudioFileBox} from "@opendaw/studio-boxes"
import {EffectFactories, Project, SampleService} from "@opendaw/studio-core"
import {AudioUnitBoxAdapter, Sample} from "@opendaw/studio-adapters"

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
            // measured against exports of the BandLab chain, see plans/darklabs-reskin.md
            name: "SWG MAIN", effects: [
                {
                    key: "Compressor", values: {
                        label: "DIGI Comp", threshold: -15.08, ratio: 2.95, knee: 5.25, attack: 0.02, release: 79.5, makeup: 6.02, automakeup: false
                    }
                },
                {
                    key: "AudioEffectComposite", values: {label: "Noise Gate"},
                    cells: [{
                        effects: [
                            {key: "Gate", values: {threshold: -48.5, attack: 17.5, hold: 33, release: 200}},
                            {key: "Gate", values: {threshold: -42, attack: 2.7, hold: 19, release: 31, floor: -4.24}},
                            {key: "Gate", values: {threshold: -36.1, attack: 2.7, hold: 19, release: 31, floor: -4.55}}
                        ]
                    }]
                },
                {
                    // the silent first cell only feeds the detector of the second
                    key: "AudioEffectComposite", values: {label: "DeEsser"},
                    cells: [
                        {
                            gain: Number.NEGATIVE_INFINITY,
                            effects: [{key: "Revamp", id: "detector", values: {label: "Detector", "highPass/enabled": true, "highPass/frequency": 7385, "highPass/order": 0, "highPass/q": 0.612}}]
                        },
                        {
                            effects: [{
                                key: "Compressor", sideChain: "detector",
                                values: {threshold: -39.3, ratio: 24, knee: 0, attack: 5.87, release: 28.6, automakeup: false, mix: 0.794}
                            }]
                        }
                    ]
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
                    key: "AudioEffectComposite", values: {label: "D-Delay"},
                    cells: [
                        {effects: [{key: "StereoTool", values: {volume: 3.78}}]},
                        {
                            effects: [
                                {
                                    key: "Delay", values: {
                                        delayMusical: 0, delayMillis: 375.8, preSyncTimeLeft: 0, preMillisTimeLeft: 0.4, preSyncTimeRight: 0,
                                        feedback: 0, cross: 0, lfoDepth: 0, dry: Number.NEGATIVE_INFINITY, wet: -17.4
                                    }
                                },
                                {
                                    key: "Revamp", values: {
                                        "highPass/enabled": true, "highPass/frequency": 81, "highPass/order": 0, "highPass/q": 0.134,
                                        "lowPass/enabled": true, "lowPass/frequency": 6796, "lowPass/order": 0, "lowPass/q": 0.16
                                    }
                                }
                            ]
                        }
                    ]
                },
                {
                    key: "Revamp", values: {
                        label: "Graphic EQ", "highPass/enabled": false,
                        "lowShelf/enabled": true, "lowShelf/frequency": 560, "lowShelf/gain": -0.614,
                        "lowBell/enabled": true, "lowBell/frequency": 116.2, "lowBell/gain": -5.932, "lowBell/q": 0.314,
                        "midBell/enabled": true, "midBell/frequency": 755.7, "midBell/gain": -10.216, "midBell/q": 0.35,
                        "highBell/enabled": true, "highBell/frequency": 16000, "highBell/gain": -1.584, "highBell/q": 0.263,
                        "highShelf/enabled": true, "highShelf/frequency": 13927, "highShelf/gain": -0.679
                    }
                },
                {
                    key: "Convolver", impulse: {name: "SWG Room", url: "/impulses/swg-room.wav"},
                    values: {label: "Studio Reverb", normalize: false, wet: 0, dry: -1.01}
                }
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

    const insertAll = (project: Project,
                       samples: RecipeSamples,
                       named: Map<string, Box>,
                       host: Field<Pointers.AudioEffectHost>,
                       effects: ReadonlyArray<RecipeEffect>,
                       startIndex: int): void =>
        effects.forEach(({key, values, cells, id, sideChain, impulse}, index) => {
            const box = EffectFactories.AudioNamed[key].create(project, host, startIndex + index)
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
                insertAll(project, samples, named, cell.audioEffects, effects, 0)
            })
        })

    const flatten = (effects: ReadonlyArray<RecipeEffect>): ReadonlyArray<RecipeEffect> => effects.flatMap(effect =>
        [effect, ...(effect.cells ?? []).flatMap(cell => flatten(cell.effects))])

    export const boxNamesOf = ({effects}: ChainRecipe): ReadonlyArray<string> =>
        flatten(effects).map(({key}) => EffectFactories.AudioNamed[key].boxName)

    // the samples a recipe needs, to be loaded before the transaction that inserts it
    export const loadSamples = async (sampleService: SampleService, {effects}: ChainRecipe): Promise<RecipeSamples> =>
        new Map(await Promise.all(flatten(effects).flatMap(({impulse}) => isDefined(impulse) ? [impulse] : [])
            .map(async ({name, url}): Promise<[string, Sample]> => {
                const response = await fetch(url)
                if (!response.ok) {return panic(`Cannot load '${url}' (${response.status})`)}
                // bpm 0 is 'unknown' and skips the tempo detection
                return [url, await sampleService.importFile({name, bpm: 0, arrayBuffer: await response.arrayBuffer()})]
            })))

    export const insert = (project: Project, unit: AudioUnitBoxAdapter, recipe: ChainRecipe, samples: RecipeSamples, startIndex: int): void =>
        insertAll(project, samples, new Map<string, Box>(), unit.box.audioEffects, recipe.effects, startIndex)
}
