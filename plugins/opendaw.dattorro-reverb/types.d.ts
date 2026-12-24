// @generated from the schema.json of opendaw.dattorro-reverb 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, PointerTypes} from "@opendaw/lib-box"

export interface DattorroReverbDeviceBoxFields {
    /** Pre-delay in ms (0 to 1000, default 0) */
    readonly preDelay: Float32Field<PointerTypes>
    /** Input bandwidth (0.0 to 1.0, default 0.9999) */
    readonly bandwidth: Float32Field<PointerTypes>
    /** Input diffusion 1 (0.0 to 1.0, default 0.75) */
    readonly inputDiffusion1: Float32Field<PointerTypes>
    /** Input diffusion 2 (0.0 to 1.0, default 0.625) */
    readonly inputDiffusion2: Float32Field<PointerTypes>
    /** Decay (0.0 to 1.0, default 0.75) */
    readonly decay: Float32Field<PointerTypes>
    /** Decay diffusion 1 (0.0 to 1.0, default 0.7) */
    readonly decayDiffusion1: Float32Field<PointerTypes>
    /** Decay diffusion 2 (0.0 to 1.0, default 0.5) */
    readonly decayDiffusion2: Float32Field<PointerTypes>
    /** High frequency damping (0.0 to 1.0, default 0.005) */
    readonly damping: Float32Field<PointerTypes>
    /** Modulation rate (0.0 to 1.0, default 0.5) */
    readonly excursionRate: Float32Field<PointerTypes>
    /** Modulation depth (0.0 to 1.0, default 0.7) */
    readonly excursionDepth: Float32Field<PointerTypes>
    /** Wet level in dB (default -6) */
    readonly wet: Float32Field<PointerTypes>
    /** Dry level in dB (default 0) */
    readonly dry: Float32Field<PointerTypes>
}

/** Dense algorithmic reverb based on Dattorro's design, capable of infinite decay */
export interface DattorroReverbDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof DattorroReverbDeviceBoxFields>(name: K): Option<DattorroReverbDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
