// @generated from the schema.json of opendaw.vocoder 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerField, PointerTypes, StringField} from "@opendaw/lib-box"

export interface VocoderDeviceBoxFields {
    /** Lowest carrier band in Hz (20 to 20000, default 100) */
    readonly carrierMinFreq: Float32Field<PointerTypes>
    /** Highest carrier band in Hz (20 to 20000, default 12000) */
    readonly carrierMaxFreq: Float32Field<PointerTypes>
    /** Lowest modulator band in Hz (20 to 20000, default 100) */
    readonly modulatorMinFreq: Float32Field<PointerTypes>
    /** Highest modulator band in Hz (20 to 20000, default 12000) */
    readonly modulatorMaxFreq: Float32Field<PointerTypes>
    /** Filter Q at the highest band (1 to 60, default 2) */
    readonly qEnd: Float32Field<PointerTypes>
    /** Filter Q at the lowest band (1 to 60, default 20) */
    readonly qStart: Float32Field<PointerTypes>
    /** Envelope release in ms (1 to 1000, default 30) */
    readonly envRelease: Float32Field<PointerTypes>
    /** Dry/wet mix (0.0 to 1.0, default 1.0) */
    readonly mix: Float32Field<PointerTypes>
    /** Number of bands (8, 12 or 16, default 16) */
    readonly bandCount: Int32Field<PointerTypes>
    /** Modulator source when no sidechain is set (default "noise-pink") (one of "noise-pink", "noise-white", "input") */
    readonly modulatorSource: StringField<PointerTypes>
    /** Envelope attack in ms (0.1 to 100, default 5) */
    readonly envAttack: Float32Field<PointerTypes>
    /** Output gain in dB (-20 to 20, default 0) */
    readonly gain: Float32Field<PointerTypes>
    /** External detection source (null = the effect listens to its own input) */
    readonly sideChain: PointerField<PointerTypes>
}

/** Classic analysis/synthesis vocoder with independent carrier and modulator ranges */
export interface VocoderDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof VocoderDeviceBoxFields>(name: K): Option<VocoderDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
