import {Option} from "@opendaw/lib-std"

export namespace PresetFileName {
    const Extension = /\.(opb|odp)$/i

    // file pickers refuse these characters
    export const fromName = (name: string): string => `${name.replace(/[\\/:*?"<>|]/g, "-")}.opb`

    // a second download of the same file is named "Name (1).opb"
    export const toName = (fileName: string): Option<string> => {
        const name = fileName.replace(Extension, "").replace(/ \(\d+\)$/, "").trim()
        return name.length === 0 ? Option.None : Option.wrap(name)
    }
}
