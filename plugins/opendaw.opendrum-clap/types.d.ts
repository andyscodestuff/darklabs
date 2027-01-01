// @generated from the schema.json of opendaw.opendrum-clap 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumClapDeviceBoxFields {
    /** Hands (1 to 8) */
    readonly hands: Int32Field<PointerTypes>
    /** Gap in seconds (0 to 0.04) */
    readonly gap: Float32Field<PointerTypes>
    /** Last (0.3 to 1.5) */
    readonly last: Float32Field<PointerTypes>
    /** Spread (0.0 to 1.0) */
    readonly spread: Float32Field<PointerTypes>
    /** Attack in seconds (0 to 0.005) */
    readonly attack: Float32Field<PointerTypes>
    /** Decay in seconds (0.002 to 0.2) */
    readonly decay: Float32Field<PointerTypes>
    /** Snap (0.0 to 1.0) */
    readonly snap: Float32Field<PointerTypes>
    /** Drive in dB (0 to 36) */
    readonly drive: Float32Field<PointerTypes>
    /** Tone in Hz (300 to 8000) */
    readonly tone: Float32Field<PointerTypes>
    /** Reso (0.0 to 1.0) */
    readonly resonance: Float32Field<PointerTypes>
    /** Room level in dB (-48 to 0) */
    readonly room: Float32Field<PointerTypes>
    /** Room decay in seconds (0.02 to 2) */
    readonly roomDecay: Float32Field<PointerTypes>
    /** Tail (0.0 to 1.0) */
    readonly tail: Float32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** A synthesized hand clap, a burst of hands and the room after it */
export interface OpenDrumClapDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumClapDeviceBoxFields>(name: K): Option<OpenDrumClapDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
