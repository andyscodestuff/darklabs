// @generated from the schema.json of opendaw.delay 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface DelayDeviceBoxFields {
    /** Delay time index (0-20): Off, 1/128, 1/96, 1/64, 1/48, 1/32, 1/24, 3/64, 1/16, 1/12, 3/32, 1/8, 1/6, 3/16, 1/4, 5/16, 1/3, 3/8, 7/16, 1/2, 1/1 (default 13 = 3/16) */
    readonly delayMusical: Float32Field<PointerTypes>
    /** Feedback (0.0 to 1.0, default 0.5) */
    readonly feedback: Float32Field<PointerTypes>
    /** Cross-channel feedback (0.0 to 1.0, default 1.0) */
    readonly cross: Float32Field<PointerTypes>
    /** Feedback filter (-1.0 = lowpass, 0.0 = off, 1.0 = highpass, default 0.0) */
    readonly filter: Float32Field<PointerTypes>
    /** Wet level in dB (default -6) */
    readonly wet: Float32Field<PointerTypes>
    /** Dry level in dB (default 0) */
    readonly dry: Float32Field<PointerTypes>
    /** Pre-delay left, same index table as delay (default 8 = 1/16) */
    readonly preSyncTimeLeft: Float32Field<PointerTypes>
    /** Pre-delay left in ms (0 to 1000, default 0) */
    readonly preMillisTimeLeft: Float32Field<PointerTypes>
    /** Pre-delay right, same index table as delay (default 0 = Off) */
    readonly preSyncTimeRight: Float32Field<PointerTypes>
    /** Pre-delay right in ms (0 to 1000, default 0) */
    readonly preMillisTimeRight: Float32Field<PointerTypes>
    /** Additional delay time in ms (0 to 1000, default 0) */
    readonly delayMillis: Float32Field<PointerTypes>
    /** LFO speed in Hz (0.1 to 5, default 0.1) */
    readonly lfoSpeed: Float32Field<PointerTypes>
    /** LFO depth in ms (0 to 50, default 0) */
    readonly lfoDepth: Float32Field<PointerTypes>
    /** version: any */
    readonly version: Int32Field<PointerTypes>
}

/** Echoes the input signal with time-based repeats */
export interface DelayDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof DelayDeviceBoxFields>(name: K): Option<DelayDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
