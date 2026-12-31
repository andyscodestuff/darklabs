import {ppqn} from "@opendaw/lib-dsp"
import {AnyRegionBoxAdapter, Devices, RegionEditing} from "@opendaw/studio-adapters"
import type {Project} from "@opendaw/studio-core"

export namespace RegionSplitting {
    // the selected regions under the position, otherwise those of the edited track
    export const splitAt = (project: Project, at: ppqn): boolean => {
        const {editing, regionSelection, audioUnitFreeze, userEditingManager, boxAdapters} = project
        const position = Math.round(at)
        const canSplit = (region: AnyRegionBoxAdapter): boolean =>
            region.position < position && position < region.complete
            && !region.trackBoxAdapter.flatMap(track => track.optAudioUnit)
                .mapOr(({address: {uuid}}) => audioUnitFreeze.isFrozenUuid(uuid), false)
        const selected = regionSelection.selected().filter(canSplit)
        const regions = selected.length > 0 ? selected : userEditingManager.audioUnit.get()
            .mapOr(({box}) => boxAdapters.adapterFor(box, Devices.isHost).audioUnitBoxAdapter().tracks.values()
                .flatMap(track => track.regions.collection.asArray())
                .filter(region => region.type !== "value-region" && canSplit(region)), [])
        if (regions.length === 0) {return false}
        editing.modify(() => regions.forEach(region => RegionEditing.cut(region, position, true)))
        return true
    }
}
