import css from "./MembersDialog.sass?inline"
import {createElement, Frag} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {EmptyExec, Func, Terminator} from "@opendaw/lib-std"
import {Button} from "@opendaw/plugin-ui"
import {Dialogs} from "@/ui/components/dialogs"
import {CloudMember} from "@/cloud/CloudApi"

const className = Html.adoptStyleSheet(css, "MembersDialog")

export namespace MembersDialog {
    // remove resolves to whether the member is gone
    export const show = async (members: ReadonlyArray<CloudMember>,
                               remove: Func<CloudMember, Promise<boolean>>): Promise<void> => {
        const lifecycle = new Terminator()
        const youOwn = members.some(({isOwner, isYou}) => isOwner && isYou)
        const createRow = (member: CloudMember) => {
            const {username, isOwner, isYou} = member
            const name: HTMLElement = <div className="name">{username}{isYou ? " (you)" : ""}</div>
            const role: HTMLElement = <div>{isOwner ? "Owner" : "Can edit"}</div>
            const action: HTMLElement = (
                <div>{youOwn && !isYou ? (
                    <Button lifecycle={lifecycle} appearance={{framed: true}} onClick={async () => {
                        if (await remove(member)) {[name, role, action].forEach(element => element.remove())}
                    }}><span>Remove</span></Button>
                ) : null}</div>
            )
            return <Frag>{name}{role}{action}</Frag>
        }
        await Dialogs.show({
            headline: "Members",
            content: <div className={className}>{members.map(createRow)}</div>
        }).catch(EmptyExec)
        lifecycle.terminate()
    }
}
