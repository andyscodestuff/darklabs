// @generated from the schema.json of opendaw.opendrum-tom 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumTomDeviceBoxFields {
    /** Tune in Hz (40 to 800) */
    readonly tune: Float32Field<PointerTypes>
    /** Pitch in semitones (0 to 24) */
    readonly pitch: Float32Field<PointerTypes>
    /** Sweep in seconds (0.001 to 0.2) */
    readonly sweep: Float32Field<PointerTypes>
    /** Drift in semitones (0 to 12) */
    readonly drift: Float32Field<PointerTypes>
    /** Decay in seconds (0.02 to 3) */
    readonly decay: Float32Field<PointerTypes>
    /** Punch (-1.0 to 1.0) */
    readonly punch: Float32Field<PointerTypes>
    /** Shape (0.0 to 1.0) */
    readonly shape: Float32Field<PointerTypes>
    /** Sub (0.0 to 1.0) */
    readonly sub: Float32Field<PointerTypes>
    /** Ratio (0.5 to 1) */
    readonly ratio: Float32Field<PointerTypes>
    /** Top (0.0 to 1.0) */
    readonly top: Float32Field<PointerTypes>
    /** Length in seconds (0.02 to 1) */
    readonly length: Float32Field<PointerTypes>
    /** Drive in dB (0 to 36) */
    readonly drive: Float32Field<PointerTypes>
    /** Noise level in dB (-48 to 0) */
    readonly noise: Float32Field<PointerTypes>
    /** Noise decay in seconds (0.02 to 3) */
    readonly noiseDecay: Float32Field<PointerTypes>
    /** Color (0.0 to 1.0) */
    readonly color: Float32Field<PointerTypes>
    /** Air (0.0 to 1.0) */
    readonly air: Float32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** Synthesized toms, congas and bongos: a tuned body with layers above and below and a band of noise */
export interface OpenDrumTomDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumTomDeviceBoxFields>(name: K): Option<OpenDrumTomDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
