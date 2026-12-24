// @generated from the schema.json of opendaw.chord-keys 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface ChordKeysDeviceBoxFields {
    /** Root pitch class (0 to 11, 0 = C, default 0) */
    readonly root: Int32Field<PointerTypes>
    /** Scale (0 to 14, default 0): Major, Natural Minor, Harmonic Minor, Melodic Minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, Pentatonic Major, Pentatonic Minor, Blues, Whole Tone, Diminished, Augmented */
    readonly scale: Int32Field<PointerTypes>
    /** Uses the key of the project's key track at the note's position instead of root and scale (default true) */
    readonly follow: BooleanField<PointerTypes>
    /** Plays each chord in the inversion closest to the previous one (default false) */
    readonly voiceLeading: BooleanField<PointerTypes>
}

/** Plays the chords of a key from single keys */
export interface ChordKeysDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof ChordKeysDeviceBoxFields>(name: K): Option<ChordKeysDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
