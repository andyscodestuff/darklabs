import {Exec, Option, TimeSpan, UUID} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {IconSymbol} from "@opendaw/studio-enums"
import {ProjectPaths, ProjectProfile, Workers} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {CloudLink} from "@/cloud/CloudLink"
import {Surface} from "@/ui/surface/Surface"

// solo projects exist in this browser only, so saving one suggests a backup from time to time
export class ExportReminder {
    static readonly Pause = TimeSpan.days(7)

    static #pathOf(uuid: UUID.Bytes): string {return `${ProjectPaths.projectFolder(uuid)}/backup.json`}

    readonly #service: StudioService

    constructor(service: StudioService) {
        this.#service = service
        const {projectProfileService} = service
        projectProfileService.subscribeStored(profile => this.#attempt(() => this.#remind(profile)))
        projectProfileService.subscribeExported(profile => this.#attempt(() => this.#pause(profile)))
    }

    async #attempt(task: () => Promise<void>): Promise<void> {
        const {status, error} = await Promises.tryCatch(task())
        if (status === "rejected") {console.warn("export reminder", error)}
    }

    async #remind(profile: ProjectProfile): Promise<void> {
        const {uuid, meta: {name}} = profile
        if (this.#service.cloudProjects.sharing.getValue() || (await CloudLink.read(uuid)).nonEmpty()) {return}
        const last = await this.#readTime(uuid)
        if (last.mapOr(time => Date.now() - time < ExportReminder.Pause.millis(), false)) {return}
        await this.#pause(profile)
        const run: Exec = () => {
            const isOpen = this.#service.projectProfileService.getValue()
                .mapOr(open => UUID.equals(open.uuid, uuid), false)
            if (isOpen) {this.#service.exportBundle()}
        }
        Surface.get().toast(`"${name}" is only saved in this browser. Export a backup?`,
            IconSymbol.Info, {label: "Export", run})
    }

    async #pause({uuid}: ProjectProfile): Promise<void> {
        // an exported project that was never saved has no folder yet
        if (!await Workers.Opfs.exists(ProjectPaths.projectFile(uuid))) {return}
        await Workers.Opfs.write(ExportReminder.#pathOf(uuid), new TextEncoder().encode(JSON.stringify({time: Date.now()})))
    }

    async #readTime(uuid: UUID.Bytes): Promise<Option<number>> {
        const path = ExportReminder.#pathOf(uuid)
        if (!await Workers.Opfs.exists(path)) {return Option.None}
        const {time}: { time?: number } = JSON.parse(new TextDecoder().decode(await Workers.Opfs.read(path)))
        return Option.wrap(time)
    }
}
