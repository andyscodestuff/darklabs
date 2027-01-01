// @generated from the schema.json of opendaw.arpeggio 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, BooleanField, EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface ArpeggioDeviceBoxFields {
    /** Walk through the held notes (default 0): 0 Up, 1 Down, 2 UpDown, 3 DownUp, 4 Up & Down, 5 Down & Up, 6 Converge, 7 Diverge, 8 Con & Diverge, 9 Pinky Up, 10 Pinky UpDown, 11 Thumb Up, 12 Thumb UpDown, 13 Random, 14 Random Other, 15 Shuffle, 16 Random Once, 17 Walk */
    readonly modeIndex: Int32Field<PointerTypes>
    /** Octave range (1 to 5, default 1) */
    readonly numOctaves: Int32Field<PointerTypes>
    /** Step rate index (0-16): 1/1, 1/2, 1/3, 1/4, 3/16, 1/6, 1/8, 3/32, 1/12, 1/16, 3/64, 1/24, 1/32, 1/48, 1/64, 1/96, 1/128 (default 9 = 1/16) */
    readonly rateIndex: Int32Field<PointerTypes>
    /** Note length relative to the step (0.0 to 2.0, default 1.0) */
    readonly gate: Float32Field<PointerTypes>
    /** Repeats per step (1 to 16, default 1) */
    readonly repeat: Int32Field<PointerTypes>
    /** Velocity change per repeat (-1.0 to 1.0, default 0.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Note order: 0 = as played, 1 = by pitch (default 0) */
    readonly order: Int32Field<PointerTypes>
    /** Keep playing the last notes after they are released (default false) */
    readonly hold: BooleanField<PointerTypes>
    /** Restart the pattern: 0 = never, 1 = on the first note, 2 = every bar, 3 = every beat (default 0) */
    readonly retrigger: Int32Field<PointerTypes>
    /** Steps the walk starts later (0 to 15, default 0) */
    readonly offset: Int32Field<PointerTypes>
    /** Seed of the random walks and the step chance (0 to 999999, default 0) */
    readonly seed: Int32Field<PointerTypes>
    /** While playing, a chord on the project's chord track replaces the held notes (default false) */
    readonly followChords: BooleanField<PointerTypes>
    /** step-kinds */
    readonly stepKinds: ArrayField<Int32Field<PointerTypes>>
    /** step-velocities */
    readonly stepVelocities: ArrayField<Int32Field<PointerTypes>>
    /** step-gates */
    readonly stepGates: ArrayField<Int32Field<PointerTypes>>
    /** step-transposes */
    readonly stepTransposes: ArrayField<Int32Field<PointerTypes>>
    /** step-octaves */
    readonly stepOctaves: ArrayField<Int32Field<PointerTypes>>
    /** step-chances */
    readonly stepChances: ArrayField<Int32Field<PointerTypes>>
    /** step-ratchets */
    readonly stepRatchets: ArrayField<Int32Field<PointerTypes>>
    /** Number of steps the sequencer plays (1 to 64, default 16) */
    readonly patternLength: Int32Field<PointerTypes>
    /** version: any */
    readonly version: Int32Field<PointerTypes>
}

/** Generates rhythmic note sequences from chords */
export interface ArpeggioDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof ArpeggioDeviceBoxFields>(name: K): Option<ArpeggioDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
