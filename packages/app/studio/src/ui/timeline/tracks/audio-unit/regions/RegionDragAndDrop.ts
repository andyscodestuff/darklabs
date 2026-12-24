import {Arrays} from "@opendaw/lib-std"
import {RegionCaptureTarget} from "@/ui/timeline/tracks/audio-unit/regions/RegionCapturing.ts"
import {AudioContentFactory, ElementCapturing} from "@opendaw/studio-core"
import {CreateParameters, PlaceParameters, TimelineDragAndDrop} from "@/ui/timeline/tracks/audio-unit/TimelineDragAndDrop"
import {Snapping} from "@/ui/timeline/Snapping"
import {StudioService} from "@/service/StudioService"
import {ppqn} from "@opendaw/lib-dsp"
import {TransientPlayMode} from "@opendaw/studio-enums"

export class RegionDragAndDrop extends TimelineDragAndDrop<RegionCaptureTarget> {
    readonly #snapping: Snapping

    constructor(service: StudioService, capturing: ElementCapturing<RegionCaptureTarget>, snapping: Snapping) {
        super(service, capturing)

        this.#snapping = snapping
    }

    // each file lands on its own new track
    async importFiles(files: ReadonlyArray<File>, position: ppqn): Promise<void> {
        await this.place({type: "file", files, entries: Arrays.empty()}, "instrument", parameters => this.#createRegion(parameters, position))
    }

    handleSample({event, ...parameters}: CreateParameters): void {
        const pointerX = event.clientX - this.capturing.element.getBoundingClientRect().left
        this.#createRegion(parameters, Math.max(this.#snapping.xToUnitFloor(pointerX), 0))
    }

    #createRegion({trackBoxAdapter, audioFileBox, sample, type}: PlaceParameters, position: ppqn): void {
        const boxGraph = this.project.boxGraph
        // Calculate duration to determine target track and handle overlaps. The tempo map keeps the
        // clip mask identical to the extent the created seconds-region will actually occupy.
        const duration = AudioContentFactory.calculateDuration(sample, this.project.tempoMap, position)
        const complete = position + duration
        // Resolve target track (handles keep-existing by finding non-overlapping track)
        const targetTrack = this.project.overlapResolver.resolveTargetTrack(trackBoxAdapter, position, complete)
        // Capture overlap state before creating (handles clip/push-existing)
        const solver = this.project.overlapResolver.fromRange(targetTrack, position, complete)
        // Create region on target track
        type === "file" || sample.bpm === 0
            ? AudioContentFactory.createNotStretchedRegion({
                boxGraph,
                targetTrack: targetTrack.box,
                audioFileBox,
                sample,
                position
            })
            : AudioContentFactory.createTimeStretchedRegion({
                boxGraph,
                targetTrack: targetTrack.box,
                audioFileBox,
                sample,
                position,
                playbackRate: 1.0,
                transientPlayMode: TransientPlayMode.Pingpong
            })
        // Apply overlap resolution
        solver()
    }
}