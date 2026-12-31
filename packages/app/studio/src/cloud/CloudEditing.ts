import {DefaultObservableValue, isNull, MutableObservableOption, MutableObservableValue, Nullable, UUID} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {CloudApi, CloudEditor} from "@/cloud/CloudApi"

// one browser tab edits a shared project at a time
export class CloudEditing {
    // whether this tab is the one that edits
    readonly active: MutableObservableValue<boolean> = new DefaultObservableValue(false)
    readonly lost: MutableObservableOption<CloudEditor> = new MutableObservableOption<CloudEditor>()

    readonly #client: UUID.String
    readonly #held: MutableObservableOption<UUID.String>
    readonly #requests: { last: Promise<unknown> }

    constructor() {
        this.#client = UUID.toString(UUID.generate())
        this.#held = new MutableObservableOption<UUID.String>()
        this.#requests = {last: Promise.resolve()}
        setInterval(() => this.#sendSign(), 60_000)
        window.addEventListener("pagehide", () => this.release())
        // a page that comes back from the browser's cache edits on
        window.addEventListener("pageshow", ({persisted}) => {if (persisted) {this.#sendSign()}})
    }

    holds(id: UUID.String): boolean {return this.#held.mapOr(held => held === id, false)}

    // null when this tab edits now, otherwise who does
    async hold(id: UUID.String, takeOver: boolean = false): Promise<Nullable<CloudEditor>> {
        const editor = await this.#enqueue(() => CloudApi.holdEditor(id, this.#client, takeOver))
        if (isNull(editor)) {
            if (!this.holds(id)) {this.release()}
            this.#held.wrap(id)
            this.active.setValue(true)
        }
        return editor
    }

    release(): void {
        if (this.#held.isEmpty()) {return}
        const id = this.#held.unwrap()
        this.#forget()
        this.#enqueue(() => CloudApi.releaseEditor(id, this.#client)).catch(error => console.warn(error))
    }

    #forget(): void {
        this.#held.clear()
        this.active.setValue(false)
    }

    async #sendSign(): Promise<void> {
        if (this.#held.isEmpty()) {return}
        const id = this.#held.unwrap()
        const {status, value: editor, error} = await Promises.tryCatch(
            this.#enqueue(() => CloudApi.holdEditor(id, this.#client, false)))
        if (status === "rejected") {
            console.warn(error)
            return
        }
        if (isNull(editor)) {
            if (!this.holds(id)) {this.#enqueue(() => CloudApi.releaseEditor(id, this.#client)).catch(error => console.warn(error))}
        } else if (this.holds(id)) {
            this.#forget()
            this.lost.wrap(editor)
        }
    }

    // in order, a release must not overtake the request it ends
    #enqueue<T>(request: () => Promise<T>): Promise<T> {
        const result = this.#requests.last.then(request)
        this.#requests.last = result.catch(() => {})
        return result
    }
}
