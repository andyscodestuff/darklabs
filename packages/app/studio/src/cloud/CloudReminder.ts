import {isAbsent, isDefined, tryCatch} from "@opendaw/lib-std"
import {RouteLocation} from "@opendaw/lib-jsx"
import {Promises} from "@opendaw/lib-runtime"
import {Dialogs} from "@/ui/components/dialogs"
import {StudioService} from "@/service/StudioService"
import {CloudApi, CloudProject} from "@/cloud/CloudApi"
import {CloudProjects} from "@/cloud/CloudProjects"

// asks on the home screen, once a day, what to do with shared projects nobody uses
export class CloudReminder {
    static readonly StorageKey = "darklabs-unused-asked"

    readonly #service: StudioService
    readonly #projects: CloudProjects

    constructor(service: StudioService, projects: CloudProjects) {
        this.#service = service
        this.#projects = projects
        service.cloudAccount.user.subscribe(user => {if (user.nonEmpty()) {this.#ask()}})
    }

    async #ask(): Promise<void> {
        const today = new Date().toDateString()
        const {status, value: asked} = tryCatch(() => localStorage.getItem(CloudReminder.StorageKey))
        if (!this.#isHome() || (status === "success" && asked === today)) {return}
        const listed = await Promises.tryCatch(CloudApi.listProjects())
        if (listed.status === "rejected") {
            console.warn(listed.error)
            return
        }
        const unused = listed.value.filter(({deletesAt}) => isDefined(deletesAt))
        if (unused.length === 0 || !this.#isHome()) {return}
        tryCatch(() => localStorage.setItem(CloudReminder.StorageKey, today))
        for (const project of unused) {
            if (!await this.#askFor(project)) {return}
        }
    }

    // false when it leads into a project
    async #askFor(project: CloudProject): Promise<boolean> {
        const {id, meta: {name}, deletesAt} = project
        if (isAbsent(deletesAt)) {return true}
        const date = new Intl.DateTimeFormat("en-US", {dateStyle: "long"}).format(deletesAt)
        const choice = await Dialogs.choose<"open" | "keep">({
            headline: "Still Using This?",
            message: `Nobody saved "${name}" for a while. It gets deleted from the cloud on ${date}.\n`
                + "Open it to export it, or keep it for another 30 days.",
            choices: [{text: "Open", value: "open"}, {text: "Keep", value: "keep"}]
        })
        if (choice.isEmpty()) {return true}
        if (choice.unwrap() === "keep") {
            await this.#projects.keep(id, name)
            return true
        }
        await this.#projects.openShared(project)
        return false
    }

    #isHome(): boolean {
        return RouteLocation.get().path === "/" && this.#service.projectProfileService.getValue().isEmpty()
    }
}
