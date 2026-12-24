import css from "./ProjectTitle.sass?inline"
import {isDefined, Lifecycle, Terminator} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Events, Html} from "@opendaw/lib-dom"
import {ProjectMeta} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {Surface} from "@/ui/surface/Surface"

const className = Html.adoptStyleSheet(css, "ProjectTitle")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

export const ProjectTitle = ({lifecycle, service: {projectProfileService}}: Construct) => {
    const element: HTMLElement = <div className={className} title="Double-click to rename"/>
    const runtime = lifecycle.own(new Terminator())
    lifecycle.ownAll(
        Events.subscribeDblDwn(element, event => projectProfileService.getValue().ifSome(profile => {
            const name = profile.meta.name
            if (!isDefined(name)) {return}
            Surface.get(element).requestFloatingTextInput(event, name)
                .then(name => profile.updateMetaData("name", name))
        })),
        projectProfileService.catchupAndSubscribe(optProfile => {
            runtime.terminate()
            optProfile.match({
                none: () => {element.textContent = ""},
                some: profile => {
                    const observer = ({name}: ProjectMeta) => element.textContent = name
                    runtime.own(profile.subscribeMetaData(observer))
                    observer(profile.meta)
                }
            })
        })
    )
    return element
}
