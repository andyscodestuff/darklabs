// @generated from the schema.json of opendaw.waveshaper 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, PointerTypes, StringField} from "@opendaw/lib-box"

export interface WaveshaperDeviceBoxFields {
    /** Transfer function (default "hardclip") (one of "hardclip", "cubicSoft", "tanh", "sigmoid", "arctan", "asymmetric") */
    readonly equation: StringField<PointerTypes>
    /** Input gain in dB (0 to 40, default 0) */
    readonly inputGain: Float32Field<PointerTypes>
    /** Output gain in dB (-24 to 24, default 0) */
    readonly outputGain: Float32Field<PointerTypes>
    /** Dry/wet mix (0.0 to 1.0, default 1.0) */
    readonly mix: Float32Field<PointerTypes>
}

/** Applies nonlinear waveshaping distortion */
export interface WaveshaperDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof WaveshaperDeviceBoxFields>(name: K): Option<WaveshaperDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
