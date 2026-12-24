// @generated from the schema.json of opendaw.soundfont 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {Field, InstrumentDeviceSchemaBox, Int32Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface SoundfontDeviceBoxFields {
    /** The soundfont file (null = none) */
    readonly file: PointerField<PointerTypes>
    /** Preset index within the soundfont (0 to 65535) */
    readonly presetIndex: Int32Field<PointerTypes>
}

/** Plays the instruments of a SoundFont file, General MIDI sets included */
export interface SoundfontDeviceBox extends InstrumentDeviceSchemaBox {
    field<K extends keyof SoundfontDeviceBoxFields>(name: K): Option<SoundfontDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
