// @generated from the schema.json of opendaw.korpus 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, Float32Field, InstrumentDeviceSchemaBox, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface KorpusDeviceBoxFields {
    /** exciter: 0 to 4, default 0 */
    readonly exciter: Int32Field<PointerTypes>
    /** intensity: unipolar %, default 0.5 */
    readonly intensity: Float32Field<PointerTypes>
    /** position: unipolar %, default 0.35 */
    readonly position: Float32Field<PointerTypes>
    /** vibrato: unipolar %, default 0 */
    readonly vibrato: Float32Field<PointerTypes>
    /** object-a: 0 to 5, default 0 */
    readonly objectA: Int32Field<PointerTypes>
    /** damping-a: unipolar %, default 0.5 */
    readonly dampingA: Float32Field<PointerTypes>
    /** tune-a: -24 to 24 st, default 0 */
    readonly tuneA: Int32Field<PointerTypes>
    /** width-a: unipolar %, default 0.6 */
    readonly widthA: Float32Field<PointerTypes>
    /** object-b: 0 to 6, default 6 */
    readonly objectB: Int32Field<PointerTypes>
    /** damping-b: unipolar %, default 0.5 */
    readonly dampingB: Float32Field<PointerTypes>
    /** width-b: unipolar %, default 0.8 */
    readonly widthB: Float32Field<PointerTypes>
    /** level-b: unipolar %, default 0.5 */
    readonly levelB: Float32Field<PointerTypes>
    /** routing: 0 to 1, default 0 */
    readonly routing: Int32Field<PointerTypes>
    /** couple: unipolar %, default 0 */
    readonly couple: Float32Field<PointerTypes>
    /** volume: decibel dB, default -9 */
    readonly volume: Float32Field<PointerTypes>
    /** air: unipolar %, default 0.5 */
    readonly air: Float32Field<PointerTypes>
    /** tune-b: -24 to 24 st, default 0 */
    readonly tuneB: Float32Field<PointerTypes>
    /** level-a: unipolar %, default 0.5 */
    readonly levelA: Float32Field<PointerTypes>
    /** stroke: unipolar %, default 0.5 */
    readonly stroke: Float32Field<PointerTypes>
}

/** Struck, plucked, blown and bowed physical models */
export interface KorpusDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof KorpusDeviceBoxFields>(name: K): Option<KorpusDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
