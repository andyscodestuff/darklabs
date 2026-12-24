// @generated from the schema.json of opendaw.note-filter 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface NoteFilterDeviceBoxFields {
    /** Lowest passing key, included (0 to 127, default 0) */
    readonly min: Int32Field<PointerTypes>
    /** Highest passing key, included (0 to 127, default 127) */
    readonly max: Int32Field<PointerTypes>
    /** false adds {@link transpose}, true plays every passing note as {@link targetKey} (default false) */
    readonly set: BooleanField<PointerTypes>
    /** Semitones added when {@link set} is false, a result outside 0 to 127 is ignored (-127 to 127, default 0) */
    readonly transpose: Int32Field<PointerTypes>
    /** Key every passing note plays as when {@link set} is true (0 to 127, default 60) */
    readonly key: Int32Field<PointerTypes>
}

/** Passes a key range and transposes or sets the keys */
export interface NoteFilterDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof NoteFilterDeviceBoxFields>(name: K): Option<NoteFilterDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
