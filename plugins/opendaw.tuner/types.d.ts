// @generated from the schema.json of opendaw.tuner 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface TunerDeviceBoxFields {
    /** reference: 410 to 480 Hz, default 440 */
    readonly reference: Float32Field<PointerTypes>
    /** view: 0 to 1, default 0 */
    readonly view: Int32Field<PointerTypes>
    /** showFrequency: default false */
    readonly showFrequency: BooleanField<PointerTypes>
    /** autoFollow: default true */
    readonly autoFollow: BooleanField<PointerTypes>
    /** historyCenter: 12 to 120 st, default 69 */
    readonly historyCenter: Float32Field<PointerTypes>
    /** historySpan: 2 to 24 st, default 6 */
    readonly historySpan: Float32Field<PointerTypes>
    /** strobe: default false */
    readonly strobe: BooleanField<PointerTypes>
}

/** Tune monophonic instruments with target, strobe and pitch-history views */
export interface TunerDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof TunerDeviceBoxFields>(name: K): Option<TunerDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
