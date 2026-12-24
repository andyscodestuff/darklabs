import {MenuItem} from "@opendaw/studio-core"
import {ColorCodes, TrackType} from "@opendaw/studio-adapters"
import {Optional, Procedure} from "@opendaw/lib-std"

export namespace ColorMenu {
    export const Colors: ReadonlyArray<{ label: string, hue: number }> = [
        {label: "Blue", hue: ColorCodes.forTrackType(TrackType.Audio)},
        {label: "Gold", hue: ColorCodes.forTrackType(TrackType.Notes)},
        {label: "Orange", hue: 22.0},
        {label: "Green", hue: ColorCodes.forTrackType(TrackType.Value)},
        {label: "Red", hue: 4.0},
        {label: "Amber", hue: 41.0},
        {label: "Yellow", hue: 60.0},
        {label: "Teal", hue: 175.0},
        {label: "Indigo", hue: 238.0},
        {label: "Violet", hue: 282.0},
        {label: "Pink", hue: 322.0}
    ].sort((a, b) => a.hue - b.hue)

    export const createPalette = (procedure: Procedure<number>, currentHue: Optional<number>) =>
        MenuItem.colorPalette({colors: Colors.map(({label, hue}) => ({
            label, color: `hsl(${hue}, 100%, 55%)`, checked: currentHue === hue,
            select: () => procedure(hue)
        }))})
}