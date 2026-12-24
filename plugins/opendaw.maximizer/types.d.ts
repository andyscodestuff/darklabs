// @generated from the schema.json of opendaw.maximizer 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, PointerTypes} from "@opendaw/lib-box"

export interface MaximizerDeviceBoxFields {
    /** Look ahead (default true) */
    readonly lookahead: BooleanField<PointerTypes>
    /** Threshold in dB (-24 to 0, default 0) */
    readonly threshold: Float32Field<PointerTypes>
}

/** Brickwall limiter with automatic makeup gain */
export interface MaximizerDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof MaximizerDeviceBoxFields>(name: K): Option<MaximizerDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
