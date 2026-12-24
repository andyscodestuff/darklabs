import {IconSymbol} from "@opendaw/studio-enums"
import type {RecipeEffect} from "@/ui/devices/panel/ChainRecipes"

export type SwgEffect = {
    name: string
    brief: string
    description: string
    tags: ReadonlyArray<string>
    icon: IconSymbol
    effect: RecipeEffect
}

export namespace SwgEffects {
    // in the order of SWG MAIN, measured against exports of the BandLab chain, see plans/darklabs-reskin.md
    export const All: ReadonlyArray<SwgEffect> = [
        {
            name: "DIGI Comp", brief: "Fast vocal compressor",
            description: "Fast 3:1 compressor with makeup gain. Keeps a vocal upfront.",
            tags: ["dynamics", "compressor", "vocal"], icon: IconSymbol.Compressor,
            effect: {
                key: "Compressor", values: {
                    label: "DIGI Comp", threshold: -15.08, ratio: 2.95, knee: 5.25, attack: 0.02, release: 79.5, makeup: 6.02, automakeup: false
                }
            }
        },
        {
            name: "Noise Gate", brief: "Soft gate for background noise",
            description: "Mutes the silence between phrases and fades quiet noise down instead of cutting it off.",
            tags: ["dynamics", "gate", "vocal"], icon: IconSymbol.Gate,
            effect: {
                key: "AudioEffectComposite", values: {label: "Noise Gate"},
                cells: [{
                    effects: [
                        {key: "Gate", values: {threshold: -48.5, attack: 17.5, hold: 33, release: 200}},
                        {key: "Gate", values: {threshold: -42, attack: 2.7, hold: 19, release: 31, floor: -4.24}},
                        {key: "Gate", values: {threshold: -36.1, attack: 2.7, hold: 19, release: 31, floor: -4.55}}
                    ]
                }]
            }
        },
        {
            name: "DeEsser", brief: "Tames harsh S sounds",
            description: "Turns the vocal down for a moment whenever it gets harsh.",
            tags: ["dynamics", "compressor", "vocal"], icon: IconSymbol.Compressor,
            effect: {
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
            }
        },
        {
            name: "EQ3-M", brief: "Simple three band equalizer",
            description: "Low, mid and high band with a bright top. A starting point to dial in.",
            tags: ["eq"], icon: IconSymbol.EQ,
            effect: {
                key: "Revamp", values: {
                    label: "EQ3-M", "highPass/enabled": false,
                    "lowShelf/enabled": true, "lowShelf/frequency": 100, "lowShelf/gain": 0,
                    "midBell/enabled": true, "midBell/frequency": 1800, "midBell/gain": 1,
                    "highShelf/enabled": true, "highShelf/frequency": 8000, "highShelf/gain": 5
                }
            }
        },
        {
            name: "D-Delay", brief: "Single quiet echo",
            description: "Lifts the dry signal and adds one quiet, soft echo.",
            tags: ["delay", "vocal"], icon: IconSymbol.Time,
            effect: {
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
            }
        },
        {
            name: "Graphic EQ", brief: "Vocal tone curve",
            description: "Clears out the low mids and keeps the top end open.",
            tags: ["eq", "vocal"], icon: IconSymbol.EQ,
            effect: {
                key: "Revamp", values: {
                    label: "Graphic EQ", "highPass/enabled": false,
                    "lowShelf/enabled": true, "lowShelf/frequency": 560, "lowShelf/gain": -0.614,
                    "lowBell/enabled": true, "lowBell/frequency": 116.2, "lowBell/gain": -5.932, "lowBell/q": 0.314,
                    "midBell/enabled": true, "midBell/frequency": 755.7, "midBell/gain": -10.216, "midBell/q": 0.35,
                    "highBell/enabled": true, "highBell/frequency": 16000, "highBell/gain": -1.584, "highBell/q": 0.263,
                    "highShelf/enabled": true, "highShelf/frequency": 13927, "highShelf/gain": -0.679
                }
            }
        },
        {
            name: "Studio Reverb", brief: "Short vocal room",
            description: "A short stereo room.",
            tags: ["reverb", "vocal"], icon: IconSymbol.Cube,
            effect: {
                key: "Convolver", impulse: {name: "SWG Room", url: "/impulses/swg-room.wav"},
                values: {label: "Studio Reverb", normalize: false, wet: 0, dry: -1.01}
            }
        }
    ]
}
