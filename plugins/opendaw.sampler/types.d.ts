// @generated from the schema.json of opendaw.sampler 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerField, PointerTypes, SchemaBox, SchemaObjectField, StringField} from "@opendaw/lib-box"

export interface SamplerDeviceBoxFields {
    /** All zones */
    readonly zones: Field<PointerTypes>
    /** All groups in order. A new Sampler has one */
    readonly groups: Field<PointerTypes>
    /** All modulations in order. A new Sampler has velocity to gain at full amount */
    readonly modulations: Field<PointerTypes>
    /** Notes that sound at once (1 to 64, default 16) */
    readonly voices: Int32Field<PointerTypes>
    /** Glide in seconds (0 to 5, default 0) */
    readonly glide: Float32Field<PointerTypes>
    /** One voice that keeps its envelopes over tied notes (default false) */
    readonly legato: BooleanField<PointerTypes>
    /** Octave shift (-3 to 3, default 0) */
    readonly octave: Int32Field<PointerTypes>
    /** Transpose in semitones (-12 to 12, default 0) */
    readonly transpose: Int32Field<PointerTypes>
    /** Fine tune in cents (-100 to 100, default 0) */
    readonly tune: Float32Field<PointerTypes>
    /** filter-type: one of 0, 1, 2, 3, default 0 */
    readonly filterType: Int32Field<PointerTypes>
    /** cutoff: 20 to 20000 Hz, default 20000 */
    readonly cutoff: Float32Field<PointerTypes>
    /** resonance: unipolar %, default 0 */
    readonly resonance: Float32Field<PointerTypes>
    /** Volume in dB (default -3) */
    readonly volume: Float32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
    /** Mono amount (0.0 to 1.0, default 0.0) */
    readonly mono: Float32Field<PointerTypes>
    /** The amp envelope */
    readonly ampEnvelope: SamplerDeviceBoxAmpEnvelope
    /** The mod envelope, a modulation source */
    readonly modEnvelope: SamplerDeviceBoxModEnvelope
    /** lfo-a */
    readonly lfoA: SamplerDeviceBoxLfoA
    /** lfo-b */
    readonly lfoB: SamplerDeviceBoxLfoB
}

/** Plays many samples by key and velocity, with round robins, groups and modulation */
export interface SamplerDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof SamplerDeviceBoxFields>(name: K): Option<SamplerDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerDeviceBoxLfoBFields {
    /** shape: one of 0, 1, 2, 3, default 0 */
    readonly shape: Int32Field<PointerTypes>
    /** rate: 0.01 to 30 Hz, default 0.5 */
    readonly rate: Float32Field<PointerTypes>
    /** delay: 0 to 5 s, default 0 */
    readonly delay: Float32Field<PointerTypes>
    /** fade: 0 to 5 s, default 0 */
    readonly fade: Float32Field<PointerTypes>
    /** sync: default false */
    readonly sync: BooleanField<PointerTypes>
    /** restart: default true */
    readonly restart: BooleanField<PointerTypes>
}

