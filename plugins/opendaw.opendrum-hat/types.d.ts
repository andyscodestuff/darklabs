// @generated from the schema.json of opendaw.opendrum-hat 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumHatDeviceBoxFields {
    /** Tune (0.25 to 4) */
    readonly tune: Float32Field<PointerTypes>
    /** Color in Hz (200 to 16000) */
    readonly color: Float32Field<PointerTypes>
    /** Hold in seconds (0 to 0.5) */
    readonly hold: Float32Field<PointerTypes>
    /** Decay in seconds (0.005 to 4) */
    readonly decay: Float32Field<PointerTypes>
    /** Spread (-1.0 to 1.0) */
    readonly spread: Float32Field<PointerTypes>
    /** Ring (0.0 to 1.0) */
    readonly ring: Float32Field<PointerTypes>
    /** Reso (0.0 to 1.0) */
    readonly reso: Float32Field<PointerTypes>
    /** Curve (-1.0 to 1.0) */
    readonly curve: Float32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** Closed and open hi-hats from six square oscillators, a new hit chokes the ringing one */
export interface OpenDrumHatDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumHatDeviceBoxFields>(name: K): Option<OpenDrumHatDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
