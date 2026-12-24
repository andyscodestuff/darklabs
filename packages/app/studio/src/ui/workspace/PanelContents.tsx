import {Lifecycle, Maps, Notifier, Observer, Subscription} from "@opendaw/lib-std"
import {JsxValue} from "@opendaw/lib-jsx"
import {PanelType} from "@/ui/workspace/PanelType.ts"
import {PanelContent} from "@/ui/workspace/PanelContent.tsx"
import {Workspace} from "./Workspace"

export interface PanelContentFactory {
    create(lifecycle: Lifecycle, type: PanelType): JsxValue
}

// opening one closes the others of its group
const ExclusivePanels: ReadonlyArray<ReadonlyArray<PanelType>> = [
    [PanelType.DevicePanel, PanelType.ContentEditor],
    [PanelType.Notepad, PanelType.BrowserPanel]
]

export class PanelContents {
    readonly #factory: PanelContentFactory
    readonly #contents: Map<PanelType, PanelContent>
    readonly #changed: Notifier<PanelType>

    constructor(factory: PanelContentFactory) {
        this.#factory = factory
        this.#contents = new Map()
        this.#changed = new Notifier<PanelType>()
    }

    isClosed(content: Workspace.Content): boolean {
        return content.type === "panel" && (content.isMinimized || this.getByType(content.panelType).isPopout)
    }

    getByType(panelType: PanelType): PanelContent {
        return Maps.createIfAbsent(this.#contents, panelType, panelType =>
            new PanelContent(this.#factory, panelType, () => this.#onChange(panelType)))
    }

    showIfAvailable(panelType: PanelType): void {
        const content: PanelContent = this.getByType(panelType)
        content.panelState.ifSome(state => {
            if (content.isPopout) {
                content.focusPopout()
            } else if (state.isMinimized) {
                content.toggleMinimize()
            }
        })
    }

    toggle(panelType: PanelType): void {
        const content = this.getByType(panelType)
        if (content.isPopout) {content.focusPopout()} else {content.toggleMinimize()}
    }

    subscribe(observer: Observer<PanelType>): Subscription {return this.#changed.subscribe(observer)}

    releasePopouts(): void {this.#contents.forEach(content => content.releasePopout())}

    get factory(): PanelContentFactory {return this.#factory}

    #onChange(panelType: PanelType): void {
        if (this.getByType(panelType).isVisible) {
            ExclusivePanels.filter(group => group.includes(panelType)).flat()
                .filter(other => other !== panelType)
                .map(other => this.getByType(other))
                .filter(content => content.isVisible && !content.isPopout)
                .forEach(content => content.toggleMinimize())
        }
        this.#changed.notify(panelType)
    }
}