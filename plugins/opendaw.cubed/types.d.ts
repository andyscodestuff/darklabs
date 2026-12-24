// @generated from the schema.json of opendaw.cubed 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerField, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface CubedDeviceBoxFields {
    /** Tuning in cents (-1200 to 1200, default 0) */
    readonly tuning: Float32Field<PointerTypes>
    /** Cutoff (0.0 to 1.0, default 0.0) */
    readonly cutoff: Float32Field<PointerTypes>
    /** Resonance (0.0 to 1.0, default 1.0) */
    readonly resonance: Float32Field<PointerTypes>
    /** Envelope modulation (0.0 to 1.0, default 1.0) */
    readonly envMod: Float32Field<PointerTypes>
    /** Decay (0.0 to 1.0, default 0.5) */
    readonly decay: Float32Field<PointerTypes>
    /** Accent (0.0 to 1.0, default 1.0) */
    readonly accent: Float32Field<PointerTypes>
    /** Volume in dB (default -12) */
    readonly volume: Float32Field<PointerTypes>
    /** Waveform: 0 = saw, 1 = square */
    readonly waveform: Int32Field<PointerTypes>
    /** Active pattern (0 to 15) */
    readonly patternIndex: Int32Field<PointerTypes>
    /** 16 patterns */
    readonly patterns: ArrayField<CubedDeviceBoxUndefined>
    /** The groove its pattern plays through, null for none. Set a groove of the project or null. */
    readonly groove: PointerField<PointerTypes>
    /** version: any */
    readonly version: Int32Field<PointerTypes>
}

/** Acid bassline synthesizer */
export interface CubedDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof CubedDeviceBoxFields>(name: K): Option<CubedDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface CubedDeviceBoxUndefinedFields {
    /** length: 1 to 64, default 16 */
    readonly length: Int32Field<PointerTypes>
    /** steps */
    readonly steps: ArrayField<Int32Field<PointerTypes>>
}

export interface CubedDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof CubedDeviceBoxUndefinedFields>(name: K): Option<CubedDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}
