// @generated from the schema.json of opendaw.euclid 1.0.0, do not edit.
import type {Option} from "@opendaw/lib-std"
import type {ArrayField, BooleanField, EffectDeviceSchemaBox, Field, Float32Field, Int32Field, PointerField, PointerTypes, SchemaBox, SchemaObjectField} from "@opendaw/lib-box"

export interface EuclidDeviceBoxFields {
    /** The playing pattern (-1 = off, 0 to 7, default 0), a change takes over at the next bar */
    readonly pattern: Int32Field<PointerTypes>
    /** Every lane restarts after this many steps of 1/16 at the global rate (0 = never, up to 128, default 0) */
    readonly length: Int32Field<PointerTypes>
    /** Global rate (0 to 4): ÷4, ÷2, ×1, ×2, ×4 (default 2) */
    readonly rate: Int32Field<PointerTypes>
    /** seed: 0 to 2147483647, default 1 */
    readonly seed: Int32Field<PointerTypes>
    /** lanes */
    readonly lanes: Field<PointerTypes>
    /** patterns */
    readonly patterns: ArrayField<EuclidDeviceBoxUndefined>
}

/** Plays notes on Euclidean rhythms, one lane per note, made for the Playfield */
export interface EuclidDeviceBox extends EffectDeviceSchemaBox {
    field<K extends keyof EuclidDeviceBoxFields>(name: K): Option<EuclidDeviceBoxFields[K]>
    field(name: string): Option<Field>
}

export interface EuclidDeviceBoxUndefinedFields {
    /** groove */
    readonly groove: PointerField<PointerTypes>
}

export interface EuclidDeviceBoxUndefined extends SchemaObjectField {
    field<K extends keyof EuclidDeviceBoxUndefinedFields>(name: K): Option<EuclidDeviceBoxUndefinedFields[K]>
    field(name: string): Option<Field>
}

