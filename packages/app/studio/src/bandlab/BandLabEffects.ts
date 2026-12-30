import {asDefined, clamp, int, isAbsent, isDefined, Option} from "@opendaw/lib-std"
import {gainToDb} from "@opendaw/lib-dsp"
import type {RecipeEffect, RecipeValue} from "@/ui/devices/panel/ChainRecipes"
import {SwgEffects} from "@/ui/devices/panel/SwgEffects"
import {BandLabProject} from "@/bandlab/BandLabProject"

export type BandLabEffect = {
    name: string
    // measured against BandLab, or a plain filter. Otherwise the settings are only translated.
    exact: boolean
    effect: RecipeEffect
}

export namespace BandLabEffects {
    type Read = (name: string) => number
    type Settings = Readonly<Record<string, number>>
    type Converter = {
        name: string
        // the settings the SWG effect was measured with
        measured?: Settings
        convert: (read: Read, params: Readonly<Record<string, BandLabProject.Param>>) => Option<{ effect: RecipeEffect, exact: boolean }>
    }

    const Names: Readonly<Record<string, string>> = {
        compr1176: "1176 Compressor", backCompr: "Compressor", la2aCompr: "LA-2A Compressor",
        reverbHybrid: "Hybrid Reverb", univerb: "Univerb", bossCE5: "Chorus", autoPan: "Auto Pan",
        beatSyncDelay2: "Beat Delay", overdrive: "Overdrive"
    }

    const swg = (name: string): RecipeEffect =>
        asDefined(SwgEffects.All.find(effect => effect.name === name), `No effect '${name}'`).effect

    const approximate = (effect: RecipeEffect) => Option.wrap({effect, exact: false})

    const revamp = (values: Readonly<Record<string, RecipeValue>>): RecipeEffect =>
        ({key: "Revamp", values: {"highPass/enabled": false, ...values}})

    const bell = (band: string, frequency: number, gain: number, q: number): Record<string, RecipeValue> => ({
        [`${band}/enabled`]: true, [`${band}/frequency`]: clamp(frequency, 20, 20000),
        [`${band}/gain`]: clamp(gain, -24, 24), [`${band}/q`]: clamp(q, 0.01, 10)
    })

    const pass = (band: string, frequency: number, q: number): Record<string, RecipeValue> => ({
        [`${band}/enabled`]: true, [`${band}/frequency`]: clamp(frequency, 20, 20000),
        [`${band}/order`]: 0, [`${band}/q`]: clamp(q, 0.01, 10)
    })

    const shelf = (band: string, frequency: number, gain: number): Record<string, RecipeValue> => ({
        [`${band}/enabled`]: true, [`${band}/frequency`]: clamp(frequency, 20, 20000), [`${band}/gain`]: clamp(gain, -24, 24)
    })

    const chain = (label: string, effects: ReadonlyArray<RecipeEffect>): RecipeEffect =>
        ({key: "AudioEffectComposite", values: {label}, cells: [{effects}]})

