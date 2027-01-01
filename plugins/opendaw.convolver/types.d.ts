// @generated from the schema.json of opendaw.convolver 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface ConvolverDeviceBoxFields {
    /** Impulse response sample (null = none) */
    readonly file: PointerField<PointerTypes>
    /** Wet level in dB (default -3) */
    readonly wet: Float32Field<PointerTypes>
    /** Dry level in dB (default 0) */
    readonly dry: Float32Field<PointerTypes>
    /** Pre-delay in seconds (0.0 to 0.5, default 0.0) */
    readonly preDelay: Float32Field<PointerTypes>
    /** Normalize the impulse response (default true) */
    readonly normalize: BooleanField<PointerTypes>
    /** Play the impulse response reversed (default false) */
    readonly reverse: BooleanField<PointerTypes>
}

/** Convolution effect: convolves the signal with an impulse-response sample (spaces, springs, cabinets) */
export interface ConvolverDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof ConvolverDeviceBoxFields>(name: K): Option<ConvolverDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
