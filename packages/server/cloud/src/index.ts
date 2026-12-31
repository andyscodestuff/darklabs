import {Cloud} from "./Cloud"
import type {Env} from "./Env"

export const onRequest: PagesFunction<Env> = ({request, env}) =>
    Cloud.handle(request, env, (url, init) => fetch(url, init))
