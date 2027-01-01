// @generated from the schema.json of opendaw.fold 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface FoldDeviceBoxFields {
    /** Drive in dB (0 to 30, default 0) */
    readonly drive: Float32Field<PointerTypes>
    /** Oversampling (0 = 2x, 1 = 4x, 2 = 8x, default 0) */
    readonly overSampling: Int32Field<PointerTypes>
    /** Output volume in dB (-18 to 0, default 0) */
    readonly volume: Float32Field<PointerTypes>
}

/** Folds the signal back into audio-range */
export interface FoldDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof FoldDeviceBoxFields>(name: K): Option<FoldDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
