// @generated from the schema.json of opendaw.tidal 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, PointerTypes} from "@opendaw/lib-box"

export interface TidalDeviceBoxFields {
    /** Waveform slope (-1.0 to 1.0, default -0.25) */
    readonly slope: Float32Field<PointerTypes>
    /** Waveform symmetry (0.0 to 1.0, default 0.5) */
    readonly symmetry: Float32Field<PointerTypes>
    /** Rate step index (0-16), the length of one cycle: 1/1, 1/2, 1/3, 1/4, 3/16, 1/6, 1/8, 3/32, 1/12, 1/16, 3/64, 1/24, 1/32, 1/48, 1/64, 1/96, 1/128 (default 3 = 1/4) */
    readonly rate: Float32Field<PointerTypes>
    /** Depth (0.0 to 1.0, default 0.75) */
    readonly depth: Float32Field<PointerTypes>
    /** Phase offset in degrees (-180 to 180, default 0) */
    readonly offset: Float32Field<PointerTypes>
    /** Phase offset between channels in degrees (-180 to 180, default 0; 180 = auto-pan) */
    readonly channelOffset: Float32Field<PointerTypes>
}

/** Shape rhythm and space through volume and pan */
export interface TidalDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof TidalDeviceBoxFields>(name: K): Option<TidalDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
