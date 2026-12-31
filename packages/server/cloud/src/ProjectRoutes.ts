import {isDefined, Option} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {Assets} from "./Assets"
import {CleanUp} from "./CleanUp"
import type {DiscordUser} from "./Discord"
import type {Env} from "./Env"
import {Editors} from "./Editors"
import {Failure} from "./Failure"
import {Invites} from "./Invites"
import {Members} from "./Members"
import {Projects} from "./Projects"

export namespace ProjectRoutes {
    const Id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    const AssetCountLimit = 5000

    const json = (body: unknown): Option<Response> =>
        Option.wrap(Response.json(body, {headers: {"Cache-Control": "no-store"}}))

    const readJson = async <T>(request: Request): Promise<Partial<T>> => {
        const {status, value} = await Promises.tryCatch(request.json<Partial<T>>())
        if (status === "rejected" || !isDefined(value)) {throw new Failure(400, "The request is not readable")}
        return value
    }

    const requireId = (value: unknown): string => {
        if (typeof value === "string" && Id.test(value)) {return value}
        throw new Failure(400, "This is not an id")
    }

    const requireIds = (values: unknown): ReadonlyArray<string> => {
        if (Array.isArray(values) && values.length <= AssetCountLimit) {return values.map(requireId)}
        throw new Failure(400, "This is not a list of ids")
    }

    const requireNumber = (value: unknown): number => {
        if (typeof value === "number" && Number.isInteger(value) && value >= 0) {return value}
        throw new Failure(400, "This is not a number")
    }

    const storeVersion = async (request: Request, env: Env, projectId: string, userId: string): Promise<Option<Response>> => {
        const {status, value: form} = await Promises.tryCatch(request.formData())
        if (status === "rejected") {throw new Failure(400, "The request is not readable")}
        const info = form.get("info")
        const file: unknown = form.get("file")
        if (typeof info !== "string" || !(file instanceof Blob)) {throw new Failure(400, "The project is missing")}
        const {base, assets, meta} = await readJson<{ base: number, assets: ReadonlyArray<string>, meta: object }>(
            new Request(request.url, {method: "POST", body: info}))
        if (typeof meta !== "object") {throw new Failure(400, "The project has no description")}
        return json({
            version: await Projects.store(env, {
                projectId, userId, base: requireNumber(base), assets: requireIds(assets),
                meta: JSON.stringify(meta), file: await file.arrayBuffer()
            })
        })
    }

    const assetRoute = async (request: Request, url: URL, env: Env, path: ReadonlyArray<string>): Promise<Option<Response>> => {
        const [first, action, part] = path
        if (request.method === "POST" && first === "missing") {
            const {ids} = await readJson<{ ids: ReadonlyArray<string> }>(request)
            return json({missing: await Assets.missing(env, requireIds(ids))})
        }
        const id = requireId(first)
        const uploadId = url.searchParams.get("upload") ?? ""
        switch (`${request.method} ${action ?? ""}`) {
            case "POST ": {
                const {kind, size, meta} = await readJson<{ kind: string, size: number, meta: object }>(request)
                await Assets.reserve(env, {id, kind: String(kind), size: requireNumber(size), meta: JSON.stringify(meta ?? {})})
                return json({partSize: Assets.PartSize})
            }
            case "PUT ":
                await Assets.store(env, id, request)
                return json({})
            case "POST parts": return json({uploadId: await Assets.beginParts(env, id)})
            case "PUT parts": return json(await Assets.storePart(env, id, uploadId, Number(part), request))
            case "POST complete": {
                const {parts} = await readJson<{ parts: ReadonlyArray<R2UploadedPart> }>(request)
                await Assets.finishParts(env, id, uploadId, parts ?? [])
                return json({})
            }
            default: return Option.None
        }
    }

    const projectRoute = async (request: Request, env: Env, userId: string,
                                path: ReadonlyArray<string>): Promise<Option<Response>> => {
        const [first, action, number, file] = path
        if (!isDefined(first)) {
            return request.method === "GET" ? json({projects: await Projects.list(env, userId)}) : Option.None
        }
        const id = requireId(first)
        if (request.method === "POST" && action === "versions") {return storeVersion(request, env, id, userId)}
        if (request.method === "POST" && action === "restore") {
            await CleanUp.restore(env, id, userId)
            return json({})
        }
        await Projects.requireMember(env, id, userId)
        if (request.method === "DELETE" && !isDefined(action)) {
            await Projects.leave(env, id, userId)
            return json({})
        }
        switch (`${request.method} ${action ?? ""}`) {
            case "POST invites": return json({code: await Invites.link(env, id)})
            case "DELETE invites":
                await Invites.reset(env, id)
                return json({})
            case "POST keep":
                await CleanUp.keep(env, id)
                return json({})
            case "GET members": return json({members: await Members.list(env, id, userId)})
            case "DELETE members":
                await Members.removeOther(env, id, userId, number ?? "")
                return json({})
            case "PUT editor": {
                const {client, takeOver} = await readJson<{ client: string, takeOver: boolean }>(request)
                return json({editor: await Editors.hold(env, id, userId, requireId(client), takeOver === true)})
            }
            case "DELETE editor":
                await Editors.release(env, id, requireId(number))
                return json({})
        }
        if (request.method !== "GET") {return Option.None}
        if (action === "assets") {return Option.wrap(await Projects.readAsset(env, id, requireId(number)))}
        if (action !== "versions") {return Option.None}
        if (!isDefined(number)) {return json({versions: await Projects.versions(env, id)})}
        const version = number === "latest" ? await Projects.latest(env, id) : requireNumber(Number(number))
        return file === "file"
            ? Option.wrap(await Projects.readFile(env, id, version))
            : json(await Projects.version(env, id, version))
    }

    export const handle = async (request: Request, url: URL, env: Env, {id: userId}: DiscordUser): Promise<Option<Response>> => {
        const [, , area, ...path] = url.pathname.split("/")
        switch (area) {
            case "projects": return projectRoute(request, env, userId, path)
            case "invites": return request.method === "POST"
                ? json({id: await Invites.accept(env, path[0] ?? "", userId)})
                : Option.None
            case "assets": return assetRoute(request, url, env, path)
            default: return Option.None
        }
    }
}
