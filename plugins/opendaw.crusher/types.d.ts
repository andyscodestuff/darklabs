// @generated from the schema.json of opendaw.crusher 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface CrusherDeviceBoxFields {
    /** Sample rate reduction (0.0 to 1.0, default 0.0) */
    readonly crush: Float32Field<PointerTypes>
    /** Bit depth (1 to 16, default 16) */
    readonly bits: Int32Field<PointerTypes>
    /** Boost in dB (0 to 24, default 0) */
    readonly boost: Float32Field<PointerTypes>
    /** Dry/wet mix (0.0 to 1.0, default 1.0) */
    readonly mix: Float32Field<PointerTypes>
}

/** Degrades the audio signal by reducing its sample rate and bit depth */
export interface CrusherDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof CrusherDeviceBoxFields>(name: K): Option<CrusherDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
