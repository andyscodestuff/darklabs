// @generated from the schema.json of opendaw.pitch 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface PitchDeviceBoxFields {
    /** Semitone shift (-36 to 36, default 0) */
    readonly semiTones: Int32Field<PointerTypes>
    /** Cent shift (-50 to 50, default 0) */
    readonly cents: Float32Field<PointerTypes>
    /** Octave shift (-7 to 7, default 0) */
    readonly octaves: Int32Field<PointerTypes>
}

/** Shifts the pitch of incoming notes */
export interface PitchDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof PitchDeviceBoxFields>(name: K): Option<PitchDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
