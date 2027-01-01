// @generated from the schema.json of opendaw.scale-matrix 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, BooleanField, EffectDeviceSchemaBox, Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface ScaleMatrixDeviceBoxFields {
    /** Root pitch class (0 to 11, 0 = C, default 0) */
    readonly root: Int32Field<PointerTypes>
    /** Scale (0 to 15, default 0): Major, Natural Minor, Harmonic Minor, Melodic Minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, Pentatonic Major, Pentatonic Minor, Blues, Whole Tone, Diminished, Augmented, 15 Custom */
    readonly scale: Int32Field<PointerTypes>
    /** Uses the key of the project's key track at the note's position instead of root and scale (default false) */
    readonly follow: BooleanField<PointerTypes>
    /** The custom grid, used when scale is 15: per note above the root its offset in semitones (-6 to 11), 12 mutes it */
    readonly custom: ArrayField<Int32Field<PointerTypes>>
}

/** Moves every note onto the nearest key of a scale */
export interface ScaleMatrixDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof ScaleMatrixDeviceBoxFields>(name: K): Option<ScaleMatrixDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
