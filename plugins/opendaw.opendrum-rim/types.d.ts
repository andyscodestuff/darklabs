// @generated from the schema.json of opendaw.opendrum-rim 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumRimDeviceBoxFields {
    /** Tune in Hz (100 to 4000) */
    readonly tune: Float32Field<PointerTypes>
    /** Ratio (1 to 5) */
    readonly ratio: Float32Field<PointerTypes>
    /** Balance (0.0 to 1.0) */
    readonly balance: Float32Field<PointerTypes>
    /** High level (0.0 to 1.0) */
    readonly high: Float32Field<PointerTypes>
    /** High ratio (1 to 12) */
    readonly highRatio: Float32Field<PointerTypes>
    /** Ring in seconds (0.005 to 1) */
    readonly ring: Float32Field<PointerTypes>
    /** High ring in seconds (0.005 to 1) */
    readonly ringHigh: Float32Field<PointerTypes>
    /** Decay in seconds (0.002 to 0.5) */
    readonly decay: Float32Field<PointerTypes>
    /** Punch (-1.0 to 1.0) */
    readonly punch: Float32Field<PointerTypes>
    /** Drive in dB (0 to 36) */
    readonly drive: Float32Field<PointerTypes>
    /** Hard (0.0 to 1.0) */
    readonly hard: Float32Field<PointerTypes>
    /** Click (0.0 to 1.0) */
    readonly click: Float32Field<PointerTypes>
    /** Swell (0 to 8) */
    readonly swell: Float32Field<PointerTypes>
    /** Cut in Hz (20 to 4000) */
    readonly cut: Float32Field<PointerTypes>
    /** Restart (0-1): Off, On */
    readonly restart: Int32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** Rimshots, claves and woodblocks from short ringing tones, a click and drive */
export interface OpenDrumRimDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumRimDeviceBoxFields>(name: K): Option<OpenDrumRimDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
