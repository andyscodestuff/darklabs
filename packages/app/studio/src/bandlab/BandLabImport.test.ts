import {describe, expect, it} from "vitest"
import {PPQN} from "@opendaw/lib-dsp"
import {asInstanceOf, EmptyExec, isDefined, Option, panic, Terminable, UUID} from "@opendaw/lib-std"
import {ProjectSkeleton, Sample, SampleLoaderManager} from "@opendaw/studio-adapters"
import {AudioRegionBox, AudioUnitBox} from "@opendaw/studio-boxes"
import {AudioUnitType} from "@opendaw/studio-enums"
import type {ProjectEnv} from "@opendaw/studio-core"

if (!isDefined(Reflect.get(globalThis, "AudioWorkletNode"))) {
    Reflect.set(globalThis, "AudioWorkletNode", class {})
}

const {BandLabImport} = await import("./BandLabImport")
const {BandLabProject} = await import("./BandLabProject")
const {BandLabEffects} = await import("./BandLabEffects")
const {BandLabReport} = await import("./BandLabReport")
const {SwgEffects} = await import("@/ui/devices/panel/SwgEffects")
const {Project} = await import("@opendaw/studio-core")

const node = {connect: EmptyExec, disconnect: EmptyExec, gain: {value: 1}, pan: {value: 0}}
const audioContext: AudioContext = Object.assign(Object.create(null), {
    currentTime: 0, sampleRate: 48000, createGain: () => node, createStereoPanner: () => node,
    createChannelSplitter: () => node, createChannelMerger: () => node
})

const environment = (): ProjectEnv => {
    const sampleManager: SampleLoaderManager = {
        getOrCreate: uuid => ({
            uuid, data: Option.None, peaks: Option.None, meta: Option.None,
            state: {type: "idle"}, invalidate: EmptyExec, subscribe: () => Terminable.Empty,
            acquire: () => panic("Unexpected acquire")
        }),
        record: EmptyExec, invalidate: EmptyExec, remove: EmptyExec, register: () => Terminable.Empty
    }
    return {
        sampleManager,
        audioContext,
        get audioWorklets() {return panic("Unexpected AudioWorklets access")},
        get soundfontManager() {return panic("Unexpected SoundfontManager access")},
        get sampleService() {return panic("Unexpected SampleService access")},
        get soundfontService() {return panic("Unexpected SoundfontService access")}
    }
}

const region = (startPosition: number, endPosition: number, more: object = {}) => ({
    sampleId: "take", startPosition, endPosition, sampleOffset: 0, gain: 1, fadeIn: 0, fadeOut: 0,
    playbackRate: 1, pitchShift: 0, loopLength: 0, ...more
})

const swgCompressor = {knee: 5.8, release: 0.306, attack: 0.001, ratio: 3, threshold: -17.7}

const source = {
    song: {name: "Test"}, lyrics: {content: "la la"}, key: "B♭ minor", volume: 1,
    metronome: {bpm: 161, signature: {notesCount: 3, noteValue: 4}},
    mastering: {bypass: false, preset: "cdMaster"},
    samples: [{id: "take", name: "take"}],
    tracks: [
        {
            order: 1, name: "Second", type: "voice", volume: 0.5, pan: -0.25, isMuted: true, color: "#F4605F",
            automation: {volume: [], pan: []}, auxSends: [{sendLevel: 0.2}],
            effects: [
                {slug: "compressor", bypass: false, params: swgCompressor},
                {slug: "univerb", bypass: false, params: {dryWetMix: 0.5}},
                {slug: "filter", bypass: true, params: {frequency: 98, gain: 3, q: 4.5, filterType: "peaking"}}
            ],
            regions: [region(4, 6, {sampleOffset: 1.5, gain: 2, fadeIn: 0.5}), region(2.0001, 4), region(6, 30, {loopLength: 8})]
        },
        {order: 0, name: "First", type: "voice", volume: 1, regions: [region(0, 1), {...region(1, 2), sampleId: null}]}
    ]
}

const sample: Sample = {uuid: UUID.toString(UUID.generate()), name: "take", bpm: 0, duration: 10, sample_rate: 48000, origin: "import"}

const load = () => {
    const data = BandLabProject.parse(JSON.stringify(source)).unwrap("data")
    const report = new BandLabReport()
    const project = Project.fromSkeleton(environment(), ProjectSkeleton.empty({createDefaultUser: true, createOutputMaximizer: false}))
    BandLabImport.build(project, data, BandLabImport.plan(data, report), new Map([["take", sample]]), new Map(), report)
    const units = project.rootBox.audioUnits.pointerHub.incoming().map(({box}) => asInstanceOf(box, AudioUnitBox))
        .filter(({type}) => type.getValue() === AudioUnitType.Instrument)
        .toSorted((left, right) => left.index.getValue() - right.index.getValue())
    const regionsOf = (unit: AudioUnitBox) => project.rootBoxAdapter.audioUnits.adapters()
        .filter(adapter => adapter.box === unit)
        .flatMap(adapter => adapter.tracks.collection.adapters())
        .flatMap(track => track.regions.collection.asArray().map(({box}) => asInstanceOf(box, AudioRegionBox)))
        .toSorted((left, right) => left.position.getValue() - right.position.getValue())
    return {project, report: report.toString(), units, regionsOf}
}

