import {EmptyExec, Nullable, UUID} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {ProjectMeta} from "@opendaw/studio-core"
import {CloudFailure} from "@/cloud/CloudFailure"

export type CloudAssetKind = "sample" | "soundfont" | "cover" | "plugin"

export type CloudAsset = Readonly<{ id: UUID.String, kind: CloudAssetKind, meta: object }>

export type CloudProject = Readonly<{
    id: UUID.String, version: number, savedAt: number, savedBy: Nullable<string>, members: number, meta: ProjectMeta
}>

export type CloudVersion = Readonly<{ version: number, savedAt: number, savedBy: Nullable<string> }>

export type CloudVersionContent = Readonly<{ version: number, meta: ProjectMeta, assets: ReadonlyArray<CloudAsset> }>

type Part = Readonly<{ partNumber: number, etag: string }>

export namespace CloudApi {
    const request = async (method: string, path: string, body?: BodyInit): Promise<Response> => {
        const {status, value: response, error} = await Promises.tryCatch(fetch(`/api/${path}`, {method, body}))
        if (status === "rejected") {
            console.warn(error)
            throw new CloudFailure(0, "The cloud can't be reached")
        }
        if (response.ok) {return response}
        const reason = await response.json().then(({error}: { error?: string }) => error, () => undefined)
        throw new CloudFailure(response.status, reason ?? `The cloud answered with ${response.status}`)
    }

    const get = <T>(path: string): Promise<T> => request("GET", path).then(response => response.json())

    const post = <T>(path: string, body: object): Promise<T> =>
        request("POST", path, JSON.stringify(body)).then(response => response.json())

    const getBytes = (path: string): Promise<ArrayBuffer> =>
        request("GET", path).then(response => response.arrayBuffer())

    export const listProjects = (): Promise<ReadonlyArray<CloudProject>> =>
        get<{ projects: ReadonlyArray<CloudProject> }>("projects").then(({projects}) => projects)

    export const listVersions = (id: UUID.String): Promise<ReadonlyArray<CloudVersion>> =>
        get<{ versions: ReadonlyArray<CloudVersion> }>(`projects/${id}/versions`).then(({versions}) => versions)

    export const readVersion = (id: UUID.String, version: number | "latest"): Promise<CloudVersionContent> =>
        get(`projects/${id}/versions/${version}`)

    export const readProjectFile = (id: UUID.String, version: number): Promise<ArrayBuffer> =>
        getBytes(`projects/${id}/versions/${version}/file`)

    export const readAsset = (projectId: UUID.String, assetId: UUID.String): Promise<ArrayBuffer> =>
        getBytes(`projects/${projectId}/assets/${assetId}`)

    export const missingAssets = (ids: ReadonlyArray<UUID.String>): Promise<ReadonlyArray<UUID.String>> =>
        post<{ missing: ReadonlyArray<UUID.String> }>("assets/missing", {ids}).then(({missing}) => missing)

    export const uploadAsset = async ({id, kind, meta}: CloudAsset, bytes: Uint8Array<ArrayBuffer>): Promise<void> => {
        const size = bytes.byteLength
        const {partSize} = await post<{ partSize: number }>(`assets/${id}`, {kind, meta, size})
        if (size <= partSize) {
            await request("PUT", `assets/${id}`, bytes)
            return
        }
        const {uploadId} = await post<{ uploadId: string }>(`assets/${id}/parts`, {})
        const query = `?upload=${encodeURIComponent(uploadId)}`
        const parts: Array<Part> = []
        for (let position = 0; position < size; position += partSize) {
            const partNumber = parts.length + 1
            const response = await request("PUT", `assets/${id}/parts/${partNumber}${query}`,
                bytes.subarray(position, position + partSize))
            const {etag}: Part = await response.json()
            parts.push({partNumber, etag})
        }
        await post(`assets/${id}/complete${query}`, {parts})
    }

    export const storeVersion = async (id: UUID.String, base: number, meta: ProjectMeta,
                                       assets: ReadonlyArray<UUID.String>, file: ArrayBuffer): Promise<number> => {
        const form = new FormData()
        form.set("info", JSON.stringify({base, meta, assets}))
        form.set("file", new Blob([file]))
        const response = await request("POST", `projects/${id}/versions`, form)
        const {version}: { version: number } = await response.json()
        return version
    }

    export const leaveProject = (id: UUID.String): Promise<void> =>
        request("DELETE", `projects/${id}`).then(EmptyExec)
}