export interface SamplerDeviceBoxLfoB extends SchemaObjectField {
    field<K extends keyof SamplerDeviceBoxLfoBFields>(name: K): Option<SamplerDeviceBoxLfoBFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerDeviceBoxLfoAFields {
    /** shape: one of 0, 1, 2, 3, default 0 */
    readonly shape: Int32Field<PointerTypes>
    /** rate: 0.01 to 30 Hz, default 5 */
    readonly rate: Float32Field<PointerTypes>
    /** delay: 0 to 5 s, default 0 */
    readonly delay: Float32Field<PointerTypes>
    /** fade: 0 to 5 s, default 0 */
    readonly fade: Float32Field<PointerTypes>
    /** sync: default false */
    readonly sync: BooleanField<PointerTypes>
    /** restart: default true */
    readonly restart: BooleanField<PointerTypes>
}

export interface SamplerDeviceBoxLfoA extends SchemaObjectField {
    field<K extends keyof SamplerDeviceBoxLfoAFields>(name: K): Option<SamplerDeviceBoxLfoAFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerDeviceBoxModEnvelopeFields {
    /** delay: 0 to 5 s, default 0 */
    readonly delay: Float32Field<PointerTypes>
    /** attack: 0.001 to 8 s, default 0.001 */
    readonly attack: Float32Field<PointerTypes>
    /** hold: 0 to 5 s, default 0 */
    readonly hold: Float32Field<PointerTypes>
    /** decay: 0.001 to 8 s, default 0.5 */
    readonly decay: Float32Field<PointerTypes>
    /** sustain: unipolar %, default 0 */
    readonly sustain: Float32Field<PointerTypes>
    /** release: 0.001 to 8 s, default 0.25 */
    readonly release: Float32Field<PointerTypes>
}

export interface SamplerDeviceBoxModEnvelope extends SchemaObjectField {
    field<K extends keyof SamplerDeviceBoxModEnvelopeFields>(name: K): Option<SamplerDeviceBoxModEnvelopeFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerDeviceBoxAmpEnvelopeFields {
    /** delay: 0 to 5 s, default 0 */
    readonly delay: Float32Field<PointerTypes>
    /** attack: 0.001 to 8 s, default 0.001 */
    readonly attack: Float32Field<PointerTypes>
    /** hold: 0 to 5 s, default 0 */
    readonly hold: Float32Field<PointerTypes>
    /** decay: 0.001 to 8 s, default 0.5 */
    readonly decay: Float32Field<PointerTypes>
    /** sustain: unipolar %, default 1 */
    readonly sustain: Float32Field<PointerTypes>
    /** release: 0.001 to 8 s, default 0.25 */
    readonly release: Float32Field<PointerTypes>
}

export interface SamplerDeviceBoxAmpEnvelope extends SchemaObjectField {
    field<K extends keyof SamplerDeviceBoxAmpEnvelopeFields>(name: K): Option<SamplerDeviceBoxAmpEnvelopeFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerZoneBoxFields {
    /** device */
    readonly device: PointerField<PointerTypes>
    /** file */
    readonly file: PointerField<PointerTypes>
    /** group */
    readonly group: PointerField<PointerTypes>
    /** index: index */
    readonly index: Int32Field<PointerTypes>
    /** enabled: default true */
    readonly enabled: BooleanField<PointerTypes>
    /** key-low: 0 to 127, default 0 */
    readonly keyLow: Int32Field<PointerTypes>
    /** key-high: 0 to 127, default 127 */
    readonly keyHigh: Int32Field<PointerTypes>
    /** key-fade: 0 to 127 st, default 0 */
    readonly keyFade: Int32Field<PointerTypes>
    /** root-key: 0 to 127, default 60 */
    readonly rootKey: Int32Field<PointerTypes>
    /** velocity-low: 1 to 127, default 1 */
    readonly velocityLow: Int32Field<PointerTypes>
    /** velocity-high: 1 to 127, default 127 */
    readonly velocityHigh: Int32Field<PointerTypes>
    /** velocity-fade: 0 to 127, default 0 */
    readonly velocityFade: Int32Field<PointerTypes>
    /** transpose: -24 to 24 st, default 0 */
    readonly transpose: Int32Field<PointerTypes>
    /** tune: -100 to 100 ct, default 0 */
    readonly tune: Float32Field<PointerTypes>
    /** key-track: unipolar %, default 1 */
    readonly keyTrack: Float32Field<PointerTypes>
    /** gain: decibel dB, default 0 */
    readonly gain: Float32Field<PointerTypes>
    /** panning: bipolar */
    readonly panning: Float32Field<PointerTypes>
    /** sequence: 1 to 128, default 1 */
    readonly sequence: Int32Field<PointerTypes>
    /** reverse: default false */
    readonly reverse: BooleanField<PointerTypes>
    /** one-shot: default false */
    readonly oneShot: BooleanField<PointerTypes>
    /** sample-start: 0 to 2147483647 frames, default 0 */
    readonly sampleStart: Int32Field<PointerTypes>
    /** sample-end: 0 to 2147483647 frames, default 2147483647 */
    readonly sampleEnd: Int32Field<PointerTypes>
    /** loop-mode: one of 0, 1, 2, default 0 */
    readonly loopMode: Int32Field<PointerTypes>
    /** loop-start: 0 to 2147483647 frames, default 0 */
    readonly loopStart: Int32Field<PointerTypes>
    /** loop-end: 0 to 2147483647 frames, default 2147483647 */
    readonly loopEnd: Int32Field<PointerTypes>
    /** loop-fade: 0 to 1 s, default 0 */
    readonly loopFade: Float32Field<PointerTypes>
    /** loop-alternate: default false */
    readonly loopAlternate: BooleanField<PointerTypes>
}

export interface SamplerZoneBox extends SchemaBox {
    field<K extends keyof SamplerZoneBoxFields>(name: K): Option<SamplerZoneBoxFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerGroupBoxFields {
    /** device */
    readonly device: PointerField<PointerTypes>
    /** zones */
    readonly zones: Field<PointerTypes>
    /** index: index */
    readonly index: Int32Field<PointerTypes>
    /** label */
    readonly label: StringField<PointerTypes>
    /** round-robin: one of 0, 1, 2, default 0 */
    readonly roundRobin: Int32Field<PointerTypes>
    /** choke: 0 to 127, default 0 */
    readonly choke: Int32Field<PointerTypes>
    /** trigger: one of 0, 1, default 0 */
    readonly trigger: Int32Field<PointerTypes>
}

export interface SamplerGroupBox extends SchemaBox {
    field<K extends keyof SamplerGroupBoxFields>(name: K): Option<SamplerGroupBoxFields[K]>
    field(name: string): Option<Field>
}

export interface SamplerModulationBoxFields {
    /** device */
    readonly device: PointerField<PointerTypes>
    /** index: index */
    readonly index: Int32Field<PointerTypes>
    /** source: one of 0, 1, 2, 3, 4, 5, 6, default 0 */
    readonly source: Int32Field<PointerTypes>
    /** target: one of 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, default 0 */
    readonly target: Int32Field<PointerTypes>
    /** amount: bipolar %, default 0 */
    readonly amount: Float32Field<PointerTypes>
}

export interface SamplerModulationBox extends SchemaBox {
    field<K extends keyof SamplerModulationBoxFields>(name: K): Option<SamplerModulationBoxFields[K]>
    field(name: string): Option<Field>
}