export interface EuclidLaneBoxFields {
    /** device */
    readonly device: PointerField<PointerTypes>
    /** index: index */
    readonly index: Int32Field<PointerTypes>
    /** note: 0 to 127, default 60 */
    readonly note: Int32Field<PointerTypes>
    /** velocity: unipolar %, default 0.5 */
    readonly velocity: Float32Field<PointerTypes>
    /** chance: unipolar %, default 1 */
    readonly chance: Float32Field<PointerTypes>
    /** gate: 0 to 1, default 0 */
    readonly gate: Int32Field<PointerTypes>
    /** steps-a: 1 to 32, default 16 */
    readonly stepsA: Int32Field<PointerTypes>
    /** pulses-a: 0 to 32, default 4 */
    readonly pulsesA: Int32Field<PointerTypes>
    /** rotate-a: 0 to 31, default 0 */
    readonly rotateA: Int32Field<PointerTypes>
    /** rate-a: 0 to 11, default 6 */
    readonly rateA: Int32Field<PointerTypes>
    /** accents-a: 0 to 32, default 0 */
    readonly accentsA: Int32Field<PointerTypes>
    /** accent-rotate-a: 0 to 31, default 0 */
    readonly accentRotateA: Int32Field<PointerTypes>
    /** bursts-a: 0 to 32, default 0 */
    readonly burstsA: Int32Field<PointerTypes>
    /** burst-rotate-a: 0 to 31, default 0 */
    readonly burstRotateA: Int32Field<PointerTypes>
    /** repeats-a: 2 to 8, default 3 */
    readonly repeatsA: Int32Field<PointerTypes>
    /** fade-a: bipolar %, default 0 */
    readonly fadeA: Float32Field<PointerTypes>
    /** steps-b: 1 to 32, default 16 */
    readonly stepsB: Int32Field<PointerTypes>
    /** pulses-b: 0 to 32, default 4 */
    readonly pulsesB: Int32Field<PointerTypes>
    /** rotate-b: 0 to 31, default 0 */
    readonly rotateB: Int32Field<PointerTypes>
    /** rate-b: 0 to 11, default 6 */
    readonly rateB: Int32Field<PointerTypes>
    /** accents-b: 0 to 32, default 0 */
    readonly accentsB: Int32Field<PointerTypes>
    /** accent-rotate-b: 0 to 31, default 0 */
    readonly accentRotateB: Int32Field<PointerTypes>
    /** bursts-b: 0 to 32, default 0 */
    readonly burstsB: Int32Field<PointerTypes>
    /** burst-rotate-b: 0 to 31, default 0 */
    readonly burstRotateB: Int32Field<PointerTypes>
    /** repeats-b: 2 to 8, default 3 */
    readonly repeatsB: Int32Field<PointerTypes>
    /** fade-b: bipolar %, default 0 */
    readonly fadeB: Float32Field<PointerTypes>
    /** steps-c: 1 to 32, default 16 */
    readonly stepsC: Int32Field<PointerTypes>
    /** pulses-c: 0 to 32, default 4 */
    readonly pulsesC: Int32Field<PointerTypes>
    /** rotate-c: 0 to 31, default 0 */
    readonly rotateC: Int32Field<PointerTypes>
    /** rate-c: 0 to 11, default 6 */
    readonly rateC: Int32Field<PointerTypes>
    /** accents-c: 0 to 32, default 0 */
    readonly accentsC: Int32Field<PointerTypes>
    /** accent-rotate-c: 0 to 31, default 0 */
    readonly accentRotateC: Int32Field<PointerTypes>
    /** bursts-c: 0 to 32, default 0 */
    readonly burstsC: Int32Field<PointerTypes>
    /** burst-rotate-c: 0 to 31, default 0 */
    readonly burstRotateC: Int32Field<PointerTypes>
    /** repeats-c: 2 to 8, default 3 */
    readonly repeatsC: Int32Field<PointerTypes>
    /** fade-c: bipolar %, default 0 */
    readonly fadeC: Float32Field<PointerTypes>
    /** steps-d: 1 to 32, default 16 */
    readonly stepsD: Int32Field<PointerTypes>
    /** pulses-d: 0 to 32, default 4 */
    readonly pulsesD: Int32Field<PointerTypes>
    /** rotate-d: 0 to 31, default 0 */
    readonly rotateD: Int32Field<PointerTypes>
    /** rate-d: 0 to 11, default 6 */
    readonly rateD: Int32Field<PointerTypes>
    /** accents-d: 0 to 32, default 0 */
    readonly accentsD: Int32Field<PointerTypes>
    /** accent-rotate-d: 0 to 31, default 0 */
    readonly accentRotateD: Int32Field<PointerTypes>
    /** bursts-d: 0 to 32, default 0 */
    readonly burstsD: Int32Field<PointerTypes>
    /** burst-rotate-d: 0 to 31, default 0 */
    readonly burstRotateD: Int32Field<PointerTypes>
    /** repeats-d: 2 to 8, default 3 */
    readonly repeatsD: Int32Field<PointerTypes>
    /** fade-d: bipolar %, default 0 */
    readonly fadeD: Float32Field<PointerTypes>
    /** steps-e: 1 to 32, default 16 */
    readonly stepsE: Int32Field<PointerTypes>
    /** pulses-e: 0 to 32, default 4 */
    readonly pulsesE: Int32Field<PointerTypes>
    /** rotate-e: 0 to 31, default 0 */
    readonly rotateE: Int32Field<PointerTypes>
    /** rate-e: 0 to 11, default 6 */
    readonly rateE: Int32Field<PointerTypes>
    /** accents-e: 0 to 32, default 0 */
    readonly accentsE: Int32Field<PointerTypes>
    /** accent-rotate-e: 0 to 31, default 0 */
    readonly accentRotateE: Int32Field<PointerTypes>
    /** bursts-e: 0 to 32, default 0 */
    readonly burstsE: Int32Field<PointerTypes>
    /** burst-rotate-e: 0 to 31, default 0 */
    readonly burstRotateE: Int32Field<PointerTypes>
    /** repeats-e: 2 to 8, default 3 */
    readonly repeatsE: Int32Field<PointerTypes>
    /** fade-e: bipolar %, default 0 */
    readonly fadeE: Float32Field<PointerTypes>
    /** steps-f: 1 to 32, default 16 */
    readonly stepsF: Int32Field<PointerTypes>
    /** pulses-f: 0 to 32, default 4 */
    readonly pulsesF: Int32Field<PointerTypes>
    /** rotate-f: 0 to 31, default 0 */
    readonly rotateF: Int32Field<PointerTypes>
    /** rate-f: 0 to 11, default 6 */
    readonly rateF: Int32Field<PointerTypes>
    /** accents-f: 0 to 32, default 0 */
    readonly accentsF: Int32Field<PointerTypes>
    /** accent-rotate-f: 0 to 31, default 0 */
    readonly accentRotateF: Int32Field<PointerTypes>
    /** bursts-f: 0 to 32, default 0 */
    readonly burstsF: Int32Field<PointerTypes>
    /** burst-rotate-f: 0 to 31, default 0 */
    readonly burstRotateF: Int32Field<PointerTypes>
    /** repeats-f: 2 to 8, default 3 */
    readonly repeatsF: Int32Field<PointerTypes>
    /** fade-f: bipolar %, default 0 */
    readonly fadeF: Float32Field<PointerTypes>
    /** steps-g: 1 to 32, default 16 */
    readonly stepsG: Int32Field<PointerTypes>
    /** pulses-g: 0 to 32, default 4 */
    readonly pulsesG: Int32Field<PointerTypes>
    /** rotate-g: 0 to 31, default 0 */
    readonly rotateG: Int32Field<PointerTypes>
    /** rate-g: 0 to 11, default 6 */
    readonly rateG: Int32Field<PointerTypes>
    /** accents-g: 0 to 32, default 0 */
    readonly accentsG: Int32Field<PointerTypes>
    /** accent-rotate-g: 0 to 31, default 0 */
    readonly accentRotateG: Int32Field<PointerTypes>
    /** bursts-g: 0 to 32, default 0 */
    readonly burstsG: Int32Field<PointerTypes>
    /** burst-rotate-g: 0 to 31, default 0 */
    readonly burstRotateG: Int32Field<PointerTypes>
    /** repeats-g: 2 to 8, default 3 */
    readonly repeatsG: Int32Field<PointerTypes>
    /** fade-g: bipolar %, default 0 */
    readonly fadeG: Float32Field<PointerTypes>
    /** steps-h: 1 to 32, default 16 */
    readonly stepsH: Int32Field<PointerTypes>
    /** pulses-h: 0 to 32, default 4 */
    readonly pulsesH: Int32Field<PointerTypes>
    /** rotate-h: 0 to 31, default 0 */
    readonly rotateH: Int32Field<PointerTypes>
    /** rate-h: 0 to 11, default 6 */
    readonly rateH: Int32Field<PointerTypes>
    /** accents-h: 0 to 32, default 0 */
    readonly accentsH: Int32Field<PointerTypes>
    /** accent-rotate-h: 0 to 31, default 0 */
    readonly accentRotateH: Int32Field<PointerTypes>
    /** bursts-h: 0 to 32, default 0 */
    readonly burstsH: Int32Field<PointerTypes>
    /** burst-rotate-h: 0 to 31, default 0 */
    readonly burstRotateH: Int32Field<PointerTypes>
    /** repeats-h: 2 to 8, default 3 */
    readonly repeatsH: Int32Field<PointerTypes>
    /** fade-h: bipolar %, default 0 */
    readonly fadeH: Float32Field<PointerTypes>
    /** mute-a: default false */
    readonly muteA: BooleanField<PointerTypes>
    /** mute-b: default false */
    readonly muteB: BooleanField<PointerTypes>
    /** mute-c: default false */
    readonly muteC: BooleanField<PointerTypes>
    /** mute-d: default false */
    readonly muteD: BooleanField<PointerTypes>
    /** mute-e: default false */
    readonly muteE: BooleanField<PointerTypes>
    /** mute-f: default false */
    readonly muteF: BooleanField<PointerTypes>
    /** mute-g: default false */
    readonly muteG: BooleanField<PointerTypes>
    /** mute-h: default false */
    readonly muteH: BooleanField<PointerTypes>
    /** solo-a: default false */
    readonly soloA: BooleanField<PointerTypes>
    /** solo-b: default false */
    readonly soloB: BooleanField<PointerTypes>
    /** solo-c: default false */
    readonly soloC: BooleanField<PointerTypes>
    /** solo-d: default false */
    readonly soloD: BooleanField<PointerTypes>
    /** solo-e: default false */
    readonly soloE: BooleanField<PointerTypes>
    /** solo-f: default false */
    readonly soloF: BooleanField<PointerTypes>
    /** solo-g: default false */
    readonly soloG: BooleanField<PointerTypes>
    /** solo-h: default false */
    readonly soloH: BooleanField<PointerTypes>
}

export interface EuclidLaneBox extends SchemaBox {
    field<K extends keyof EuclidLaneBoxFields>(name: K): Option<EuclidLaneBoxFields[K]>
    field(name: string): Option<Field>
}
