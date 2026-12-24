// @generated from the schema.json of opendaw.opendrum-snare 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumSnareDeviceBoxFields {
    /** Tune in Hz (80 to 600) */
    readonly tune: Float32Field<PointerTypes>
    /** Ratio (1 to 3) */
    readonly ratio: Float32Field<PointerTypes>
    /** Balance (0.0 to 1.0) */
    readonly balance: Float32Field<PointerTypes>
    /** Pitch in semitones (0 to 24) */
    readonly pitch: Float32Field<PointerTypes>
    /** Sweep in seconds (0.001 to 0.1) */
    readonly sweep: Float32Field<PointerTypes>
    /** Decay in seconds (0.02 to 2) */
    readonly decay: Float32Field<PointerTypes>
    /** Punch (-1.0 to 1.0) */
    readonly punch: Float32Field<PointerTypes>
    /** Shape (0.0 to 1.0) */
    readonly shape: Float32Field<PointerTypes>
    /** Level in dB (-48 to -3) */
    readonly level: Float32Field<PointerTypes>
    /** Noise decay in seconds (0.02 to 2) */
    readonly wireDecay: Float32Field<PointerTypes>
    /** Width (0.0 to 1.0) */
    readonly width: Float32Field<PointerTypes>
    /** Curve (-1.0 to 1.0) */
    readonly curve: Float32Field<PointerTypes>
    /** Click (0.0 to 1.0) */
    readonly click: Float32Field<PointerTypes>
    /** Tone in Hz (200 to 16000) */
    readonly tone: Float32Field<PointerTypes>
    /** Skin (0.0 to 1.0) */
    readonly skin: Float32Field<PointerTypes>
    /** Drive in dB (0 to 36) */
    readonly drive: Float32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** A synthesized snare drum, two tuned bodies and a band of noise for the wires */
export interface OpenDrumSnareDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumSnareDeviceBoxFields>(name: K): Option<OpenDrumSnareDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
