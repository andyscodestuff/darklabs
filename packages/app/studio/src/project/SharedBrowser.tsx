import css from "./ProjectBrowser.sass?inline"
import {DefaultObservableValue, isAbsent, isDefined, Lifecycle, TimeSpan} from "@opendaw/lib-std"
import {Await, createElement, DomElement, Frag, Group, replaceChildren} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {IconSymbol} from "@opendaw/studio-enums"
import {ContextMenu, MenuItem} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {CloudApi, CloudProject} from "@/cloud/CloudApi"
import {Icon} from "@/ui/components/Icon"
import {SearchInput} from "@/ui/components/SearchInput"
import {ThreeDots} from "@/ui/spinner/ThreeDots"
import {installScrollbars} from "@/ui/components/Scrollbars"

const className = Html.adoptStyleSheet(css, "SharedBrowser")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

export const SharedBrowser = ({lifecycle, service}: Construct) => {
    const {cloudAccount, cloudProjects} = service
    const filter = new DefaultObservableValue("")
    const describe = ({savedAt, savedBy, editor, deletesAt, restorableUntil}: CloudProject): string => {
        const relative = (time: number) => TimeSpan.millis(time - Date.now()).toUnitString()
        if (isDefined(restorableUntil)) {return "deleted, click to restore"}
        if (isDefined(editor)) {return `${editor} is editing`}
        if (isDefined(deletesAt)) {return `unused, gets deleted ${relative(deletesAt)}`}
        return `${savedBy ?? "deleted user"}, ${relative(savedAt)}`
    }
    const createRow = (project: CloudProject): HTMLElement => {
        const {id, meta: {name}, members, deletesAt, restorableUntil} = project
        const isDeleted = isDefined(restorableUntil)
        const icon: DomElement = isDeleted ? <div/> : <Icon symbol={IconSymbol.Delete} className="delete-icon"/>
        if (!isDeleted) {icon.onclick = () => cloudProjects.stopSharing(id, name, members)}
        return (
            <Group onInit={element => lifecycle.own(filter.catchupAndSubscribe(owner =>
                element.classList.toggle("hidden", !name.toLowerCase().includes(owner.getValue().toLowerCase()))))}>
                <div className="labels"
                     onclick={() => cloudProjects.openShared(project)}
                     onInit={element => lifecycle.own(ContextMenu.subscribe(element, collector => collector.addItems(...(isDeleted ? [] : [
                         MenuItem.default({label: "Keep for another 30 days", hidden: isAbsent(deletesAt)})
                             .setTriggerProcedure(() => cloudProjects.keep(id, name)),
                         MenuItem.default({label: "Invite..."})
                             .setTriggerProcedure(() => cloudProjects.invite(id, name)),
                         MenuItem.default({label: "Members..."})
                             .setTriggerProcedure(() => cloudProjects.showMembers(id)),
                         MenuItem.default({label: "Versions..."})
                             .setTriggerProcedure(() => cloudProjects.browseVersions(id, name))]))))}>
                    <div className="name">{name}</div>
                    <div className="time">{describe(project)}</div>
                </div>
                {icon}
            </Group>
        )
    }
    const createList = (): HTMLElement => (
        <Await factory={() => CloudApi.listProjects()}
               loading={() => (<div className="loader"><ThreeDots/></div>)}
               failure={({reason, retry}) => (
                   <div className="error" onclick={retry}>
                       {reason instanceof Error ? reason.message : String(reason)}. Click to try again.
                   </div>
               )}
               repeat={exec => lifecycle.own(cloudProjects.subscribe(exec))}
               success={projects => (
                   <Frag>
                       <div className="content">
                           <div className="list" onConnect={list => lifecycle.own(installScrollbars(list))}>
                               {projects.length === 0
                                   ? <div className="note">Nothing shared yet. Open a project and hit Share.</div>
                                   : projects.map(createRow)}
                           </div>
                       </div>
                   </Frag>
               )}/>
    )
    return (
        <div className={className}>
            <div className="filter">
                <SearchInput lifecycle={lifecycle} model={filter} style={{gridColumn: "1 / -1"}}/>
            </div>
            <header>
                <div className="name">Name</div>
                <div className="time">Last save</div>
                <div/>
            </header>
            <div className="listing" onInit={element => lifecycle.own(cloudAccount.user.catchupAndSubscribe(user =>
                replaceChildren(element, user.nonEmpty()
                    ? createList()
                    : <div className="note login" onclick={() => cloudAccount.login()}>
                        Log in with Discord to see your shared projects.
                    </div>)))}/>
        </div>
    )
}
