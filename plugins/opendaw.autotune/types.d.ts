// @generated from the schema.json of opendaw.autotune 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface AutotuneDeviceBoxFields {
    /** Key (0-11): C, C#, D, D#, E, F, F#, G, G#, A, A#, B (default 0) */
    readonly key: Int32Field<PointerTypes>
    /** Scale (0-7): Chromatic, Major, Minor, Major Pentatonic, Minor Pentatonic, Blues, Dorian, Mixolydian (default 1) */
    readonly scale: Int32Field<PointerTypes>
    /** Correction amount (0.0 to 1.0, default 1.0) */
    readonly amount: Float32Field<PointerTypes>
    /** Retune speed (0.0 to 1.0, default 0.5) */
    readonly retune: Float32Field<PointerTypes>
    /** Pitch shift in semitones (-12 to 12, default 0) */
    readonly shift: Float32Field<PointerTypes>
    /** Smoothing (0.0 to 1.0, default 0.6) */
    readonly smooth: Float32Field<PointerTypes>
    /** Uses the key of the project's key track instead of scaleKey and scale (default false) */
    readonly follow: BooleanField<PointerTypes>
}

/** Shifts the signal towards the nearest note of a key and scale */
export interface AutotuneDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof AutotuneDeviceBoxFields>(name: K): Option<AutotuneDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
