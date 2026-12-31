import {
    DefaultObservableValue, isNotNull, isNull, MutableObservableValue, RuntimeNotifier, TimeSpan
} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {ProjectProfile} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {CloudProjects} from "@/cloud/CloudProjects"

// saves a shared project for somebody who walked away, then lets the others edit
export class CloudIdle {
    static readonly SaveAfter = TimeSpan.minutes(2)
    static readonly FreeAfter = TimeSpan.minutes(5)

    readonly away: MutableObservableValue<boolean> = new DefaultObservableValue(false)

    readonly #service: StudioService
    readonly #projects: CloudProjects
    readonly #state: { lastInput: number, busy: boolean }

    constructor(service: StudioService, projects: CloudProjects) {
        this.#service = service
        this.#projects = projects
        this.#state = {lastInput: Date.now(), busy: false}
        const onInput = () => this.#onInput()
        const events = ["pointerdown", "pointermove", "keydown", "wheel"]
        events.forEach(type => window.addEventListener(type, onInput, {capture: true, passive: true}))
        service.projectProfileService.subscribe(() => this.away.setValue(false))
        setInterval(() => this.#check(), 15_000)
    }

    async #check(): Promise<void> {
        const {engine: {isPlaying, isRecording, isCountingIn}, projectProfileService} = this.#service
        if (isPlaying.getValue() || isRecording.getValue() || isCountingIn.getValue()) {
            this.#state.lastInput = Date.now()
            return
        }
        const {lastInput, busy} = this.#state
        const idle = Date.now() - lastInput
        const optProfile = projectProfileService.getValue()
        if (busy || idle < CloudIdle.SaveAfter.millis() || optProfile.isEmpty()
            || !this.#projects.editing.active.getValue()) {return}
        this.#state.busy = true
        const {status, value: stored, error} = await Promises.tryCatch(this.#save(optProfile.unwrap()))
        this.#state.busy = false
        if (status === "rejected") {
            console.warn(error)
            return
        }
        if (!stored || idle < CloudIdle.FreeAfter.millis() || this.#state.lastInput !== lastInput) {return}
        this.away.setValue(true)
        this.#projects.editing.release()
    }

    async #save(profile: ProjectProfile): Promise<boolean> {
        if (profile.hasUnsavedChanges()) {await this.#service.projectProfileService.save()}
        return this.#projects.isUploaded(profile)
    }

    #onInput(): void {
        this.#state.lastInput = Date.now()
        if (!this.away.getValue()) {return}
        this.away.setValue(false)
        this.#service.projectProfileService.getValue().ifSome(profile => this.#resume(profile))
    }

    async #resume(profile: ProjectProfile): Promise<void> {
        const {status, value, error} = await Promises.tryCatch(this.#projects.resume(profile))
        if (status === "rejected") {
            console.warn(error)
            RuntimeNotifier.notify({message: "The cloud can't be reached. Saves stay in this browser for now.", icon: "Warning"})
            return
        }
        const {editor, newerBy} = value
        if (isNotNull(editor)) {
            RuntimeNotifier.notify({
                message: `${editor.username} took over while you were away. Saves stay in this browser for now.`, icon: "Warning"
            })
            return
        }
        if (isNull(newerBy)) {return}
        const approved = await RuntimeNotifier.approve({
            headline: "There Is A Newer Version",
            message: `${newerBy} saved "${profile.meta.name}" while you were away.`,
            approveText: "Open it"
        })
        if (approved) {await this.#projects.open(profile.uuid, profile.meta, true)}
    }
}
