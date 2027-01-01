// @generated from the schema.json of opendaw.nano 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface NanoDeviceBoxFields {
    /** Volume in dB (default -3) */
    readonly volume: Float32Field<PointerTypes>
    /** Octave shift (-3 to 3, default 0) */
    readonly octave: Int32Field<PointerTypes>
    /** Fine tune in cents (-1200 to 1200, default 0) */
    readonly tune: Float32Field<PointerTypes>
    /** The MIDI note that plays the sample at its native rate (0 to 127, default 60) */
    readonly rootKey: Int32Field<PointerTypes>
    /** The sample (null = none) */
    readonly file: PointerField<PointerTypes>
    /** Release in seconds (0.001 to 8, default 0.1) */
    readonly release: Float32Field<PointerTypes>
    /** Attack in seconds (0.001 to 5, default 0.003) */
    readonly attack: Float32Field<PointerTypes>
    /** Region start as a fraction of the sample (default 0). A start past the end plays backwards. */
    readonly sampleStart: Float32Field<PointerTypes>
    /** Region end as a fraction of the sample (default 1) */
    readonly sampleEnd: Float32Field<PointerTypes>
    /** Cycle the loop range while a note holds (default false) */
    readonly loop: BooleanField<PointerTypes>
    /** Loop crossfade in seconds (0.001 to 1, default 0.05) */
    readonly loopFade: Float32Field<PointerTypes>
    /** Loop start as a fraction of the sample, clamped inside the region (default 0) */
    readonly loopStart: Float32Field<PointerTypes>
    /** Loop end as a fraction of the sample, clamped inside the region (default 1) */
    readonly loopEnd: Float32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
    /** Several notes at once (default true). Mono fades the sounding note out in 5 ms on each new note. */
    readonly polyphone: BooleanField<PointerTypes>
    /** Ignore the note-off and play to the region end (default false). A loop still ends on the note-off. */
    readonly oneShot: BooleanField<PointerTypes>
    /** Every note plays at the root key, ignoring the played key (default false). */
    readonly fixedPitch: BooleanField<PointerTypes>
    /** The region end releases a one-shot, which plays on into the sample, and fades a held note out over 5 ms (default false). */
    readonly tail: BooleanField<PointerTypes>
}

/** Polyphonic sampler with root key, region, crossfade loop and envelope */
export interface NanoDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof NanoDeviceBoxFields>(name: K): Option<NanoDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
