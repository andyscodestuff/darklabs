import {beforeEach, describe, expect, it} from "vitest"
import {isDefined, Option, Terminable, UUID} from "@opendaw/lib-std"
import {NoteRegionBoxAdapter, ProjectSkeleton, TrackBoxAdapter, TrackType} from "@opendaw/studio-adapters"
import {AudioUnitBox, CaptureMidiBox, NoteEventCollectionBox, NoteRegionBox, TrackBox} from "@opendaw/studio-boxes"
import {AudioUnitType} from "@opendaw/studio-enums"
import type {Project, ProjectEnv} from "@opendaw/studio-core"
import {RegionSplitting} from "@/ui/timeline/tracks/audio-unit/regions/RegionSplitting"

if (!isDefined(Reflect.get(globalThis, "AudioWorkletNode"))) {
    Reflect.set(globalThis, "AudioWorkletNode", class {})
}

const createEnv = (): ProjectEnv => ({
    sampleManager: {
        getOrCreate: () => ({data: Option.None, peaks: Option.None, state: {type: "idle"}, subscribe: () => Terminable.Empty}),
        record: () => {}, invalidate: () => {}, remove: () => {}, register: () => Terminable.Empty
    }
}) as unknown as ProjectEnv

const setup = async () => {
    const {Project} = await import("@opendaw/studio-core")
    const skeleton = ProjectSkeleton.empty({createDefaultUser: true, createOutputMaximizer: false})
    const {boxGraph, mandatoryBoxes: {rootBox, primaryAudioBusBox}} = skeleton
    boxGraph.beginTransaction()
    const create = (index: number) => {
        const capture = CaptureMidiBox.create(boxGraph, UUID.generate())
        const unit = AudioUnitBox.create(boxGraph, UUID.generate(), box => {
            box.type.setValue(AudioUnitType.Instrument)
            box.collection.refer(rootBox.audioUnits)
            box.output.refer(primaryAudioBusBox.input)
            box.capture.refer(capture)
            box.index.setValue(index)
        })
        const track = TrackBox.create(boxGraph, UUID.generate(), box => {
            box.type.setValue(TrackType.Notes)
            box.tracks.refer(unit.tracks)
            box.target.refer(unit)
        })
        const events = NoteEventCollectionBox.create(boxGraph, UUID.generate())
        const region = NoteRegionBox.create(boxGraph, UUID.generate(), box => {
            box.duration.setValue(3840)
            box.loopDuration.setValue(3840)
            box.regions.refer(track.regions)
            box.events.refer(events.owners)
        })
        return {unit, track, region}
    }
    const boxes = [create(1), create(2)]
    boxGraph.endTransaction()
    const project: Project = Project.fromSkeleton(createEnv(), skeleton)
    const tracks = boxes.map(({track, region}) => ({
        region: project.boxAdapters.adapterFor(region, NoteRegionBoxAdapter),
        lengths: () => project.boxAdapters.adapterFor(track, TrackBoxAdapter).regions.collection.asArray()
            .map(({position, duration}) => [position, duration])
    }))
    project.editing.modify(() => project.userEditingManager.audioUnit.edit(boxes[0].unit.editing))
    return {project, tracks}
}

describe("RegionSplitting", () => {
    let context: Awaited<ReturnType<typeof setup>>
    beforeEach(async () => {context = await setup()})

    it("splits the edited track only, in one undo step", () => {
        const {project, tracks: [first, second]} = context
        expect(RegionSplitting.splitAt(project, 960.4)).toBe(true)
        expect(first.lengths()).toEqual([[0, 960], [960, 2880]])
        expect(second.lengths()).toEqual([[0, 3840]])
        project.editing.undo()
        expect(first.lengths()).toEqual([[0, 3840]])
    })

    it("splits every selected region instead", () => {
        const {project, tracks: [first, second]} = context
        project.regionSelection.select(first.region, second.region)
        expect(RegionSplitting.splitAt(project, 1920)).toBe(true)
        expect([first.lengths(), second.lengths()]).toEqual([[[0, 1920], [1920, 1920]], [[0, 1920], [1920, 1920]]])
    })

    it("falls back to the edited track when the selection is somewhere else", () => {
        const {project, tracks: [first]} = context
        RegionSplitting.splitAt(project, 960)
        project.regionSelection.select(first.region)
        expect(RegionSplitting.splitAt(project, 1920)).toBe(true)
        expect(first.lengths()).toEqual([[0, 960], [960, 960], [1920, 1920]])
    })

    it("does nothing on an edge or past the end", () => {
        const {project, tracks: [first]} = context
        expect([0, 3840, 5000].map(position => RegionSplitting.splitAt(project, position))).toEqual([false, false, false])
        expect(first.lengths()).toEqual([[0, 3840]])
    })
})
