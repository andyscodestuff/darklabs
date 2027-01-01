// @generated from the schema.json of opendaw.opendrum-kick 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface OpenDrumKickDeviceBoxFields {
    /** Tune in Hz (30 to 120) */
    readonly tune: Float32Field<PointerTypes>
    /** Pitch in semitones (0 to 48) */
    readonly pitch: Float32Field<PointerTypes>
    /** Sweep in seconds (0.001 to 0.2) */
    readonly sweep: Float32Field<PointerTypes>
    /** Drift in semitones (0 to 12) */
    readonly drift: Float32Field<PointerTypes>
    /** Decay in seconds (0.02 to 6) */
    readonly decay: Float32Field<PointerTypes>
    /** Punch (-1.0 to 1.0) */
    readonly punch: Float32Field<PointerTypes>
    /** Shape (0.0 to 1.0) */
    readonly shape: Float32Field<PointerTypes>
    /** Skin (0.0 to 1.0) */
    readonly skin: Float32Field<PointerTypes>
    /** Click (0.0 to 1.0) */
    readonly click: Float32Field<PointerTypes>
    /** Tone in Hz (200 to 16000) */
    readonly tone: Float32Field<PointerTypes>
    /** Noise (0.0 to 1.0) */
    readonly noise: Float32Field<PointerTypes>
    /** Drive in dB (0 to 36) */
    readonly drive: Float32Field<PointerTypes>
    /** Rumble level (0.0 to 1.0) */
    readonly rumble: Float32Field<PointerTypes>
    /** Rumble length (0-4): 1/16, 1/8, 1/4, 1/2, 1/1 */
    readonly length: Int32Field<PointerTypes>
    /** Rumble duck (0.0 to 1.0) */
    readonly duck: Float32Field<PointerTypes>
    /** Rumble brightness (0.0 to 1.0) */
    readonly bright: Float32Field<PointerTypes>
    /** Volume in dB (-36 to 6) */
    readonly volume: Float32Field<PointerTypes>
    /** Velocity (0.0 to 1.0) */
    readonly velocity: Float32Field<PointerTypes>
    /** Mode (0-2): Mono, Poly, Gate */
    readonly play: Int32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
}

/** A synthesized kick drum, from deep booming to short and punchy, with a rumble tail it ducks */
export interface OpenDrumKickDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof OpenDrumKickDeviceBoxFields>(name: K): Option<OpenDrumKickDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
