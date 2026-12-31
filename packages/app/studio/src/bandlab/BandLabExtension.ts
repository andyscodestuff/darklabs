import {Errors, RuntimeNotifier} from "@opendaw/lib-std"
import {Files} from "@opendaw/lib-dom"
import {Promises} from "@opendaw/lib-runtime"
import {ExternalLib} from "@opendaw/studio-core"

export namespace BandLabExtension {
    const files = import.meta.glob<string>("../../../../../tools/bandlab-export/*", {query: "?raw", import: "default"})

    const pack = async (): Promise<ArrayBuffer> => {
        const {status, value: JSZip, error} = await ExternalLib.JSZip()
        if (status === "rejected") {return Promise.reject(error)}
        const zip = new JSZip()
        await Promise.all(Object.entries(files).map(async ([path, load]) =>
            zip.file(`bandlab-export/${path.substring(path.lastIndexOf("/") + 1)}`, await load())))
        return zip.generateAsync({type: "arraybuffer", compression: "DEFLATE"})
    }

    export const download = async (): Promise<void> => {
        const {status, error} = await Promises.tryCatch(pack().then(buffer => Files.save(buffer, {
            suggestedName: "darklabs-bandlab-export.zip",
            types: [{description: "ZIP", accept: {"application/zip": [".zip"]}}]
        })))
        if (status === "resolved" || Errors.isAbort(error)) {return}
        console.warn(error)
        RuntimeNotifier.notify({message: "Could not download the extension.", icon: "Warning"})
    }
}
