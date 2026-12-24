// @generated from the schema.json of opendaw.opendrum-perc 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumPercDeviceBoxFields {
    /** Tune in Hz (20 to 8000) */
    readonly tune: Float32Field<PointerTypes>
    /** Ratio (0.25 to 16) */
    readonly ratio: Float32Field<PointerTypes>
    /** Bite in seconds (0.001 to 2) */
    readonly bite: Float32Field<PointerTypes>
    /** Pitch in semitones (-48 to 48) */
    readonly pitch: Float32Field<PointerTypes>
    /** Sweep in seconds (0.0005 to 2) */
    readonly sweep: Float32Field<PointerTypes>
    /** Decay in seconds (0.005 to 4) */
    readonly decay: Float32Field<PointerTypes>
    /** Curve (-1.0 to 1.0) */
    readonly curve: Float32Field<PointerTypes>
    /** Noise (0.0 to 1.0) */
    readonly noise: Float32Field<PointerTypes>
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

/** Zaps, lasers, blips and metallic hits from a sine pair whose FM depth and pitch fall */
export interface OpenDrumPercDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumPercDeviceBoxFields>(name: K): Option<OpenDrumPercDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
