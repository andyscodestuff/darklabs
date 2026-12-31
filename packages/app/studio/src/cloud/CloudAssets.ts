import {Progress, Provider, UUID} from "@opendaw/lib-std"
import {WavFile} from "@opendaw/lib-dsp"
import {SampleLoader} from "@opendaw/studio-adapters"
import {AudioFileBox, SoundfontFileBox} from "@opendaw/studio-boxes"
import {
    DefaultSoundfontLoader, PluginTravel, ProjectProfile, SampleStorage, SoundfontStorage, Workers
} from "@opendaw/studio-core"
import {CloudApi, CloudAsset} from "@/cloud/CloudApi"

export type LocalAsset = Readonly<{ asset: CloudAsset, read: Provider<Promise<Uint8Array<ArrayBuffer>>> }>

export namespace CloudAssets {
    const readJson = async (path: string): Promise<object> =>
        JSON.parse(new TextDecoder().decode(await Workers.Opfs.read(path)))

    const exact = (bytes: Uint8Array): Uint8Array<ArrayBuffer> => new Uint8Array(bytes)

    const sampleOf = async (loader: SampleLoader): Promise<LocalAsset> => {
        const id = UUID.toString(loader.uuid)
        const stored = await Workers.Opfs.exists(`${SampleStorage.Folder}/${id}/meta.json`)
        if (!stored) {await SampleLoader.loaded(loader)}
        const meta = stored
            ? await readJson(`${SampleStorage.Folder}/${id}/meta.json`)
            : loader.meta.unwrap("Sample has no meta")
        return {
            asset: {id, kind: "sample", meta},
            read: async () => stored
                ? exact(await SampleStorage.get().readAudio(loader.uuid))
                : new Uint8Array(WavFile.encodeFloats(await SampleLoader.frames(loader)))
        }
    }

    const soundfontOf = async (loader: DefaultSoundfontLoader): Promise<LocalAsset> => {
        const id = UUID.toString(loader.uuid)
        const path = `${SoundfontStorage.Folder}/${id}`
        const stored = await Workers.Opfs.exists(`${path}/meta.json`)
        return {
            asset: {
                id, kind: "soundfont",
                meta: stored ? await readJson(`${path}/meta.json`) : loader.meta.unwrap("Soundfont is not loaded")
            },
            read: async () => stored
                ? exact(await Workers.Opfs.read(`${path}/soundfont.sf2`))
                : new Uint8Array(loader.file.unwrap("Soundfont is not loaded"))
        }
    }

    export const collect = async ({project, cover}: ProjectProfile): Promise<ReadonlyArray<LocalAsset>> => {
        const boxes = project.boxGraph.boxes()
        const pluginIds = PluginTravel.usedBy(boxes.map(box => box.name))
        const plugins = await PluginTravel.archivesOf(pluginIds)
        return Promise.all([
            ...boxes.filter(box => box instanceof AudioFileBox)
                .map(box => sampleOf(project.sampleManager.getOrCreate(box.address.uuid))),
            ...boxes.filter(box => box instanceof SoundfontFileBox)
                .map(box => project.soundfontManager.getOrCreate(box.address.uuid))
                .filter(loader => loader instanceof DefaultSoundfontLoader)
                .map(loader => soundfontOf(loader)),
            ...plugins.map(async (archive, index): Promise<LocalAsset> => ({
                asset: {id: UUID.toString(await UUID.sha256(archive)), kind: "plugin", meta: {plugin: pluginIds[index]}},
                read: async () => new Uint8Array(archive)
            })),
            ...cover.match<ReadonlyArray<Promise<LocalAsset>>>({
                none: () => [],
                some: bytes => [UUID.sha256(bytes).then(id => ({
                    asset: {id: UUID.toString(id), kind: "cover", meta: {}},
                    read: async () => new Uint8Array(bytes)
                }))]
            })
        ])
    }

    export const upload = async (assets: ReadonlyArray<LocalAsset>, progress: Progress.Handler): Promise<void> => {
        const missing = new Set(await CloudApi.missingAssets(assets.map(({asset: {id}}) => id)))
        const uploads = assets.filter(({asset: {id}}) => missing.has(id))
        for (const [index, {asset, read}] of uploads.entries()) {
            progress(index / uploads.length)
            await CloudApi.uploadAsset(asset, await read())
        }
        progress(1.0)
    }

    const writeEntry = async (path: string, fileName: string, meta: object, load: Provider<Promise<ArrayBuffer>>): Promise<void> => {
        if (await Workers.Opfs.exists(`${path}/meta.json`)) {return}
        await Workers.Opfs.write(`${path}/${fileName}`, new Uint8Array(await load()))
        // the description comes last, an entry without it counts as missing
        await Workers.Opfs.write(`${path}/meta.json`, new TextEncoder().encode(JSON.stringify(meta)))
    }

    // samples, soundfonts and plugins, the cover belongs to the project
    export const download = async (projectId: UUID.String, assets: ReadonlyArray<CloudAsset>,
                                   progress: Progress.Handler): Promise<void> => {
        const plugins: Array<ArrayBuffer> = []
        for (const [index, {id, kind, meta}] of assets.entries()) {
            progress(index / assets.length)
            const load = () => CloudApi.readAsset(projectId, id)
            switch (kind) {
                case "sample": {
                    const path = `${SampleStorage.Folder}/${id}`
                    // empty peaks are drawn anew when the sample loads
                    if (!await Workers.Opfs.exists(`${path}/peaks.bin`)) {
                        await Workers.Opfs.write(`${path}/peaks.bin`, new Uint8Array(0))
                    }
                    await writeEntry(path, "audio.wav", meta, load)
                    break
                }
                case "soundfont":
                    await writeEntry(`${SoundfontStorage.Folder}/${id}`, "soundfont.sf2", meta, load)
                    break
                case "plugin":
                    plugins.push(await load())
                    break
                case "cover":
                    break
            }
        }
        await PluginTravel.install(plugins, true)
        progress(1.0)
    }
}
