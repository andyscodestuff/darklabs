// copies the effect plugins and the presets that play no samples from openDAW's catalogue into the studio's own files
import {createHash} from "node:crypto"
import {mkdir, rm, writeFile} from "node:fs/promises"
import {join, resolve} from "node:path"

const Root = "https://assets.opendaw.studio"
const Request = {headers: {"Authorization": `Basic ${btoa("openDAW:prototype")}`}}
const MaxFileSize = 25 * 1024 * 1024
const ScriptDevices = ["Apparat", "Werkstatt", "Spielwerk"]
const target = resolve(import.meta.dirname, "../packages/app/studio/public/library")

const load = async path => {
    const response = await fetch(`${Root}/${path}`, Request)
    if (!response.ok) {throw new Error(`${path}: ${response.status}`)}
    return Buffer.from(await response.arrayBuffer())
}
const loadJson = async path => JSON.parse((await load(path)).toString("utf8"))
const flatten = folder => [...(folder.wclaps ?? []), ...(folder.folders ?? []).flatMap(flatten)]
const isEffect = ({features}) => !features.includes("instrument")
const idOf = bytes => {
    const hash = createHash("sha256").update(bytes).digest()
    hash[6] = (hash[6] & 0x0f) | 0x40
    hash[8] = (hash[8] & 0x3f) | 0x80
    const hex = hash.toString("hex")
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

await rm(target, {recursive: true, force: true})
await mkdir(join(target, "wclaps"), {recursive: true})
await mkdir(join(target, "presets"), {recursive: true})

const wclaps = []
for (const root of ["wclaps", "community/wclaps"]) {
    const index = await loadJson(`${root}/index.json`)
    for (const entry of index.folders.flatMap(flatten).filter(entry => entry.plugins.some(isEffect))) {
        const bytes = await load(`${root}/${entry.uuid}.wclap`)
        if (bytes.length > MaxFileSize) {throw new Error(`${entry.name} is too large for Cloudflare Pages`)}
        if (idOf(bytes) !== entry.uuid) {throw new Error(`${entry.name} does not match its id`)}
        await writeFile(join(target, "wclaps", `${entry.uuid}.wclap`), bytes)
        wclaps.push(entry)
    }
}
await writeFile(join(target, "wclaps/index.json"), JSON.stringify({version: 1, folders: [{name: "Effects", wclaps}]}, null, 1))

const {presets, ...head} = await loadJson("community/presets/index.json")
const kept = presets.filter(({device, samples, soundfonts}) =>
    samples.length === 0 && soundfonts.length === 0 && !ScriptDevices.includes(device))
for (const {url} of kept) {
    const file = join(target, "presets", url)
    await mkdir(join(file, ".."), {recursive: true})
    await writeFile(file, await load(`community/presets/${url}`))
}
await writeFile(join(target, "presets/index.json"), JSON.stringify({...head, presets: kept}, null, 1))
console.log(`${wclaps.length} plugin bundles, ${kept.length} of ${presets.length} presets`)
