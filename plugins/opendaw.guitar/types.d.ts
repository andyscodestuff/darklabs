// @generated from the schema.json of opendaw.guitar 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerField, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface GuitarDeviceBoxFields {
    /** 0 = strum the chord track with the pattern, 1 = play notes only (default 0) */
    readonly mode: Int32Field<PointerTypes>
    /** Pattern speed: 0 = eighths, 1 = sixteenths, 2 = thirty-seconds (default 1) */
    readonly rate: Int32Field<PointerTypes>
    /** How long a strum takes to cross the strings, higher is slower (0.0 to 1.0, default 0.3) */
    readonly speed: Float32Field<PointerTypes>
    /** Strum timing variation (0.0 to 1.0, default 0.2) */
    readonly speedVariation: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0, default 0.8) */
    readonly velocity: Float32Field<PointerTypes>
    /** Velocity variation per stroke, the same for all its strings (0.0 to 1.0, default 0.75) */
    readonly velocityVariation: Float32Field<PointerTypes>
    /** Neck position: 0 = Open, 1 = 3rd, 2 = 5th, 3 = 7th, 4 = 9th, 5 = 12th fret (default 0) */
    readonly position: Int32Field<PointerTypes>
    /** Tuning: 0 = Standard, 1 = Drop D, 2 = Open G, 3 = DADGAD, 4 = Bass, 5 = Custom, which plays {@link Guitar.notes} (default 0) */
    readonly tuning: Int32Field<PointerTypes>
    /** Body: 0 = Off, 1 = Dreadnought, 2 = Classical, 3 = Parlor, 4 = Jumbo, 5 = Archtop, 6 = Electric Neck, 7 = Electric Bridge, 8 = Acoustic Bass, 9 = Electric Bass (default 1) */
    readonly body: Int32Field<PointerTypes>
    /** String damping, higher rings shorter and darker (0.0 to 1.0, default 0.33) */
    readonly damping: Float32Field<PointerTypes>
    /** Damping variation per pluck (0.0 to 1.0, default 0.5) */
    readonly dampingVariation: Float32Field<PointerTypes>
    /** Pick brightness (0.0 to 1.0, default 0.5) */
    readonly pluck: Float32Field<PointerTypes>
    /** Pick brightness variation per pluck (0.0 to 1.0, default 0.5) */
    readonly pluckVariation: Float32Field<PointerTypes>
    /** Shortens the ringing strings up to two octaves higher, every pick still sounds like the full string (0.0 to 1.0, default 0.0) */
    readonly tension: Float32Field<PointerTypes>
    /** Stereo spread of the strings (0.0 to 1.0, default 0.6) */
    readonly spread: Float32Field<PointerTypes>
    /** Volume in dB (default -6) */
    readonly volume: Float32Field<PointerTypes>
    /** Where the pick hits the string, from the bridge to the middle (0.0 to 1.0, default 0.2) */
    readonly spot: Float32Field<PointerTypes>
    /** What plucks the strings: 0 = Finger, 1 = Thumb, 2 = Nail, 3 = Plectrum (default 3) */
    readonly pick: Int32Field<PointerTypes>
    /** Sets the six open notes of the Custom tuning, low string first: a MIDI note from 24 to 88 or -1 for a string that is off, out of range notes are clamped */
    setNotes(notes: ReadonlyArray<int>): void
    /** The groove the pattern plays through, null for none. Set a groove of the project or null. */
    readonly groove: PointerField<PointerTypes>
    /** Strum level across the strings: above 0 the treble strings are louder, below 0 the bass strings (-1.0 to 1.0, default 0.0) */
    readonly tilt: Float32Field<PointerTypes>
    /** The slot that plays (0 to 15, default 0), a change takes over at once */
    readonly slot: Int32Field<PointerTypes>
    /** The 16 pattern slots, a new Guitar fills them with built in patterns */
    readonly patterns: ArrayField<GuitarDeviceBoxUndefined>
    /** 0 strums the chord track, 1 to 16 the custom shape of that number (default 0). An empty shape strums the chord track */
    readonly chord: Int32Field<PointerTypes>
    /** The 16 custom shapes, each six frets from the low E: -1 mutes a string, 0 is open, up to 24 */
    readonly shapes: ArrayField<Int32Field<PointerTypes>>
    /** Sets a custom shape (0 to 15) from six frets, low E first: -1 mutes a string, 0 is open, up to 24, out of range frets are clamped */
    setShape(index: int, frets: ReadonlyArray<int>): void
    /** The six open notes of the Custom tuning, low string first: a MIDI note from 24 to 88 or -1 for a string that is off. All off plays Standard */
    readonly notes: ArrayField<Int32Field<PointerTypes>>
}

/** Strums the chord track with rhythm patterns or plays notes on six strings */
export interface GuitarDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof GuitarDeviceBoxFields>(name: K): Option<GuitarDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface GuitarDeviceBoxUndefinedFields {
    /** step-kinds */
    readonly stepKinds: ArrayField<Int32Field<PointerTypes>>
    /** step-strings */
    readonly stepStrings: ArrayField<Int32Field<PointerTypes>>
    /** step-velocities */
    readonly stepVelocities: ArrayField<Int32Field<PointerTypes>>
    /** step-speeds */
    readonly stepSpeeds: ArrayField<Int32Field<PointerTypes>>
    /** length: 1 to 64, default 16 */
    readonly length: Int32Field<PointerTypes>
    /** library: -1 to 255, default -1 */
    readonly library: Int32Field<PointerTypes>
    /** step-bends */
    readonly stepBends: ArrayField<Int32Field<PointerTypes>>
}

export interface GuitarDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof GuitarDeviceBoxUndefinedFields>(name: K): Option<GuitarDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}
