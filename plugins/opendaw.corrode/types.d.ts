// @generated from the schema.json of opendaw.corrode 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerTypes} from "@opendaw/lib-box"

export interface CorrodeDeviceBoxFields {
    /** 0 = Noise, 1 = Wide Noise (independent noise per channel), 2 = Sine (default 0) */
    readonly mode: Int32Field<PointerTypes>
    /** Sine frequency or noise band centre in Hz (50 to 18000, default 948.7, the centre of the range) */
    readonly frequency: Float32Field<PointerTypes>
    /** Noise bandwidth in octaves (0.08 to 10, default 1), no effect in Sine mode */
    readonly width: Float32Field<PointerTypes>
    /** Modulation depth (0 to 100, default 50) */
    readonly amount: Float32Field<PointerTypes>
}

/** Erodes the signal by modulating a short delay with filtered noise or a sine */
export interface CorrodeDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof CorrodeDeviceBoxFields>(name: K): Option<CorrodeDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
