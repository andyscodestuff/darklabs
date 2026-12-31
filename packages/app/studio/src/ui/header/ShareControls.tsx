import css from "./ShareControls.sass?inline"
import {Errors, Lifecycle, RuntimeNotifier, UUID} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {Promises} from "@opendaw/lib-runtime"
import {IconSymbol} from "@opendaw/studio-enums"
import {MenuItem} from "@opendaw/studio-core"
import {Button} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {CloudApi} from "@/cloud/CloudApi"
import {Icon} from "@/ui/components/Icon"
import {MenuButton} from "@/ui/components/MenuButton"

const className = Html.adoptStyleSheet(css, "ShareControls")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

const stopSharing = async ({cloudProjects}: StudioService, id: UUID.String, name: string): Promise<void> => {
    const {status, value: projects, error} = await Promises.tryCatch(CloudApi.listProjects())
    if (status === "rejected") {
        await RuntimeNotifier.info({headline: "Could not stop sharing", message: Errors.toString(error)})
        return
    }
    await cloudProjects.stopSharing(id, name, projects.find(project => project.id === id)?.members ?? 1)
}

export const ShareControls = ({lifecycle, service}: Construct) => {
    const {cloudAccount, cloudProjects, projectProfileService} = service
    const label: HTMLElement = <span/>
    const shareButton: HTMLElement = (
        <Button lifecycle={lifecycle} className="pill" onClick={() => cloudProjects.share()}
                appearance={{cursor: "pointer", tooltip: "Put this project in the cloud"}}>
            <Icon symbol={IconSymbol.UserFolder}/> <span>Share</span>
        </Button>
    )
    const sharedMenu: HTMLElement = (
        <MenuButton root={MenuItem.root().setRuntimeChildrenProcedure(parent =>
            projectProfileService.getValue().ifSome(({uuid, meta: {name}}) => parent.addMenuItem(
                MenuItem.default({label: "Versions..."})
                    .setTriggerProcedure(() => cloudProjects.browseVersions(UUID.toString(uuid), name)),
                MenuItem.default({label: "Stop sharing...", separatorBefore: true})
                    .setTriggerProcedure(() => stopSharing(service, UUID.toString(uuid), name))
            )))} className="pill">
            <Icon symbol={IconSymbol.UserFolder}/> {label}
        </MenuButton>
    )
    const element: HTMLElement = <div className={className}>{shareButton}{sharedMenu}</div>
    const update = () => {
        const shared = cloudProjects.shared.getValue()
        element.classList.toggle("hidden", !cloudAccount.available.getValue())
        shareButton.classList.toggle("hidden", shared)
        sharedMenu.classList.toggle("hidden", !shared)
        label.textContent = cloudProjects.uploading.getValue() ? "Uploading..." : "Shared"
    }
    lifecycle.ownAll(
        cloudAccount.available.subscribe(update),
        cloudProjects.shared.subscribe(update),
        cloudProjects.uploading.subscribe(update)
    )
    update()
    return element
}
