// @generated from the schema.json of opendaw.tubular 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface TubularDeviceBoxFields {
    /** Low-pass cutoff (0.0 to 1.0, 1.0 = bypassed) */
    readonly cutoff: Float32Field<PointerTypes>
    /** Low-pass resonance (0.0 to 1.0) */
    readonly resonance: Float32Field<PointerTypes>
    /** Volume (0.0 to 1.0) */
    readonly volume: Float32Field<PointerTypes>
    /** Monophonic or polyphonic */
    readonly voicingMode: Int32Field<PointerTypes>
    /** Master tune in cents (-100 to 100) */
    readonly tune: Float32Field<PointerTypes>
    /** Algorithm (0 to 31, the panel shows 1 to 32) */
    readonly algorithm: Int32Field<PointerTypes>
    /** Feedback (0 to 7) */
    readonly feedback: Int32Field<PointerTypes>
    /** Oscillator key sync: 0 = off, 1 = on */
    readonly oscKeySync: Int32Field<PointerTypes>
    /** The LFO */
    readonly lfo: TubularDeviceBoxLfo
    /** Pitch modulation sensitivity (0 to 7) */
    readonly pitchModSens: Int32Field<PointerTypes>
    /** Transpose (0 to 48, 24 = C3) */
    readonly transpose: Int32Field<PointerTypes>
    /** The pitch envelope */
    readonly pitchEnvelope: TubularDeviceBoxPitchEnvelope
    /** Six operators in panel order OP1..OP6 */
    readonly operators: ArrayField<TubularDeviceBoxUndefined>
    /** voice-load: index, default 0 */
    readonly voiceLoad: Int32Field<PointerTypes>
}

/** Six-operator FM synthesizer, DX7 compatible */
export interface TubularDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof TubularDeviceBoxFields>(name: K): Option<TubularDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface TubularDeviceBoxUndefinedFields {
    /** rate1: 0 to 99, default 99 */
    readonly rate1: Int32Field<PointerTypes>
    /** rate2: 0 to 99, default 99 */
    readonly rate2: Int32Field<PointerTypes>
    /** rate3: 0 to 99, default 99 */
    readonly rate3: Int32Field<PointerTypes>
    /** rate4: 0 to 99, default 99 */
    readonly rate4: Int32Field<PointerTypes>
    /** level1: 0 to 99, default 99 */
    readonly level1: Int32Field<PointerTypes>
    /** level2: 0 to 99, default 99 */
    readonly level2: Int32Field<PointerTypes>
    /** level3: 0 to 99, default 99 */
    readonly level3: Int32Field<PointerTypes>
    /** level4: 0 to 99, default 0 */
    readonly level4: Int32Field<PointerTypes>
    /** break-point: 0 to 99, default 0 */
    readonly breakPoint: Int32Field<PointerTypes>
    /** left-depth: 0 to 99, default 0 */
    readonly leftDepth: Int32Field<PointerTypes>
    /** right-depth: 0 to 99, default 0 */
    readonly rightDepth: Int32Field<PointerTypes>
    /** left-curve: 0 to 3, default 0 */
    readonly leftCurve: Int32Field<PointerTypes>
    /** right-curve: 0 to 3, default 0 */
    readonly rightCurve: Int32Field<PointerTypes>
    /** rate-scaling: 0 to 7, default 0 */
    readonly rateScaling: Int32Field<PointerTypes>
    /** amp-mod-sens: 0 to 3, default 0 */
    readonly ampModSens: Int32Field<PointerTypes>
    /** velocity-sens: 0 to 7, default 0 */
    readonly velocitySens: Int32Field<PointerTypes>
    /** output-level: 0 to 99, default 0 */
    readonly outputLevel: Int32Field<PointerTypes>
    /** mode: 0 to 1, default 0 */
    readonly mode: Int32Field<PointerTypes>
    /** coarse: 0 to 31, default 1 */
    readonly coarse: Int32Field<PointerTypes>
    /** fine: 0 to 99, default 0 */
    readonly fine: Int32Field<PointerTypes>
    /** detune: 0 to 14, default 7 */
    readonly detune: Int32Field<PointerTypes>
    /** enabled: 0 to 1, default 1 */
    readonly enabled: Int32Field<PointerTypes>
}

export interface TubularDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof TubularDeviceBoxUndefinedFields>(name: K): Option<TubularDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}

export interface TubularDeviceBoxPitchEnvelopeFields {
    /** rate1: 0 to 99, default 99 */
    readonly rate1: Int32Field<PointerTypes>
    /** rate2: 0 to 99, default 99 */
    readonly rate2: Int32Field<PointerTypes>
    /** rate3: 0 to 99, default 99 */
    readonly rate3: Int32Field<PointerTypes>
    /** rate4: 0 to 99, default 99 */
    readonly rate4: Int32Field<PointerTypes>
    /** level1: 0 to 99, default 50 */
    readonly level1: Int32Field<PointerTypes>
    /** level2: 0 to 99, default 50 */
    readonly level2: Int32Field<PointerTypes>
    /** level3: 0 to 99, default 50 */
    readonly level3: Int32Field<PointerTypes>
    /** level4: 0 to 99, default 50 */
    readonly level4: Int32Field<PointerTypes>
}

export interface TubularDeviceBoxPitchEnvelope extends SchemaObjectField {
    field<K extends keyof TubularDeviceBoxPitchEnvelopeFields>(name: K): Option<TubularDeviceBoxPitchEnvelopeFields[K]>
    field(name: string): Option<Field>
}

export interface TubularDeviceBoxLfoFields {
    /** speed: 0 to 99, default 35 */
    readonly speed: Int32Field<PointerTypes>
    /** delay: 0 to 99, default 0 */
    readonly delay: Int32Field<PointerTypes>
    /** pm-depth: 0 to 99, default 0 */
    readonly pmDepth: Int32Field<PointerTypes>
    /** am-depth: 0 to 99, default 0 */
    readonly amDepth: Int32Field<PointerTypes>
    /** sync: 0 to 1, default 1 */
    readonly sync: Int32Field<PointerTypes>
    /** wave: 0 to 5, default 0 */
    readonly wave: Int32Field<PointerTypes>
}

export interface TubularDeviceBoxLfo extends SchemaObjectField {
    field<K extends keyof TubularDeviceBoxLfoFields>(name: K): Option<TubularDeviceBoxLfoFields[K]>
    field(name: string): Option<Field>
}