    // the factors and offsets below come from the measured SWG settings, see plans/darklabs-reskin.md
    const Converters: Readonly<Record<string, Converter>> = {
        compressor: {
            name: "DIGI Comp",
            measured: {knee: 5.8, release: 0.306, attack: 0.001, ratio: 3, threshold: -17.7},
            convert: read => {
                const threshold = clamp(read("threshold") + read("knee") * 0.452, -60, 0)
                const ratio = clamp(read("ratio") * 0.983, 1, 24)
                return approximate({
                    key: "Compressor", values: {
                        label: "DIGI Comp", threshold, ratio, knee: clamp(read("knee") * 0.905, 0, 24),
                        attack: clamp(read("attack") * 20, 0, 100), release: clamp(read("release") * 260, 5, 1500),
                        makeup: clamp(-threshold * (1 - 1 / ratio) * 0.604, -40, 40), automakeup: false
                    }
                })
            }
        },
        expGate: {
            name: "Noise Gate",
            measured: {release: 0.2, attack: 0.005, threshold: -48.5},
            convert: read => {
                const {key, values, cells} = swg("Noise Gate")
                const offset = read("threshold") + 48.5
                const scaled = (value: RecipeValue, factor: number, max: number) => clamp(Number(value) * factor, 0, max)
                return approximate({
                    key, values, cells: cells?.map(cell => ({
                        ...cell, effects: cell.effects.map(gate => ({
                            ...gate, values: {
                                ...gate.values,
                                threshold: clamp(Number(gate.values.threshold) + offset, -80, 0),
                                attack: scaled(gate.values.attack, read("attack") / 0.005, 1000),
                                release: Math.max(1, scaled(gate.values.release, read("release") / 0.2, 2000))
                            }
                        }))
                    }))
                })
            }
        },
        deEsser: {
            name: "DeEsser",
            measured: {threshold: -13.8, frequency: 6392},
            convert: read => {
                const {key, values, cells = []} = swg("DeEsser")
                const [detector, reducer] = cells
                const change = (effect: RecipeEffect, changed: Readonly<Record<string, RecipeValue>>): RecipeEffect =>
                    ({...effect, values: {...effect.values, ...changed}})
                return approximate({
                    key, values, cells: [
                        {
                            ...detector, effects: detector.effects.map(effect =>
                                change(effect, {"highPass/frequency": clamp(read("frequency") * 1.155, 20, 20000)}))
                        },
                        {
                            ...reducer, effects: reducer.effects.map(effect =>
                                change(effect, {threshold: clamp(read("threshold") - 25.5, -60, 0)}))
                        }
                    ]
                })
            }
        },
        threeBandEq: {
            name: "EQ3-M",
            convert: read => {
                const bands = (share: number) => ({
                    ...shelf("lowShelf", 100, read("lowGain") * share),
                    ...bell("midBell", read("midFreq"), read("midGain") * share, 0.62),
                    ...shelf("highShelf", 8000, read("highGain") * share)
                })
                // a band of ours ends at 24 dB, BandLab's at 30
                const isDeep = ["lowGain", "midGain", "highGain"].some(name => Math.abs(read(name)) > 24)
                return approximate(isDeep
                    ? chain("EQ3-M", [revamp(bands(0.5)), revamp(bands(0.5))])
                    : revamp({label: "EQ3-M", ...bands(1)}))
            }
        },
        ddelay: {
            name: "D-Delay",
            measured: {dry: 69, wet: 6, time: 0.081, level: 7, regen: 0, lpf: 1200, hpf: 593},
            convert: read => {
                const {key, values, cells = []} = swg("D-Delay")
                const [, echo] = cells
                const [delay, tone] = echo.effects
                return approximate({
                    key, values, cells: [
                        {effects: [{key: "StereoTool", values: {volume: clamp(gainToDb(read("dry") / 69) + 3.78, -72, 12)}}]},
                        {
                            effects: [
                                {
                                    ...delay, values: {
                                        ...delay.values,
                                        delayMillis: clamp(read("time") * 4640, 0, 1000),
                                        feedback: clamp(read("regen") / 100, 0, 1),
                                        wet: Math.min(0, gainToDb(read("wet") * read("level") / 42) - 17.4)
                                    }
                                },
                                {
                                    ...tone, values: {
                                        ...tone.values,
                                        "highPass/frequency": clamp(read("hpf") * 0.137, 20, 20000),
                                        "lowPass/frequency": clamp(read("lpf") * 5.66, 20, 20000)
                                    }
                                }
                            ]
                        }
                    ]
                })
            }
        },
        bossGE7: {
            name: "Graphic EQ",
            measured: {
                gainAt100Hz: -5.4, gainAt200Hz: -2.3, gainAt400Hz: -2.7, gainAt800Hz: -6,
                gainAt1600Hz: -3.6, gainAt3200Hz: 3.3, gainAt6400Hz: -1.4, level: -0.3
            },
            convert: read => {
                const band = (name: string, frequency: int) =>
                    bell(name, frequency, read(`gainAt${frequency}Hz`) * 0.858, 0.389)
                return approximate(chain("Graphic EQ", [
                    revamp({...band("lowBell", 100), ...band("midBell", 200), ...band("highBell", 400)}),
                    revamp({...band("lowBell", 800), ...band("midBell", 1600), ...band("highBell", 3200)}),
                    revamp(band("midBell", 6400)),
                    {key: "StereoTool", values: {volume: clamp(read("level") - 1.08, -72, 12)}}
                ]))
            }
        },
        simpleStudioReverb: {
            name: "Studio Reverb",
            measured: {color: 1.7, mix: 2.2, size: 2.6},
            convert: read => {
                const effect = swg("Studio Reverb")
                const mix = read("mix")
                return approximate({
                    ...effect, values: {
                        ...effect.values,
                        wet: Math.min(6, gainToDb(mix / 2.2)), dry: gainToDb(clamp(1 - mix / 20, 0, 1))
                    }
                })
            }
        },
        filter: {
            name: "Filter",
            convert: (read, {filterType}) => {
                const [frequency, gain, q] = [read("frequency"), read("gain"), read("q")]
                const exact = (values: Readonly<Record<string, RecipeValue>>) =>
                    Option.wrap({effect: revamp({label: "Filter", ...values}), exact: true})
                switch (filterType) {
                    case "peaking": return exact(bell("midBell", frequency, gain, q))
                    case "lowshelf": return exact(shelf("lowShelf", frequency, gain))
                    case "highshelf": return exact(shelf("highShelf", frequency, gain))
                    case "lowpass": return approximate(revamp({label: "Filter", ...pass("lowPass", frequency, q)}))
                    case "highpass": return approximate(revamp({label: "Filter", ...pass("highPass", frequency, q)}))
                    default: return Option.None
                }
            }
        },
        threeBandEq2: {
            name: "Cut EQ",
            convert: read => approximate(revamp({
                label: "Cut EQ", ...pass("highPass", read("hpfFreq"), Math.SQRT1_2), ...pass("lowPass", read("lpfFreq"), Math.SQRT1_2),
                ...bell("midBell", read("peakFreq"), read("peakGain"), read("peakQ"))
            }))
        }
    }

