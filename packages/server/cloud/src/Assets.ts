import {isNull} from "@opendaw/lib-std"
import type {Env} from "./Env"
import {Failure} from "./Failure"

export type AssetInfo = Readonly<{ id: string, kind: string, size: number, meta: string }>

type AssetRow = { size: number, uploaded: number }

export namespace Assets {
    const GiB = 1024 ** 3
    export const StorageLimit = 9 * GiB
    export const SizeLimit = 2 * GiB
    // Cloudflare takes no request above 100 MB
    export const PartSize = 64 * 1024 ** 2
    const MetaLimit = 64 * 1024
    const Kinds: ReadonlySet<string> = new Set(["sample", "soundfont", "cover", "plugin"])
    const UnusedLifetime = 24 * 60 * 60 * 1000

    const keyOf = (id: string): string => `assets/${id}`

    export const missing = async (env: Env, ids: ReadonlyArray<string>): Promise<ReadonlyArray<string>> => {
        const list = JSON.stringify(ids)
        // a fresh date keeps the clean-up away until the version that uses them is stored
        await env.DB.prepare("UPDATE assets SET used_at = ? WHERE uploaded = 1 AND id IN (SELECT value FROM json_each(?))")
            .bind(Date.now(), list).run()
        const {results} = await env.DB.prepare(
            "SELECT id FROM assets WHERE uploaded = 1 AND id IN (SELECT value FROM json_each(?))")
            .bind(list).all<{ id: string }>()
        const present = new Set(results.map(({id}) => id))
        return ids.filter(id => !present.has(id))
    }

    export const usedStorage = async (env: Env): Promise<number> => {
        const row = await env.DB.prepare(`SELECT
            (SELECT COALESCE(SUM(size), 0) FROM assets) + (SELECT COALESCE(SUM(size), 0) FROM versions) AS used`)
            .first<{ used: number }>()
        return row?.used ?? 0
    }

    // announces the size, so that uploads running side by side cannot pass the limit together
    export const reserve = async (env: Env, {id, kind, size, meta}: AssetInfo): Promise<void> => {
        if (!Kinds.has(kind) || !Number.isInteger(size) || size <= 0 || size > SizeLimit || meta.length > MetaLimit) {
            throw new Failure(400, "This file cannot be stored")
        }
        await env.DB.prepare("DELETE FROM assets WHERE id = ? AND uploaded = 0").bind(id).run()
        const {meta: {changes}} = await env.DB.prepare(`INSERT INTO assets (id, kind, size, meta, used_at)
            SELECT ?1, ?2, ?3, ?4, ?5 WHERE ?3 + (SELECT COALESCE(SUM(size), 0) FROM assets)
                + (SELECT COALESCE(SUM(size), 0) FROM versions) <= ?6
            ON CONFLICT(id) DO UPDATE SET used_at = excluded.used_at`)
            .bind(id, kind, size, meta, Date.now(), StorageLimit).run()
        if (changes === 0) {throw new Failure(507, "The cloud storage is full")}
    }

    const pending = async (env: Env, id: string): Promise<AssetRow> => {
        const row = await env.DB.prepare("SELECT size, uploaded FROM assets WHERE id = ?").bind(id).first<AssetRow>()
        if (isNull(row)) {throw new Failure(404, "This upload was not announced")}
        if (row.uploaded === 1) {throw new Failure(409, "This file is stored already")}
        return row
    }

    const finish = async (env: Env, id: string, expected: number, stored: number): Promise<void> => {
        if (stored !== expected) {
            await env.FILES.delete(keyOf(id))
            throw new Failure(400, "The file arrived incomplete")
        }
        await env.DB.prepare("UPDATE assets SET uploaded = 1, used_at = ? WHERE id = ?").bind(Date.now(), id).run()
    }

    export const store = async (env: Env, id: string, request: Request): Promise<void> => {
        const {size} = await pending(env, id)
        if (isNull(request.body) || Number(request.headers.get("Content-Length")) !== size) {
            throw new Failure(400, "The file has the wrong size")
        }
        const object = await env.FILES.put(keyOf(id), request.body)
        await finish(env, id, size, object?.size ?? 0)
    }

    export const beginParts = async (env: Env, id: string): Promise<string> => {
        await pending(env, id)
        return (await env.FILES.createMultipartUpload(keyOf(id))).uploadId
    }

    export const storePart = async (env: Env, id: string, uploadId: string, part: number,
                                    request: Request): Promise<R2UploadedPart> => {
        const {size} = await pending(env, id)
        const length = Number(request.headers.get("Content-Length"))
        const validPart = Number.isInteger(part) && part > 0 && part <= Math.ceil(size / PartSize)
        if (isNull(request.body) || !validPart || !(length > 0 && length <= PartSize)) {
            throw new Failure(400, "The part has the wrong size")
        }
        return env.FILES.resumeMultipartUpload(keyOf(id), uploadId).uploadPart(part, request.body)
    }

    export const finishParts = async (env: Env, id: string, uploadId: string,
                                      parts: ReadonlyArray<R2UploadedPart>): Promise<void> => {
        const {size} = await pending(env, id)
        const object = await env.FILES.resumeMultipartUpload(keyOf(id), uploadId).complete([...parts])
        await finish(env, id, size, object.size)
    }

    export const read = async (env: Env, id: string): Promise<Response> => fileResponse(env, keyOf(id))

    export const fileResponse = async (env: Env, key: string): Promise<Response> => {
        const object = await env.FILES.get(key)
        if (isNull(object)) {throw new Failure(404, "This file is gone")}
        return new Response(object.body, {
            headers: {
                "Content-Type": "application/octet-stream",
                "Content-Length": String(object.size),
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "private, no-store"
            }
        })
    }

    export const cleanUp = async (env: Env): Promise<void> => {
        const unused = `used_at < ? AND NOT EXISTS (SELECT 1 FROM version_assets WHERE asset_id = assets.id)`
        const before = Date.now() - UnusedLifetime
        const {results} = await env.DB.prepare(`DELETE FROM assets WHERE id IN
            (SELECT id FROM assets WHERE ${unused} LIMIT 500) RETURNING id`).bind(before).all<{ id: string }>()
        if (results.length > 0) {await env.FILES.delete(results.map(({id}) => keyOf(id)))}
    }
}
