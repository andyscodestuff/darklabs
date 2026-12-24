// @generated from the schema.json of opendaw.opendrum-shaker 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumShakerDeviceBoxFields {
    /** Color in Hz (200 to 16000) */
    readonly color: Float32Field<PointerTypes>
    /** Attack in seconds (0 to 0.2) */
    readonly attack: Float32Field<PointerTypes>
    /** Decay in seconds (0.002 to 2) */
    readonly decay: Float32Field<PointerTypes>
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

/** Maracas, shakers and cabasas from filtered noise that swells in and fades */
export interface OpenDrumShakerDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumShakerDeviceBoxFields>(name: K): Option<OpenDrumShakerDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
