// @generated from the schema.json of opendaw.surgeon 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerField, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface SurgeonDeviceBoxFields {
    /** Centre pitch in Hz (20 to 2000) */
    readonly tune: Float32Field<PointerTypes>
    /** Volume in dB (up to 0) */
    readonly volume: Float32Field<PointerTypes>
    /** The pattern that plays (0 to 7), -1 is off. A change takes over at the next bar */
    readonly slot: Int32Field<PointerTypes>
    /** The selected pattern (0 to 7), the one the live values are. Change it with `select` */
    readonly pattern: Int32Field<PointerTypes>
    /** The editor's controls, the values of the selected pattern */
    readonly live: SurgeonDeviceBoxLive
    /** The eight patterns */
    readonly patterns: ArrayField<SurgeonDeviceBoxUndefined>
}

/** Plays metallic FM themes for raw techno by itself, from loops that mutate and patterns fired on the bar */
export interface SurgeonDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof SurgeonDeviceBoxFields>(name: K): Option<SurgeonDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface SurgeonDeviceBoxUndefinedFields {
    /** rate: 0 to 2, default 1 */
    readonly rate: Int32Field<PointerTypes>
    /** steps: 1 to 32, default 7 */
    readonly steps: Int32Field<PointerTypes>
    /** seed: 0 to 99999, default 1 */
    readonly seed: Int32Field<PointerTypes>
    /** mutate: unipolar %, default 0 */
    readonly mutate: Float32Field<PointerTypes>
    /** range: 0 to 36 st, default 13 */
    readonly range: Float32Field<PointerTypes>
    /** density: unipolar %, default 0.8 */
    readonly density: Float32Field<PointerTypes>
    /** tie: unipolar %, default 0.25 */
    readonly tie: Float32Field<PointerTypes>
    /** slide: unipolar %, default 0 */
    readonly slide: Float32Field<PointerTypes>
    /** accent: unipolar %, default 0.6 */
    readonly accent: Float32Field<PointerTypes>
    /** lane-a-steps: 1 to 32, default 5 */
    readonly laneASteps: Int32Field<PointerTypes>
    /** lane-a-seed: 0 to 99999, default 21 */
    readonly laneASeed: Int32Field<PointerTypes>
    /** lane-a-mutate: unipolar %, default 0 */
    readonly laneAMutate: Float32Field<PointerTypes>
    /** lane-b-steps: 1 to 32, default 9 */
    readonly laneBSteps: Int32Field<PointerTypes>
    /** lane-b-seed: 0 to 99999, default 22 */
    readonly laneBSeed: Int32Field<PointerTypes>
    /** lane-b-mutate: unipolar %, default 0 */
    readonly laneBMutate: Float32Field<PointerTypes>
    /** lane-c-steps: 1 to 32, default 4 */
    readonly laneCSteps: Int32Field<PointerTypes>
    /** lane-c-seed: 0 to 99999, default 23 */
    readonly laneCSeed: Int32Field<PointerTypes>
    /** lane-c-mutate: unipolar %, default 0 */
    readonly laneCMutate: Float32Field<PointerTypes>
    /** lane-d-steps: 1 to 32, default 11 */
    readonly laneDSteps: Int32Field<PointerTypes>
    /** lane-d-seed: 0 to 99999, default 24 */
    readonly laneDSeed: Int32Field<PointerTypes>
    /** lane-d-mutate: unipolar %, default 0 */
    readonly laneDMutate: Float32Field<PointerTypes>
    /** restart: 0 to 256, default 0 */
    readonly restart: Int32Field<PointerTypes>
    /** offset: -128 to 128, default 0 */
    readonly offset: Int32Field<PointerTypes>
    /** groove */
    readonly groove: PointerField<PointerTypes>
    /** first-ratio: 0.25 to 8, default 2.41 */
    readonly firstRatio: Float32Field<PointerTypes>
    /** feedback: unipolar %, default 0 */
    readonly feedback: Float32Field<PointerTypes>
    /** second-ratio: 0.25 to 16, default 5.19 */
    readonly secondRatio: Float32Field<PointerTypes>
    /** second-depth: 0 to 1.5, default 0.6 */
    readonly secondDepth: Float32Field<PointerTypes>
    /** wave: 0 to 3, default 2 */
    readonly wave: Int32Field<PointerTypes>
    /** depth: 0 to 4, default 0.6 */
    readonly depth: Float32Field<PointerTypes>
    /** strike: 0 to 8, default 1 */
    readonly strike: Float32Field<PointerTypes>
    /** strike-decay: 0.02 to 1 s, default 0.14 */
    readonly strikeDecay: Float32Field<PointerTypes>
    /** fold: unipolar %, default 0 */
    readonly fold: Float32Field<PointerTypes>
    /** fold-place: 0 to 1, default 0 */
    readonly foldPlace: Int32Field<PointerTypes>
    /** length: unipolar %, default 0 */
    readonly length: Float32Field<PointerTypes>
    /** held: unipolar %, default 0.08 */
    readonly held: Float32Field<PointerTypes>
    /** sine-gain: 0 to 1.5, default 0.6 */
    readonly sineGain: Float32Field<PointerTypes>
    /** sine-pitch: 0 to 1, default 0 */
    readonly sinePitch: Int32Field<PointerTypes>
    /** glide: 0 to 0.3 s, default 0.04 */
    readonly glide: Float32Field<PointerTypes>
    /** velocity: unipolar %, default 0.7 */
    readonly velocity: Float32Field<PointerTypes>
    /** first-ratio-a: bipolar %, default 0 */
    readonly firstRatioA: Float32Field<PointerTypes>
    /** first-ratio-b: bipolar %, default 0 */
    readonly firstRatioB: Float32Field<PointerTypes>
    /** first-ratio-c: bipolar %, default 0 */
    readonly firstRatioC: Float32Field<PointerTypes>
    /** first-ratio-d: bipolar %, default 0 */
    readonly firstRatioD: Float32Field<PointerTypes>
    /** feedback-a: bipolar %, default 0.8 */
    readonly feedbackA: Float32Field<PointerTypes>
    /** feedback-b: bipolar %, default 0 */
    readonly feedbackB: Float32Field<PointerTypes>
    /** feedback-c: bipolar %, default 0 */
    readonly feedbackC: Float32Field<PointerTypes>
    /** feedback-d: bipolar %, default 0 */
    readonly feedbackD: Float32Field<PointerTypes>
    /** second-ratio-a: bipolar %, default 0 */
    readonly secondRatioA: Float32Field<PointerTypes>
    /** second-ratio-b: bipolar %, default 0 */
    readonly secondRatioB: Float32Field<PointerTypes>
    /** second-ratio-c: bipolar %, default 0 */
    readonly secondRatioC: Float32Field<PointerTypes>
    /** second-ratio-d: bipolar %, default 0 */
    readonly secondRatioD: Float32Field<PointerTypes>
    /** second-depth-a: bipolar %, default 0 */
    readonly secondDepthA: Float32Field<PointerTypes>
    /** second-depth-b: bipolar %, default 0 */
    readonly secondDepthB: Float32Field<PointerTypes>
    /** second-depth-c: bipolar %, default 0 */
    readonly secondDepthC: Float32Field<PointerTypes>
    /** second-depth-d: bipolar %, default 0 */
    readonly secondDepthD: Float32Field<PointerTypes>
    /** wave-a: bipolar %, default 0 */
    readonly waveA: Float32Field<PointerTypes>
    /** wave-b: bipolar %, default 0 */
    readonly waveB: Float32Field<PointerTypes>
    /** wave-c: bipolar %, default 0 */
    readonly waveC: Float32Field<PointerTypes>
    /** wave-d: bipolar %, default 0 */
    readonly waveD: Float32Field<PointerTypes>
    /** depth-a: bipolar %, default 0 */
    readonly depthA: Float32Field<PointerTypes>
    /** depth-b: bipolar %, default 0 */
    readonly depthB: Float32Field<PointerTypes>
    /** depth-c: bipolar %, default 0 */
    readonly depthC: Float32Field<PointerTypes>
    /** depth-d: bipolar %, default 0 */
    readonly depthD: Float32Field<PointerTypes>
    /** strike-a: bipolar %, default 0 */
    readonly strikeA: Float32Field<PointerTypes>
    /** strike-b: bipolar %, default 0.75 */
    readonly strikeB: Float32Field<PointerTypes>
    /** strike-c: bipolar %, default 0 */
    readonly strikeC: Float32Field<PointerTypes>
    /** strike-d: bipolar %, default 0 */
    readonly strikeD: Float32Field<PointerTypes>
    /** strike-decay-a: bipolar %, default 0 */
    readonly strikeDecayA: Float32Field<PointerTypes>
    /** strike-decay-b: bipolar %, default 0 */
    readonly strikeDecayB: Float32Field<PointerTypes>
    /** strike-decay-c: bipolar %, default 0 */
    readonly strikeDecayC: Float32Field<PointerTypes>
    /** strike-decay-d: bipolar %, default 0 */
    readonly strikeDecayD: Float32Field<PointerTypes>
    /** fold-a: bipolar %, default 0 */
    readonly foldA: Float32Field<PointerTypes>
    /** fold-b: bipolar %, default 0 */
    readonly foldB: Float32Field<PointerTypes>
    /** fold-c: bipolar %, default 0.5 */
    readonly foldC: Float32Field<PointerTypes>
    /** fold-d: bipolar %, default 0 */
    readonly foldD: Float32Field<PointerTypes>
    /** fold-place-a: bipolar %, default 0 */
    readonly foldPlaceA: Float32Field<PointerTypes>
    /** fold-place-b: bipolar %, default 0 */
    readonly foldPlaceB: Float32Field<PointerTypes>
    /** fold-place-c: bipolar %, default 0 */
    readonly foldPlaceC: Float32Field<PointerTypes>
    /** fold-place-d: bipolar %, default 0 */
    readonly foldPlaceD: Float32Field<PointerTypes>
    /** length-a: bipolar %, default 0 */
    readonly lengthA: Float32Field<PointerTypes>
    /** length-b: bipolar %, default 0 */
    readonly lengthB: Float32Field<PointerTypes>
    /** length-c: bipolar %, default 0 */
    readonly lengthC: Float32Field<PointerTypes>
    /** length-d: bipolar %, default 1 */
    readonly lengthD: Float32Field<PointerTypes>
    /** held-a: bipolar %, default 0 */
    readonly heldA: Float32Field<PointerTypes>
    /** held-b: bipolar %, default 0 */
    readonly heldB: Float32Field<PointerTypes>
    /** held-c: bipolar %, default 0 */
    readonly heldC: Float32Field<PointerTypes>
    /** held-d: bipolar %, default 0 */
    readonly heldD: Float32Field<PointerTypes>
    /** sine-gain-a: bipolar %, default 0 */
    readonly sineGainA: Float32Field<PointerTypes>
    /** sine-gain-b: bipolar %, default 0 */
    readonly sineGainB: Float32Field<PointerTypes>
    /** sine-gain-c: bipolar %, default 0 */
    readonly sineGainC: Float32Field<PointerTypes>
    /** sine-gain-d: bipolar %, default 0 */
    readonly sineGainD: Float32Field<PointerTypes>
    /** sine-pitch-a: bipolar %, default 0 */
    readonly sinePitchA: Float32Field<PointerTypes>
    /** sine-pitch-b: bipolar %, default 0 */
    readonly sinePitchB: Float32Field<PointerTypes>
    /** sine-pitch-c: bipolar %, default 0 */
    readonly sinePitchC: Float32Field<PointerTypes>
    /** sine-pitch-d: bipolar %, default 0 */
    readonly sinePitchD: Float32Field<PointerTypes>
    /** glide-a: bipolar %, default 0 */
    readonly glideA: Float32Field<PointerTypes>
    /** glide-b: bipolar %, default 0 */
    readonly glideB: Float32Field<PointerTypes>
    /** glide-c: bipolar %, default 0 */
    readonly glideC: Float32Field<PointerTypes>
    /** glide-d: bipolar %, default 0 */
    readonly glideD: Float32Field<PointerTypes>
    /** velocity-a: bipolar %, default 0 */
    readonly velocityA: Float32Field<PointerTypes>
    /** velocity-b: bipolar %, default 0 */
    readonly velocityB: Float32Field<PointerTypes>
    /** velocity-c: bipolar %, default 0 */
    readonly velocityC: Float32Field<PointerTypes>
    /** velocity-d: bipolar %, default 0 */
    readonly velocityD: Float32Field<PointerTypes>
}

