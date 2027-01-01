// @generated from the schema.json of opendaw.revamp 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes, SchemaObjectField} from "@opendaw/lib-box"

export interface RevampDeviceBoxFields {
    /** High-pass band */
    readonly highPass: RevampDeviceBoxHighPass
    /** Low shelf band */
    readonly lowShelf: RevampDeviceBoxLowShelf
    /** Low bell band */
    readonly lowBell: RevampDeviceBoxLowBell
    /** Mid bell band */
    readonly midBell: RevampDeviceBoxMidBell
    /** High bell band */
    readonly highBell: RevampDeviceBoxHighBell
    /** High shelf band */
    readonly highShelf: RevampDeviceBoxHighShelf
    /** Low-pass band */
    readonly lowPass: RevampDeviceBoxLowPass
}

/** Shapes the frequency balance of the sound */
export interface RevampDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof RevampDeviceBoxFields>(name: K): Option<RevampDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxLowPassFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** order: 0 to 3, default 1 */
    readonly order: Int32Field<PointerTypes>
    /** q: 0.01 to 10, default 0.7071067811865476 */
    readonly q: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxLowPass extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxLowPassFields>(name: K): Option<RevampDeviceBoxLowPassFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxHighShelfFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** gain: -24 to 24 dB, default 6 */
    readonly gain: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxHighShelf extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxHighShelfFields>(name: K): Option<RevampDeviceBoxHighShelfFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxHighBellFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** gain: -24 to 24 dB, default 6 */
    readonly gain: Float32Field<PointerTypes>
    /** q: 0.01 to 10, default 0.7071067811865476 */
    readonly q: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxHighBell extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxHighBellFields>(name: K): Option<RevampDeviceBoxHighBellFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxMidBellFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** gain: -24 to 24 dB, default 6 */
    readonly gain: Float32Field<PointerTypes>
    /** q: 0.01 to 10, default 0.7071067811865476 */
    readonly q: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxMidBell extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxMidBellFields>(name: K): Option<RevampDeviceBoxMidBellFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxLowBellFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** gain: -24 to 24 dB, default 6 */
    readonly gain: Float32Field<PointerTypes>
    /** q: 0.01 to 10, default 0.7071067811865476 */
    readonly q: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxLowBell extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxLowBellFields>(name: K): Option<RevampDeviceBoxLowBellFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxLowShelfFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** gain: -24 to 24 dB, default 6 */
    readonly gain: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxLowShelf extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxLowShelfFields>(name: K): Option<RevampDeviceBoxLowShelfFields[K]>
    field(name: string): Option<Field>
}

export interface RevampDeviceBoxHighPassFields {
    /** enabled */
    readonly enabled: BooleanField<PointerTypes>
    /** frequency: 20 to 20000 Hz */
    readonly frequency: Float32Field<PointerTypes>
    /** order: 0 to 3, default 1 */
    readonly order: Int32Field<PointerTypes>
    /** q: 0.01 to 10, default 0.7071067811865476 */
    readonly q: Float32Field<PointerTypes>
}

export interface RevampDeviceBoxHighPass extends SchemaObjectField {
    field<K extends keyof RevampDeviceBoxHighPassFields>(name: K): Option<RevampDeviceBoxHighPassFields[K]>
    field(name: string): Option<Field>
}
