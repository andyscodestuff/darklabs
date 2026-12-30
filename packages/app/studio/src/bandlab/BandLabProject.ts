import * as z from "zod"
import {isDefined, Option, tryCatch} from "@opendaw/lib-std"

export namespace BandLabProject {
    const paramSchema = z.union([z.number(), z.string(), z.boolean(), z.null()]).catch(null)

    const effectSchema = z.object({
        slug: z.string(),
        bypass: z.boolean().nullish(),
        params: z.record(z.string(), paramSchema).nullish(),
        automation: z.unknown().optional()
    })

    const autoPitchSchema = z.object({
        bypass: z.boolean().nullish(),
        algorithm: z.string().nullish(),
        mix: z.number().nullish(),
        responseTime: z.number().nullish(),
        scale: z.string().nullish(),
        tonic: z.string().nullish(),
        targetNotes: z.array(z.number()).nullish()
    })

    const regionSchema = z.object({
        sampleId: z.string().nullish(),
        startPosition: z.number(),
        endPosition: z.number(),
        sampleOffset: z.number().nullish(),
        gain: z.number().nullish(),
        fadeIn: z.number().nullish(),
        fadeOut: z.number().nullish(),
        playbackRate: z.number().nullish(),
        pitchShift: z.number().nullish(),
        loopLength: z.number().nullish()
    })

    const trackSchema = z.object({
        order: z.number().nullish(),
        name: z.string().nullish(),
        type: z.string().nullish(),
        color: z.string().nullish(),
        volume: z.number().nullish(),
        pan: z.number().nullish(),
        isMuted: z.boolean().nullish(),
        isSolo: z.boolean().nullish(),
        automation: z.unknown().optional(),
        auxSends: z.array(z.object({sendLevel: z.number().nullish()})).nullish(),
        autoPitch: autoPitchSchema.nullish(),
        effects: z.array(effectSchema).nullish(),
        patterns: z.array(z.unknown()).nullish(),
        regions: z.array(regionSchema).nullish()
    })

    const sampleSchema = z.object({
        id: z.string(),
        name: z.string().nullish(),
        isMidi: z.boolean().nullish()
    })

    const schema = z.object({
        song: z.object({name: z.string().nullish()}).nullish(),
        lyrics: z.object({content: z.string().nullish()}).nullish(),
        key: z.string().nullish(),
        volume: z.number().nullish(),
        metronome: z.object({
            bpm: z.number(),
            signature: z.object({notesCount: z.number(), noteValue: z.number()}).nullish()
        }),
        mastering: z.object({bypass: z.boolean().nullish(), preset: z.string().nullish()}).nullish(),
        samples: z.array(sampleSchema),
        tracks: z.array(trackSchema)
    })

    export type Param = z.infer<typeof paramSchema>
    export type Effect = z.infer<typeof effectSchema>
    export type AutoPitch = z.infer<typeof autoPitchSchema>
    export type Region = z.infer<typeof regionSchema>
    export type Track = z.infer<typeof trackSchema>
    export type Data = z.infer<typeof schema>

    export const parse = (text: string): Option<Data> => {
        const json = tryCatch((): unknown => JSON.parse(text.replace(/^\uFEFF/, "")))
        if (json.status === "failure") {
            console.warn("BandLab project is no JSON", json.error)
            return Option.None
        }
        const {success, data, error} = schema.safeParse(json.value)
        if (success) {return Option.wrap(data)}
        console.warn("Not a BandLab project", error)
        return Option.None
    }

    // lanes are objects or arrays, an untouched one holds no points
    export const hasAutomation = (value: unknown): boolean => {
        if (Array.isArray(value)) {return value.length > 0}
        return typeof value === "object" && isDefined(value) && Object.values(value).some(hasAutomation)
    }
}
