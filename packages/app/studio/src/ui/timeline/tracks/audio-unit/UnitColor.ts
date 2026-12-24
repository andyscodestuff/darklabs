import {EmptyExec, int, Option, Procedure, Subscription, Terminable, Terminator} from "@opendaw/lib-std"
import {AudioUnitBoxAdapter, ColorCodes, TrackBoxAdapter, TrackType} from "@opendaw/studio-adapters"
import {Project, RegionColorDefaults} from "@opendaw/studio-core"

export namespace UnitColor {
    const contentTracks = (adapter: AudioUnitBoxAdapter): ReadonlyArray<TrackBoxAdapter> =>
        adapter.tracks.values().filter(track => track.type !== TrackType.Value)

    export const hueOf = (adapter: AudioUnitBoxAdapter): Option<int> =>
        Option.wrap(contentTracks(adapter).at(0)).map(track => RegionColorDefaults.forTrack(track.box))

    export const of = (adapter: AudioUnitBoxAdapter): string => hueOf(adapter).match({
        none: () => ColorCodes.forAudioType(adapter.type).toString(),
        some: hue => `hsl(${hue}, 100%, 55%)`
    })

    export const subscribe = (adapter: AudioUnitBoxAdapter, observer: Procedure<string>): Subscription => {
        const hues = new Terminator()
        const notify = () => observer(of(adapter))
        const update = () => {
            hues.terminate()
            hues.ownAll(...adapter.tracks.values().map(track => track.box.regionHue.subscribe(notify)))
            notify()
        }
        return Terminable.many(adapter.tracks.catchupAndSubscribe({onAdd: update, onRemove: update, onReorder: EmptyExec}), hues)
    }

    export const set = ({editing}: Project, adapter: AudioUnitBoxAdapter, hue: int): void => {editing.modify(() =>
        contentTracks(adapter).forEach(track => {
            track.box.regionHue.setValue(hue)
            track.regions.collection.asArray().forEach(region => region.box.hue.setValue(hue))
            track.clips.collection.adapters().forEach(clip => clip.box.hue.setValue(hue))
        }))}
}
