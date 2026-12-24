// @generated from the schema.json of opendaw.vaporisateur 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, BooleanField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface VaporisateurDeviceBoxFields {
    /** Filter cutoff in Hz (20 to 20000, default 8000) */
    readonly cutoff: Float32Field<PointerTypes>
    /** Filter resonance (0.01 to 10, default 0.1) */
    readonly resonance: Float32Field<PointerTypes>
    /** Envelope attack in seconds (0.001 to 5.0, default 0.005) */
    readonly attack: Float32Field<PointerTypes>
    /** Envelope release in seconds (0.001 to 5.0, default 0.5) */
    readonly release: Float32Field<PointerTypes>
    /** Filter envelope amount (-1.0 to 1.0, default 0.0) */
    readonly filterEnvelope: Float32Field<PointerTypes>
    /** Envelope decay in seconds (0.001 to 5.0, default 0.1) */
    readonly decay: Float32Field<PointerTypes>
    /** Envelope sustain level (0.0 to 1.0, default 0.5) */
    readonly sustain: Float32Field<PointerTypes>
    /** Glide time (0.0 to 1.0, default 0.0) */
    readonly glideTime: Float32Field<PointerTypes>
    /** Monophonic or polyphonic */
    readonly voicingMode: Int32Field<PointerTypes>
    /** Unison voices (1, 3 or 5, default 1) */
    readonly unisonCount: Int32Field<PointerTypes>
    /** Unison detune in cents (1 to 1200, default 30) */
    readonly unisonDetune: Float32Field<PointerTypes>
    /** Unison stereo spread (0.0 to 1.0, default 1.0) */
    readonly unisonStereo: Float32Field<PointerTypes>
    /** Filter order (1 to 4 poles, default 1) */
    readonly filterOrder: Int32Field<PointerTypes>
    /** Filter keyboard tracking (-1.0 to 1.0, default 0.0) */
    readonly filterKeyboard: Float32Field<PointerTypes>
    /** lfo */
    readonly lfo: VaporisateurDeviceBoxLfo
    /** Two oscillators */
    readonly oscillators: ArrayField<VaporisateurDeviceBoxUndefined>
    /** noise */
    readonly noise: VaporisateurDeviceBoxNoise
    /** version: any */
    readonly version: Int32Field<PointerTypes>
}

/** Classic subtractive synthesizer */
export interface VaporisateurDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof VaporisateurDeviceBoxFields>(name: K): Option<VaporisateurDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface VaporisateurDeviceBoxNoiseFields {
    /** attack: 0.001 to 5 s, default 0.001 */
    readonly attack: Float32Field<PointerTypes>
    /** hold: 0.001 to 5 s, default 0.001 */
    readonly hold: Float32Field<PointerTypes>
    /** release: 0.001 to 5 s, default 0.001 */
    readonly release: Float32Field<PointerTypes>
    /** volume: decibel db, default 0.001 */
    readonly volume: Float32Field<PointerTypes>
}

export interface VaporisateurDeviceBoxNoise extends SchemaObjectField {
    field<K extends keyof VaporisateurDeviceBoxNoiseFields>(name: K): Option<VaporisateurDeviceBoxNoiseFields[K]>
    field(name: string): Option<Field>
}

export interface VaporisateurDeviceBoxUndefinedFields {
    /** waveform: one of 0, 1, 2, 3 */
    readonly waveform: Int32Field<PointerTypes>
    /** volume: decibel db, default "-Infinity" */
    readonly volume: Float32Field<PointerTypes>
    /** octave: -3 to 3 oct, default 0 */
    readonly octave: Int32Field<PointerTypes>
    /** tune: -1200 to 1200 ct */
    readonly tune: Float32Field<PointerTypes>
}

export interface VaporisateurDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof VaporisateurDeviceBoxUndefinedFields>(name: K): Option<VaporisateurDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}

export interface VaporisateurDeviceBoxLfoFields {
    /** waveform: one of 0, 1, 2, 3 */
    readonly waveform: Int32Field<PointerTypes>
    /** rate: 0.0001 to 30 Hz, default 0.0001 */
    readonly rate: Float32Field<PointerTypes>
    /** sync: default false */
    readonly sync: BooleanField<PointerTypes>
    /** target-tune: bipolar % */
    readonly targetTune: Float32Field<PointerTypes>
    /** target-cutoff: bipolar % */
    readonly targetCutoff: Float32Field<PointerTypes>
    /** target-volume: bipolar % */
    readonly targetVolume: Float32Field<PointerTypes>
}

export interface VaporisateurDeviceBoxLfo extends SchemaObjectField {
    field<K extends keyof VaporisateurDeviceBoxLfoFields>(name: K): Option<VaporisateurDeviceBoxLfoFields[K]>
    field(name: string): Option<Field>
}