export interface SurgeonDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof SurgeonDeviceBoxUndefinedFields>(name: K): Option<SurgeonDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}

export interface SurgeonDeviceBoxLiveFields {
    /** rate: 0 to 2, default 1 */
    readonly rate: Int32Field<PointerTypes>
    /** steps: 1 to 32, default 7 */
    readonly steps: Int32Field<PointerTypes>
    /** seed: 0 to 99999, default 1 */
    readonly seed: Int32Field<PointerTypes>
    /** mutate: unipolar %, default 0 */
    readonly mutate: Float32Field<PointerTypes>
    /** range: 0 to 36 st, default 13 */
    readonly range: Float32Field<PointerTypes>
    /** density: unipolar %, default 0.8 */
    readonly density: Float32Field<PointerTypes>
    /** tie: unipolar %, default 0.25 */
    readonly tie: Float32Field<PointerTypes>
    /** slide: unipolar %, default 0 */
    readonly slide: Float32Field<PointerTypes>
    /** accent: unipolar %, default 0.6 */
    readonly accent: Float32Field<PointerTypes>
    /** lane-a-steps: 1 to 32, default 5 */
    readonly laneASteps: Int32Field<PointerTypes>
    /** lane-a-seed: 0 to 99999, default 21 */
    readonly laneASeed: Int32Field<PointerTypes>
    /** lane-a-mutate: unipolar %, default 0 */
    readonly laneAMutate: Float32Field<PointerTypes>
    /** lane-b-steps: 1 to 32, default 9 */
    readonly laneBSteps: Int32Field<PointerTypes>
    /** lane-b-seed: 0 to 99999, default 22 */
    readonly laneBSeed: Int32Field<PointerTypes>
    /** lane-b-mutate: unipolar %, default 0 */
    readonly laneBMutate: Float32Field<PointerTypes>
    /** lane-c-steps: 1 to 32, default 4 */
    readonly laneCSteps: Int32Field<PointerTypes>
    /** lane-c-seed: 0 to 99999, default 23 */
    readonly laneCSeed: Int32Field<PointerTypes>
    /** lane-c-mutate: unipolar %, default 0 */
    readonly laneCMutate: Float32Field<PointerTypes>
    /** lane-d-steps: 1 to 32, default 11 */
    readonly laneDSteps: Int32Field<PointerTypes>
    /** lane-d-seed: 0 to 99999, default 24 */
    readonly laneDSeed: Int32Field<PointerTypes>
    /** lane-d-mutate: unipolar %, default 0 */
    readonly laneDMutate: Float32Field<PointerTypes>
    /** restart: 0 to 256, default 0 */
    readonly restart: Int32Field<PointerTypes>
    /** offset: -128 to 128, default 0 */
    readonly offset: Int32Field<PointerTypes>
    /** first-ratio: 0.25 to 8, default 2.41 */
    readonly firstRatio: Float32Field<PointerTypes>
    /** feedback: unipolar %, default 0 */
    readonly feedback: Float32Field<PointerTypes>
    /** second-ratio: 0.25 to 16, default 5.19 */
    readonly secondRatio: Float32Field<PointerTypes>
    /** second-depth: 0 to 1.5, default 0.6 */
    readonly secondDepth: Float32Field<PointerTypes>
    /** wave: 0 to 3, default 2 */
    readonly wave: Int32Field<PointerTypes>
    /** depth: 0 to 4, default 0.6 */
    readonly depth: Float32Field<PointerTypes>
    /** strike: 0 to 8, default 1 */
    readonly strike: Float32Field<PointerTypes>
    /** strike-decay: 0.02 to 1 s, default 0.14 */
    readonly strikeDecay: Float32Field<PointerTypes>
    /** fold: unipolar %, default 0 */
    readonly fold: Float32Field<PointerTypes>
    /** fold-place: 0 to 1, default 0 */
    readonly foldPlace: Int32Field<PointerTypes>
    /** length: unipolar %, default 0 */
    readonly length: Float32Field<PointerTypes>
    /** held: unipolar %, default 0.08 */
    readonly held: Float32Field<PointerTypes>
    /** sine-gain: 0 to 1.5, default 0.6 */
    readonly sineGain: Float32Field<PointerTypes>
    /** sine-pitch: 0 to 1, default 0 */
    readonly sinePitch: Int32Field<PointerTypes>
    /** glide: 0 to 0.3 s, default 0.04 */
    readonly glide: Float32Field<PointerTypes>
    /** velocity: unipolar %, default 0.7 */
    readonly velocity: Float32Field<PointerTypes>
    /** first-ratio-a: bipolar %, default 0 */
    readonly firstRatioA: Float32Field<PointerTypes>
    /** first-ratio-b: bipolar %, default 0 */
    readonly firstRatioB: Float32Field<PointerTypes>
    /** first-ratio-c: bipolar %, default 0 */
    readonly firstRatioC: Float32Field<PointerTypes>
    /** first-ratio-d: bipolar %, default 0 */
    readonly firstRatioD: Float32Field<PointerTypes>
    /** feedback-a: bipolar %, default 0.8 */
    readonly feedbackA: Float32Field<PointerTypes>
    /** feedback-b: bipolar %, default 0 */
    readonly feedbackB: Float32Field<PointerTypes>
    /** feedback-c: bipolar %, default 0 */
    readonly feedbackC: Float32Field<PointerTypes>
    /** feedback-d: bipolar %, default 0 */
    readonly feedbackD: Float32Field<PointerTypes>
    /** second-ratio-a: bipolar %, default 0 */
    readonly secondRatioA: Float32Field<PointerTypes>
    /** second-ratio-b: bipolar %, default 0 */
    readonly secondRatioB: Float32Field<PointerTypes>
    /** second-ratio-c: bipolar %, default 0 */
    readonly secondRatioC: Float32Field<PointerTypes>
    /** second-ratio-d: bipolar %, default 0 */
    readonly secondRatioD: Float32Field<PointerTypes>
    /** second-depth-a: bipolar %, default 0 */
    readonly secondDepthA: Float32Field<PointerTypes>
    /** second-depth-b: bipolar %, default 0 */
    readonly secondDepthB: Float32Field<PointerTypes>
    /** second-depth-c: bipolar %, default 0 */
    readonly secondDepthC: Float32Field<PointerTypes>
    /** second-depth-d: bipolar %, default 0 */
    readonly secondDepthD: Float32Field<PointerTypes>
    /** wave-a: bipolar %, default 0 */
    readonly waveA: Float32Field<PointerTypes>
    /** wave-b: bipolar %, default 0 */
    readonly waveB: Float32Field<PointerTypes>
    /** wave-c: bipolar %, default 0 */
    readonly waveC: Float32Field<PointerTypes>
    /** wave-d: bipolar %, default 0 */
    readonly waveD: Float32Field<PointerTypes>
    /** depth-a: bipolar %, default 0 */
    readonly depthA: Float32Field<PointerTypes>
    /** depth-b: bipolar %, default 0 */
    readonly depthB: Float32Field<PointerTypes>
    /** depth-c: bipolar %, default 0 */
    readonly depthC: Float32Field<PointerTypes>
    /** depth-d: bipolar %, default 0 */
    readonly depthD: Float32Field<PointerTypes>
    /** strike-a: bipolar %, default 0 */
    readonly strikeA: Float32Field<PointerTypes>
    /** strike-b: bipolar %, default 0.75 */
    readonly strikeB: Float32Field<PointerTypes>
    /** strike-c: bipolar %, default 0 */
    readonly strikeC: Float32Field<PointerTypes>
    /** strike-d: bipolar %, default 0 */
    readonly strikeD: Float32Field<PointerTypes>
    /** strike-decay-a: bipolar %, default 0 */
    readonly strikeDecayA: Float32Field<PointerTypes>
    /** strike-decay-b: bipolar %, default 0 */
    readonly strikeDecayB: Float32Field<PointerTypes>
    /** strike-decay-c: bipolar %, default 0 */
    readonly strikeDecayC: Float32Field<PointerTypes>
    /** strike-decay-d: bipolar %, default 0 */
    readonly strikeDecayD: Float32Field<PointerTypes>
    /** fold-a: bipolar %, default 0 */
    readonly foldA: Float32Field<PointerTypes>
    /** fold-b: bipolar %, default 0 */
    readonly foldB: Float32Field<PointerTypes>
    /** fold-c: bipolar %, default 0.5 */
    readonly foldC: Float32Field<PointerTypes>
    /** fold-d: bipolar %, default 0 */
    readonly foldD: Float32Field<PointerTypes>
    /** fold-place-a: bipolar %, default 0 */
    readonly foldPlaceA: Float32Field<PointerTypes>
    /** fold-place-b: bipolar %, default 0 */
    readonly foldPlaceB: Float32Field<PointerTypes>
    /** fold-place-c: bipolar %, default 0 */
    readonly foldPlaceC: Float32Field<PointerTypes>
    /** fold-place-d: bipolar %, default 0 */
    readonly foldPlaceD: Float32Field<PointerTypes>
    /** length-a: bipolar %, default 0 */
    readonly lengthA: Float32Field<PointerTypes>
    /** length-b: bipolar %, default 0 */
    readonly lengthB: Float32Field<PointerTypes>
    /** length-c: bipolar %, default 0 */
    readonly lengthC: Float32Field<PointerTypes>
    /** length-d: bipolar %, default 1 */
    readonly lengthD: Float32Field<PointerTypes>
    /** held-a: bipolar %, default 0 */
    readonly heldA: Float32Field<PointerTypes>
    /** held-b: bipolar %, default 0 */
    readonly heldB: Float32Field<PointerTypes>
    /** held-c: bipolar %, default 0 */
    readonly heldC: Float32Field<PointerTypes>
    /** held-d: bipolar %, default 0 */
    readonly heldD: Float32Field<PointerTypes>
    /** sine-gain-a: bipolar %, default 0 */
    readonly sineGainA: Float32Field<PointerTypes>
    /** sine-gain-b: bipolar %, default 0 */
    readonly sineGainB: Float32Field<PointerTypes>
    /** sine-gain-c: bipolar %, default 0 */
    readonly sineGainC: Float32Field<PointerTypes>
    /** sine-gain-d: bipolar %, default 0 */
    readonly sineGainD: Float32Field<PointerTypes>
    /** sine-pitch-a: bipolar %, default 0 */
    readonly sinePitchA: Float32Field<PointerTypes>
    /** sine-pitch-b: bipolar %, default 0 */
    readonly sinePitchB: Float32Field<PointerTypes>
    /** sine-pitch-c: bipolar %, default 0 */
    readonly sinePitchC: Float32Field<PointerTypes>
    /** sine-pitch-d: bipolar %, default 0 */
    readonly sinePitchD: Float32Field<PointerTypes>
    /** glide-a: bipolar %, default 0 */
    readonly glideA: Float32Field<PointerTypes>
    /** glide-b: bipolar %, default 0 */
    readonly glideB: Float32Field<PointerTypes>
    /** glide-c: bipolar %, default 0 */
    readonly glideC: Float32Field<PointerTypes>
    /** glide-d: bipolar %, default 0 */
    readonly glideD: Float32Field<PointerTypes>
    /** velocity-a: bipolar %, default 0 */
    readonly velocityA: Float32Field<PointerTypes>
    /** velocity-b: bipolar %, default 0 */
    readonly velocityB: Float32Field<PointerTypes>
    /** velocity-c: bipolar %, default 0 */
    readonly velocityC: Float32Field<PointerTypes>
    /** velocity-d: bipolar %, default 0 */
    readonly velocityD: Float32Field<PointerTypes>
}

export interface SurgeonDeviceBoxLive extends SchemaObjectField {
    field<K extends keyof SurgeonDeviceBoxLiveFields>(name: K): Option<SurgeonDeviceBoxLiveFields[K]>
    field(name: string): Option<Field>
}
