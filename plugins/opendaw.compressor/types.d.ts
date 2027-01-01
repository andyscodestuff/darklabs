// @generated from the schema.json of opendaw.compressor 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface CompressorDeviceBoxFields {
    /** Look ahead detection (default false) */
    readonly lookahead: BooleanField<PointerTypes>
    /** Automatic makeup gain (default true) */
    readonly automakeup: BooleanField<PointerTypes>
    /** Program dependent attack (default false) */
    readonly autoattack: BooleanField<PointerTypes>
    /** Program dependent release (default false) */
    readonly autorelease: BooleanField<PointerTypes>
    /** Input gain in dB (-30 to 30, default 0) */
    readonly inputgain: Float32Field<PointerTypes>
    /** Threshold in dB (-60 to 0, default -10) */
    readonly threshold: Float32Field<PointerTypes>
    /** Ratio (1 to 24, default 2) */
    readonly ratio: Float32Field<PointerTypes>
    /** Knee in dB (0 to 24, default 0) */
    readonly knee: Float32Field<PointerTypes>
    /** Attack in ms (0 to 100, default 0) */
    readonly attack: Float32Field<PointerTypes>
    /** Release in ms (5 to 1500, default 25) */
    readonly release: Float32Field<PointerTypes>
    /** Makeup gain in dB (-40 to 40, default 0) */
    readonly makeup: Float32Field<PointerTypes>
    /** Dry/wet mix (0.0 to 1.0, default 1.0) */
    readonly mix: Float32Field<PointerTypes>
    /** External detection source (null = the effect listens to its own input) */
    readonly sideChain: PointerField<PointerTypes>
}

/** Reduces the dynamic range by attenuating signals above a threshold */
export interface CompressorDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof CompressorDeviceBoxFields>(name: K): Option<CompressorDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
