// @generated from the schema.json of opendaw.neon 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface NeonDeviceBoxFields {
    /** Line select (0-3): 1, 2, 1+1', 1+2' */
    readonly lineSelect: Int32Field<PointerTypes>
    /** Modulation (0-2): Off, Ring, Noise */
    readonly modulation: Int32Field<PointerTypes>
    /** Octave (-3 to 3) */
    readonly octave: Int32Field<PointerTypes>
    /** Detune of the primed line in cents (-4800 to 4800) */
    readonly detune: Float32Field<PointerTypes>
    /** Glide time (0.0 to 1.0) */
    readonly glideTime: Float32Field<PointerTypes>
    /** Master tune in cents (-1200 to 1200) */
    readonly tune: Float32Field<PointerTypes>
    /** Monophonic or polyphonic */
    readonly voicingMode: Int32Field<PointerTypes>
    /** vibrato */
    readonly vibrato: NeonDeviceBoxVibrato
    /** Two lines */
    readonly lines: ArrayField<NeonDeviceBoxUndefined>
    /** Six envelopes in fixed order: line1 pitch, line1 DCW, line1 DCA, line2 pitch, line2 DCW, line2 DCA */
    readonly envelopes: ArrayField<NeonDeviceBoxUndefined>
}

/** CZ-style phase distortion synthesizer */
export interface NeonDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof NeonDeviceBoxFields>(name: K): Option<NeonDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface NeonDeviceBoxUndefinedFields {
    /** rate1: 0 to 99, default 0 */
    readonly rate1: Float32Field<PointerTypes>
    /** rate2: 0 to 99, default 0 */
    readonly rate2: Float32Field<PointerTypes>
    /** rate3: 0 to 99, default 0 */
    readonly rate3: Float32Field<PointerTypes>
    /** rate4: 0 to 99, default 0 */
    readonly rate4: Float32Field<PointerTypes>
    /** rate5: 0 to 99, default 0 */
    readonly rate5: Float32Field<PointerTypes>
    /** rate6: 0 to 99, default 0 */
    readonly rate6: Float32Field<PointerTypes>
    /** rate7: 0 to 99, default 0 */
    readonly rate7: Float32Field<PointerTypes>
    /** rate8: 0 to 99, default 0 */
    readonly rate8: Float32Field<PointerTypes>
    /** level1: 0 to 99, default 0 */
    readonly level1: Float32Field<PointerTypes>
    /** level2: 0 to 99, default 0 */
    readonly level2: Float32Field<PointerTypes>
    /** level3: 0 to 99, default 0 */
    readonly level3: Float32Field<PointerTypes>
    /** level4: 0 to 99, default 0 */
    readonly level4: Float32Field<PointerTypes>
    /** level5: 0 to 99, default 0 */
    readonly level5: Float32Field<PointerTypes>
    /** level6: 0 to 99, default 0 */
    readonly level6: Float32Field<PointerTypes>
    /** level7: 0 to 99, default 0 */
    readonly level7: Float32Field<PointerTypes>
    /** level8: 0 to 99, default 0 */
    readonly level8: Float32Field<PointerTypes>
    /** sustain: 0 to 8, default 0 */
    readonly sustain: Int32Field<PointerTypes>
    /** end: 1 to 8, default 1 */
    readonly end: Int32Field<PointerTypes>
}

export interface NeonDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof NeonDeviceBoxUndefinedFields>(name: K): Option<NeonDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}

export interface NeonDeviceBoxUndefinedFields {
    /** wave1: 0 to 7, default 0 */
    readonly wave1: Int32Field<PointerTypes>
    /** wave2: 0 to 8, default 0 */
    readonly wave2: Int32Field<PointerTypes>
    /** dcw-key-follow: 0 to 9, default 0 */
    readonly dcwKeyFollow: Float32Field<PointerTypes>
    /** dca-key-follow: 0 to 9, default 0 */
    readonly dcaKeyFollow: Float32Field<PointerTypes>
}

export interface NeonDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof NeonDeviceBoxUndefinedFields>(name: K): Option<NeonDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}

export interface NeonDeviceBoxVibratoFields {
    /** wave: 0 to 3, default 0 */
    readonly wave: Int32Field<PointerTypes>
    /** delay: 0 to 99, default 0 */
    readonly delay: Float32Field<PointerTypes>
    /** rate: 0 to 99, default 0 */
    readonly rate: Float32Field<PointerTypes>
    /** depth: 0 to 99, default 0 */
    readonly depth: Float32Field<PointerTypes>
}

export interface NeonDeviceBoxVibrato extends SchemaObjectField {
    field<K extends keyof NeonDeviceBoxVibratoFields>(name: K): Option<NeonDeviceBoxVibratoFields[K]>
    field(name: string): Option<Field>
}
