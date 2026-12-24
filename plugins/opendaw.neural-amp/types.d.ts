// @generated from the schema.json of opendaw.neural-amp 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {BooleanField, EffectDeviceSchemaBox, Field, Float32Field, PointerField, PointerTypes} from "@opendaw/lib-box"

export interface NeuralAmpDeviceBoxFields {
    /** Input gain in dB (default 0) */
    readonly inputGain: Float32Field<PointerTypes>
    /** Output gain in dB (default 0) */
    readonly outputGain: Float32Field<PointerTypes>
    /** Sum to mono before the model (default true) */
    readonly mono: BooleanField<PointerTypes>
    /** Dry/wet mix (0.0 to 1.0, default 1.0) */
    readonly mix: Float32Field<PointerTypes>
    /** model */
    readonly model: PointerField<PointerTypes>
}

/** Access thousands of amps, pedals, and cabs captured with Neural Amp Modeler */
export interface NeuralAmpDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof NeuralAmpDeviceBoxFields>(name: K): Option<NeuralAmpDeviceBoxFields[K]>
    field(name: string): Option<Field>
}
