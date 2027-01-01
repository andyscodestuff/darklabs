// @generated from the schema.json of opendaw.opendrum-cymbal 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumCymbalDeviceBoxFields {
    /** Tune (0.25 to 4) */
    readonly tune: Float32Field<PointerTypes>
    /** Tone (0.0 to 1.0) */
    readonly tone: Float32Field<PointerTypes>
    /** Attack in seconds (0 to 2) */
    readonly attack: Float32Field<PointerTypes>
    /** Decay in seconds (0.05 to 8) */
    readonly decay: Float32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** Cymbals from six square oscillators in three bands that fade on their own */
export interface OpenDrumCymbalDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumCymbalDeviceBoxFields>(name: K): Option<OpenDrumCymbalDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
