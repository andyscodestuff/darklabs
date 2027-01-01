// @generated from the schema.json of opendaw.stereo-tool 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface StereoToolDeviceBoxFields {
    /** Volume in dB (-72 to 12, default 0) */
    readonly volume: Float32Field<PointerTypes>
    /** Pan (-1.0 to 1.0, default 0.0) */
    readonly panning: Float32Field<PointerTypes>
    /** Stereo width (-1.0 = mono, 0.0 = unchanged, 1.0 = wide, default 0.0) */
    readonly stereo: Float32Field<PointerTypes>
    /** Invert left channel phase (default false) */
    readonly invertL: BooleanField<PointerTypes>
    /** Invert right channel phase (default false) */
    readonly invertR: BooleanField<PointerTypes>
    /** Swap channels (default false) */
    readonly swap: BooleanField<PointerTypes>
    /** Panning law */
    readonly panningMixing: Int32Field<PointerTypes>
}

/** Computes a stereo transformation matrix with volume, panning, phase inversion and stereo width */
export interface StereoToolDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof StereoToolDeviceBoxFields>(name: K): Option<StereoToolDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
