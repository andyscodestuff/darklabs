import css from "./SaveControls.sass?inline"
import {Lifecycle, Option, Terminator} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {Runtime} from "@opendaw/lib-runtime"
import {IconSymbol} from "@opendaw/studio-enums"
import {MenuItem, ProjectProfile} from "@opendaw/studio-core"
import {Button} from "@opendaw/plugin-ui"
import {StudioService} from "@/service/StudioService"
import {Icon} from "@/ui/components/Icon"
import {MenuButton} from "@/ui/components/MenuButton"
import {ShortcutTooltip} from "@/ui/shortcuts/ShortcutTooltip"
import {ShareControls} from "@/ui/header/ShareControls"
import {GlobalShortcuts} from "@/ui/shortcuts/GlobalShortcuts"

const className = Html.adoptStyleSheet(css, "SaveControls")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

const formatDate = (iso: string): string => {
    const date = new Date(iso)
    const time = date.toLocaleTimeString("en-US", {hour: "2-digit", minute: "2-digit"})
    return date.toDateString() === new Date().toDateString()
        ? `Today, ${time}`
        : date.toLocaleDateString("en-US", {month: "short", day: "2-digit", year: "numeric"})
}

export const SaveControls = ({lifecycle, service}: Construct) => {
    const {projectProfileService} = service
    const label: HTMLElement = <span/>
    const date: HTMLElement = <strong/>
    const saveButton: HTMLElement = (
        <Button lifecycle={lifecycle}
                className="pill"
                onClick={() => projectProfileService.save().finally(update)}
                appearance={{
                    cursor: "pointer", tooltip: ShortcutTooltip.create("Save", GlobalShortcuts["project-save"].shortcut)
                }}>
            <Icon symbol={IconSymbol.CloudFolder}/> <span>Save</span>
        </Button>
    )
    const show = (profile: Option<ProjectProfile>): void => profile.ifSome(profile => {
        const saved = profile.saved()
        label.textContent = saved ? "Last Saved" : "New project"
        date.textContent = saved ? formatDate(profile.meta.modified) : "Not saved yet"
        saveButton.classList.toggle("dimmed", saved && !profile.hasUnsavedChanges())
    })
    const update = () => show(projectProfileService.getValue())
    const runtime = lifecycle.own(new Terminator())
    lifecycle.own(projectProfileService.catchupAndSubscribe(optProfile => {
        runtime.terminate()
        optProfile.ifSome(() => runtime.own(Runtime.scheduleInterval(update, 1000)))
        update()
    }))
    return (
        <div className={className}>
            <div className="status">{label}{date}</div>
            {saveButton}
            <ShareControls lifecycle={lifecycle} service={service}/>
            <MenuButton root={MenuItem.root().setRuntimeChildrenProcedure(parent => parent.addMenuItem(
                MenuItem.default({label: "Mixdown..."}).setTriggerProcedure(() => service.exportMixdown()),
                MenuItem.default({label: "Stems..."}).setTriggerProcedure(() => service.exportStems()),
                MenuItem.default({label: "DAWproject..."}).setTriggerProcedure(() => service.exportDawproject()),
                MenuItem.default({label: "Project File..."}).setTriggerProcedure(() => service.exportBundle())
            ))} className="pill primary">
                <Icon symbol={IconSymbol.Share}/> <span>Export</span>
            </MenuButton>
        </div>
    )
}