describe("BandLabImport", () => {
    it("takes over tempo, signature, key and mix in track order", () => {
        const {project: {timelineBox, editing}, units} = load()
        expect(timelineBox.bpm.getValue()).toBe(161)
        expect(timelineBox.signature.nominator.getValue()).toBe(3)
        expect(timelineBox.keyTrack.root.getValue()).toBe(10)
        expect(units.length).toBe(2)
        expect(units[0].volume.getValue()).toBeCloseTo(0)
        expect(units[1].volume.getValue()).toBeCloseTo(-6.02, 2)
        expect(units[1].panning.getValue()).toBe(-0.25)
        expect(units[1].mute.getValue()).toBe(true)
        expect(editing.canUndo()).toBe(false)
    })
    it("keeps the content of every clip at its time", () => {
        const {units, regionsOf} = load()
        const [first, second, looped] = regionsOf(units[1])
        const audible = (box: AudioRegionBox) => PPQN.pulsesToSeconds(box.position.getValue() - box.loopOffset.getValue(), 161) - box.waveformOffset.getValue()
        expect(audible(first)).toBeCloseTo(2.0001, 5)
        expect(audible(second)).toBeCloseTo(4 - 1.5, 5)
        expect(second.duration.getValue()).toBeCloseTo(2, 2)
        expect(second.loopDuration.getValue()).toBe(10)
        expect(second.gain.getValue()).toBeCloseTo(6.02, 2)
        expect(second.fading.in.getValue()).toBeCloseTo(PPQN.secondsToPulses(0.5, 161), 1)
        expect(looped.loopDuration.getValue()).toBe(8)
        expect(looped.duration.getValue()).toBeCloseTo(24, 2)
        regionsOf(units[1]).reduce((end, box) => {
            expect(box.position.getValue()).toBeGreaterThanOrEqual(end - 0.01)
            return box.position.getValue() + PPQN.secondsToPulses(box.duration.getValue(), 161)
        }, 0)
    })
    it("lists everything it leaves out", () => {
        const {report, units} = load()
        expect(units[1].audioEffects.pointerHub.incoming().length).toBe(2)
        expect(report).toContain("- Mastering (cdMaster): whole song")
        expect(report).toContain("- Univerb: track 2")
        expect(report).toContain("- Shared reverb send: track 2")
        expect(report).toContain("- Clips without audio (MIDI or missing files): track 1")
        expect(report).not.toContain("DIGI Comp")
    })
    it("rejects other files", () => {
        expect(BandLabProject.parse("no json").isEmpty()).toBe(true)
        expect(BandLabProject.parse("{}").isEmpty()).toBe(true)
    })
})

describe("BandLabEffects", () => {
    it("uses the measured effect for the measured settings and stays close next to them", () => {
        const swg = SwgEffects.All[0].effect
        expect(BandLabEffects.convert({slug: "compressor", params: swgCompressor, automation: null}).unwrap("measured").effect).toEqual(swg)
        const near = BandLabEffects.convert({slug: "compressor", params: {...swgCompressor, threshold: -17.6}, automation: null}).unwrap("near")
        expect(near.exact).toBe(false)
        const keys = ["threshold", "ratio", "knee", "attack", "release", "makeup"] as const
        keys.forEach(key => expect(Math.abs(Number(near.effect.values[key]) - Number(swg.values[key]))).toBeLessThan(0.2))
    })
    it("leaves out unknown effects and incomplete settings", () => {
        expect(BandLabEffects.convert({slug: "constructor", params: {}, automation: null}).isEmpty()).toBe(true)
        expect(BandLabEffects.convert({slug: "deEsser", params: {threshold: -3}, automation: null}).isEmpty()).toBe(true)
    })
    it("reads the notes of AutoPitch", () => {
        const minor = BandLabEffects.convertAutoPitch({scale: "scale_minor", tonic: "tonic_A", targetNotes: [0, 2, 4, 5, 7, 9, 11], responseTime: 0}).unwrap("minor")
        expect(minor.values).toMatchObject({key: 9, scale: 2, retune: 1})
        expect(BandLabEffects.convertAutoPitch({scale: "scale_major", tonic: "tonic_As_Bb", targetNotes: [0, 2, 3, 5, 7, 9, 10]}).unwrap("major").values)
            .toMatchObject({key: 10, scale: 1})
        expect(BandLabEffects.convertAutoPitch({tonic: "tonic_C", targetNotes: [0, 1]}).isEmpty()).toBe(true)
    })
})
