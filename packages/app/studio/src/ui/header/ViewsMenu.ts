import {Objects} from "@opendaw/lib-std"
import {MenuItem} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {Workspace} from "@/ui/workspace/Workspace"
import {GlobalShortcuts} from "@/ui/shortcuts/GlobalShortcuts"

export namespace ViewsMenu {
    const ShortcutKeys: Record<Workspace.ScreenKeys, keyof typeof GlobalShortcuts> = {
        "dashboard": "workspace-screen-dashboard",
        "default": "workspace-screen-default",
        "mixer": "workspace-screen-mixer",
        "modulation": "workspace-screen-modulation",
        "midi-mapping": "workspace-screen-default",
        "piano": "workspace-screen-piano",
        "project": "workspace-screen-project",
        "layers": "workspace-screen-default",
        "tap": "workspace-screen-tap"
    }

    export const create = (service: StudioService): MenuItem => MenuItem.root()
        .setRuntimeChildrenProcedure(parent => parent.addMenuItem(...Objects.entries(Workspace.Default)
            .filter(([_, screen]: [Workspace.ScreenKeys, Workspace.Screen]) => screen.hidden !== true)
            .map(([key, {icon, name}]) => MenuItem.default({
                label: name, icon,
                checked: service.layout.screen.getValue() === key,
                shortcut: GlobalShortcuts[ShortcutKeys[key]].shortcut.format()
            }).setTriggerProcedure(() => {if (service.hasProfile) {service.switchScreen(key)}}))))
}
