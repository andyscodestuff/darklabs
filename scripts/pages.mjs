// packs the built studio for Cloudflare Pages: npm run build, then node scripts/pages.mjs
import {cp, readdir, readFile, rm, stat, writeFile} from "node:fs/promises"
import {basename, join, resolve} from "node:path"
import {gzipSync} from "node:zlib"

const MaxFileSize = 25 * 1024 * 1024
const source = resolve(import.meta.dirname, "../packages/app/studio/dist")
const target = resolve(import.meta.dirname, "../dist-pages")

const Headers = `/*
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  X-Robots-Tag: noindex

/fonts/*
  Cache-Control: public, max-age=604800

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`

const excluded = /(\.map|\.br|\.htaccess|robots\.txt|sitemap\.xml|manifesto\.md|midi-test\.html)$/

// Pages takes no file above 25 MiB, so the onnx runtime ships gzipped and its worker unpacks it
const unpacking = names => `{const load=self.fetch.bind(self),packed=${JSON.stringify(names)};`
    + `self.fetch=async(input,init)=>{const url=input instanceof Request?input.url:String(input);`
    + `if(!packed.some(name=>url.endsWith(name)))return load(input,init);`
    + `const response=await load(url+".packed",init);if(!response.ok)return response;`
    + `return new Response(response.body.pipeThrough(new DecompressionStream("gzip")),{headers:{"Content-Type":"application/wasm"}})}}\n`

await rm(target, {recursive: true, force: true})
await cp(source, target, {recursive: true, filter: path => !excluded.test(path)})
if (!/src="\/[^/"]+\.js"/.test(await readFile(join(target, "index.html"), "utf8"))) {
    throw new Error("The studio was not built for the root of a site, build it with CI=false")
}
const assets = join(target, "assets")
const packed = []
for (const name of await readdir(assets)) {
    const file = join(assets, name)
    if ((await stat(file)).size <= MaxFileSize) {continue}
    if (!name.endsWith(".wasm")) {throw new Error(`${name} is too large for Cloudflare Pages`)}
    await writeFile(`${file}.packed`, gzipSync(await readFile(file), {level: 9}))
    await rm(file)
    packed.push(name)
}
const patched = []
for (const name of (await readdir(assets)).filter(name => name.endsWith(".js"))) {
    const code = await readFile(join(assets, name), "utf8")
    if (!packed.some(wasm => code.includes(wasm))) {continue}
    await writeFile(join(assets, name), unpacking(packed) + code)
    patched.push(name)
}
if (packed.length > 0 && patched.length === 0) {throw new Error("No worker loads the packed files")}
await writeFile(join(target, "_headers"), Headers)
await cp(resolve(import.meta.dirname, "../packages/server/pages"), target, {recursive: true})
await cp(resolve(import.meta.dirname, "../packages/server/cloud/dist/index.js"), join(target, "functions/api/[[path]].js"))
const files = (await readdir(target, {recursive: true, withFileTypes: true})).filter(entry => entry.isFile())
for (const entry of files) {
    const {size} = await stat(join(entry.parentPath, entry.name))
    if (size > MaxFileSize) {throw new Error(`${entry.name} is too large for Cloudflare Pages`)}
}
console.log(`${basename(target)}: ${files.length} files, packed ${packed.join(", ")}, patched ${patched.join(", ")}`)