    export const nameOf = (slug: string): string => Converters[slug]?.name ?? Names[slug] ?? slug

    export const convert = ({slug, bypass, params}: BandLabProject.Effect): Option<BandLabEffect> => {
        const converter = Object.hasOwn(Converters, slug) ? Converters[slug] : undefined
        if (isAbsent(converter)) {return Option.None}
        const {name, measured} = converter
        const values = params ?? {}
        const missing: Array<string> = []
        const read: Read = key => {
            const value = values[key]
            if (typeof value === "number" && Number.isFinite(value)) {return value}
            missing.push(key)
            return 0
        }
        const isMeasured = isDefined(measured) && Object.entries(measured).every(([key, value]) => Math.abs(read(key) - value) < 0.006)
        const converted = isMeasured ? Option.wrap({effect: swg(name), exact: true}) : converter.convert(read, values)
        if (missing.length > 0) {
            console.warn(`BandLab effect '${slug}' lacks ${missing.join(", ")}`)
            return Option.None
        }
        return converted.map(({effect, exact}) => ({
            name, exact, effect: bypass === true ? {...effect, values: {...effect.values, enabled: false}} : effect
        }))
    }

    // the order of Autotune's scale parameter
    const Scales: ReadonlyArray<int> = [0xFFF, 0xAB5, 0x5AD, 0x295, 0x4A9, 0x4E9, 0x6AD, 0x6B5]
    const Roots: Readonly<Record<string, int>> = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}

    const rootOf = (tonic: string): Option<int> => {
        const match = tonic.match(/^(?:tonic_)?([A-G])(s|#|♯|b|♭)?/)
        if (isAbsent(match)) {return Option.None}
        const [, letter, accidental] = match
        const shift = isAbsent(accidental) ? 0 : accidental === "b" || accidental === "♭" ? 11 : 1
        return Option.wrap((Roots[letter] + shift) % 12)
    }

    export const convertAutoPitch = ({scale, tonic, targetNotes, responseTime, mix}: BandLabProject.AutoPitch): Option<RecipeEffect> => {
        const root = rootOf(tonic ?? "").unwrapOrElse(0)
        const named = ["scale_chromatic", "scale_major", "scale_minor"].indexOf(scale ?? "")
        const notes = targetNotes ?? []
        const mask = notes.reduce((bits, note) => bits | 1 << ((note - root) % 12 + 12) % 12, 0)
        const index = notes.length > 0 ? Scales.indexOf(mask) : named
        if (index < 0) {return Option.None}
        // Autotune glides from 500 ms down to 2 ms
        const retune = clamp(Math.log(0.5 / Math.max(responseTime ?? 0, 0.002)) / Math.log(250), 0, 1)
        return Option.wrap({
            key: "Autotune", values: {
                label: "AutoPitch", key: root, scale: index, retune, amount: clamp(mix ?? 1, 0, 1), smooth: 0, follow: false
            }
        })
    }

    export const parseKey = (key: string): Option<{ root: int, minor: boolean }> =>
        rootOf(key).map(root => ({root, minor: /min/i.test(key)}))
}
