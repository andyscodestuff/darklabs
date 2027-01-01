// @generated from the schema.json of opendaw.gate 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface GateDeviceBoxFields {
    /** Threshold in dB (-80 to 0, default -6) */
    readonly threshold: Float32Field<PointerTypes>
    /** Hysteresis in dB (0 to 24, default 0) */
    readonly return: Float32Field<PointerTypes>
    /** Attack in ms (0 to 1000, default 1) */
    readonly attack: Float32Field<PointerTypes>
    /** Hold in ms (0 to 500, default 50) */
    readonly hold: Float32Field<PointerTypes>
    /** Release in ms (1 to 2000, default 100) */
    readonly release: Float32Field<PointerTypes>
    /** Closed gain in dB (-72 to 0, default -72) */
    readonly floor: Float32Field<PointerTypes>
    /** Invert (opens below threshold, default false) */
    readonly inverse: BooleanField<PointerTypes>
    /** External detection source (null = the effect listens to its own input) */
    readonly sideChain: PointerField<PointerTypes>
}

/** Attenuates signals below a threshold to reduce noise */
export interface GateDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof GateDeviceBoxFields>(name: K): Option<GateDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
