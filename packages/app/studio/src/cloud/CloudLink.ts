import {Option, UUID} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {ProjectPaths, Workers} from "@opendaw/studio-core"

// the cloud version the project in this browser is based on, and the save that was uploaded or downloaded last
export type CloudLink = Readonly<{ version: number, modified: string }>

export namespace CloudLink {
    const pathOf = (uuid: UUID.Bytes): string => `${ProjectPaths.projectFolder(uuid)}/cloud.json`

    export const read = async (uuid: UUID.Bytes): Promise<Option<CloudLink>> => {
        if (!await Workers.Opfs.exists(pathOf(uuid))) {return Option.None}
        return Option.wrap(JSON.parse(new TextDecoder().decode(await Workers.Opfs.read(pathOf(uuid)))))
    }

    export const write = (uuid: UUID.Bytes, link: CloudLink): Promise<void> =>
        Workers.Opfs.write(pathOf(uuid), new TextEncoder().encode(JSON.stringify(link)))

    export const remove = async (uuid: UUID.Bytes): Promise<void> => {
        const {status, value: exists} = await Promises.tryCatch(Workers.Opfs.exists(pathOf(uuid)))
        if (status === "resolved" && exists) {await Workers.Opfs.delete(pathOf(uuid))}
    }
}
