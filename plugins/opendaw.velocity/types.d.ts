// @generated from the schema.json of opendaw.velocity 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface VelocityDeviceBoxFields {
    /** Velocity all notes are pulled towards (0.0 to 1.0, default 0.5) */
    readonly magnetPosition: Float32Field<PointerTypes>
    /** Pull strength (0.0 to 1.0, default 0.0) */
    readonly magnetStrength: Float32Field<PointerTypes>
    /** Random seed (default 2048) */
    readonly randomSeed: Int32Field<PointerTypes>
    /** Random amount (0.0 to 1.0, default 0.0) */
    readonly randomAmount: Float32Field<PointerTypes>
    /** Constant offset (-1.0 to 1.0, default 0.0) */
    readonly offset: Float32Field<PointerTypes>
    /** Dry/wet mix (0.0 to 1.0, default 1.0) */
    readonly mix: Float32Field<PointerTypes>
}

/** Manipulates the velocity of incoming notes */
export interface VelocityDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof VelocityDeviceBoxFields>(name: K): Option<VelocityDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
