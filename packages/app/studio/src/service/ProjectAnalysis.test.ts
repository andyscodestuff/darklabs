import {describe, expect, it} from "vitest"
import {PPQN, TimeBase} from "@opendaw/lib-dsp"
import {EmptyExec, isDefined, Option, panic, Terminable, UUID} from "@opendaw/lib-std"
import {ProjectSkeleton, SampleLoaderManager, TrackType} from "@opendaw/studio-adapters"
import {AudioFileBox, AudioRegionBox, TrackBox, ValueEventCollectionBox} from "@opendaw/studio-boxes"
import type {ProjectEnv} from "@opendaw/studio-core"

if (!isDefined(Reflect.get(globalThis, "AudioWorkletNode"))) {
    Reflect.set(globalThis, "AudioWorkletNode", class {})
}

const {ProjectAnalysis} = await import("./ProjectAnalysis")
const {Project} = await import("@opendaw/studio-core")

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
        get audioContext() {return panic("Unexpected AudioContext access")},
        get audioWorklets() {return panic("Unexpected AudioWorklets access")},
        get soundfontManager() {return panic("Unexpected SoundfontManager access")},
        get sampleService() {return panic("Unexpected SampleService access")},
        get soundfontService() {return panic("Unexpected SoundfontService access")}
    }
}

const createProject = (tracks: ReadonlyArray<ReadonlyArray<readonly [position: number, seconds: number]>>) => {
    const project = Project.fromSkeleton(environment(), ProjectSkeleton.empty({createDefaultUser: true, createOutputMaximizer: false}))
    const {boxGraph, editing, primaryAudioUnitBox} = project
    const regions = editing.modify(() => tracks.map((regions, index) => {
        const track = TrackBox.create(boxGraph, UUID.generate(), box => {
            box.type.setValue(TrackType.Audio)
            box.index.setValue(index)
            box.tracks.refer(primaryAudioUnitBox.tracks)
            box.target.refer(primaryAudioUnitBox)
        })
        const file = AudioFileBox.create(boxGraph, UUID.generate())
        const events = ValueEventCollectionBox.create(boxGraph, UUID.generate())
        return regions.map(([position, seconds]) => AudioRegionBox.create(boxGraph, UUID.generate(), box => {
            box.file.refer(file)
            box.regions.refer(track.regions)
            box.events.refer(events.owners)
            box.timeBase.setValue(TimeBase.Seconds)
            box.position.setValue(position)
            box.duration.setValue(seconds)
            box.loopDuration.setValue(seconds)
        }))
    })).unwrap("regions")
    return {project, positions: () => regions.map(track => track.map(box => box.position.getValue()))}
}

describe("ProjectAnalysis", () => {
    it("keeps recordings in sync with the beat when the tempo changes, as one undo step", () => {
        const {project, positions} = createProject([[[PPQN.Bar, 60]], [[PPQN.Bar * 3, 4], [PPQN.Bar * 5, 4]]])
        ProjectAnalysis.applyTempo(project, 150)
        expect(project.timelineBox.bpm.getValue()).toBe(150)
        // 4 and 8 seconds after the beat, before (120 bpm) and after (150 bpm)
        expect(positions()).toEqual([[PPQN.Bar], [PPQN.Bar + PPQN.secondsToPulses(4, 150), PPQN.Bar + PPQN.secondsToPulses(8, 150)]])
        expect(project.editing.undo()).toBe(true)
        expect(project.timelineBox.bpm.getValue()).toBe(120)
        expect(positions()).toEqual([[PPQN.Bar], [PPQN.Bar * 3, PPQN.Bar * 5]])
        project.terminate()
    })
    it("never lets the parts of a split recording overlap", () => {
        const cuts = [0, 1001, 2017, 3333, 4099]
        const {project, positions} = createProject([cuts.slice(0, -1).map((cut, index) =>
            [cut, PPQN.pulsesToSeconds(cuts[index + 1] - cut, 120)] as const)])
        ProjectAnalysis.applyTempo(project, 173)
        const [starts] = positions()
        starts.slice(1).forEach((start, index) => expect(start - starts[index])
            .toBeGreaterThanOrEqual((cuts[index + 1] - cuts[index]) * 173 / 120 - 0.01))
        project.terminate()
    })
    it("picks the tempo most of the audio agrees on, half and double time included", () => {
        expect(ProjectAnalysis.pickTempo([]).isEmpty()).toBe(true)
        expect(ProjectAnalysis.pickTempo([{tempo: 97, seconds: 50}, {tempo: 140, seconds: 40}, {tempo: 70, seconds: 30}]).unwrap()).toBe(140)
    })
    it("snaps a measured tempo to a whole or half number only when it is close", () => {
        expect(ProjectAnalysis.snapTempo(139.84)).toBe(140)
        expect(ProjectAnalysis.snapTempo(92.4)).toBe(92.5)
        expect(ProjectAnalysis.snapTempo(140.3)).toBe(140.5)
        expect(ProjectAnalysis.snapTempo(101.74)).toBe(101.7)
    })
})
