// @generated from the schema.json of opendaw.reverb 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, PointerTypes} from "@opendaw/lib-box"

export interface ReverbDeviceBoxFields {
    /** Decay (0.0 to 1.0, default 0.5) */
    readonly decay: Float32Field<PointerTypes>
    /** Pre-delay in seconds (0.001 to 0.5, default 0.001) */
    readonly preDelay: Float32Field<PointerTypes>
    /** Damping (0.0 to 1.0, default 0.5) */
    readonly damp: Float32Field<PointerTypes>
    /** Filter (-1.0 = lowpass, 0.0 = off, 1.0 = highpass, default 0.0) */
    readonly filter: Float32Field<PointerTypes>
    /** Wet level in dB (default -3) */
    readonly wet: Float32Field<PointerTypes>
    /** Dry level in dB (default 0) */
    readonly dry: Float32Field<PointerTypes>
}

/** Simulates space and depth with reflections */
export interface ReverbDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof ReverbDeviceBoxFields>(name: K): Option<ReverbDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
