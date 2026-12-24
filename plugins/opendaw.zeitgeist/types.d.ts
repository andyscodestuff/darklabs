// @generated from the schema.json of opendaw.zeitgeist 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface ZeitgeistDeviceBoxFields {
    /** The groove driving this effect, null when set to none */
    readonly groove: PointerField<PointerTypes>
}

/** Distorts space and time */
export interface ZeitgeistDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof ZeitgeistDeviceBoxFields>(name: K): Option<ZeitgeistDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
