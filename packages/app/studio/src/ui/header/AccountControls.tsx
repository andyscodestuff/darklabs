import css from "./AccountControls.sass?inline"
import {Lifecycle, RuntimeNotifier} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {Promises} from "@opendaw/lib-runtime"
import {IconSymbol} from "@opendaw/studio-enums"
import {MenuItem} from "@opendaw/studio-core"
import {Button} from "@opendaw/plugin-ui"
import {CloudAccount} from "@/cloud/CloudAccount"
import {Icon} from "@/ui/components/Icon"
import {MenuButton} from "@/ui/components/MenuButton"
import {Dialogs} from "@/ui/components/dialogs"

const className = Html.adoptStyleSheet(css, "AccountControls")

type Construct = {
    lifecycle: Lifecycle
    account: CloudAccount
}

const login = (account: CloudAccount): void => {
    if (account.login()) {return}
    RuntimeNotifier.notify({message: "Your browser blocked the login window. Allow popups for this site.", icon: "Warning"})
}

const report = async (promise: Promise<void>, headline: string): Promise<void> => {
    const {status, error} = await Promises.tryCatch(promise)
    if (status === "rejected") {await Dialogs.info({headline, message: String(error)})}
}

const deleteAccount = async (account: CloudAccount): Promise<void> => {
    const approved = await Dialogs.approve({
        headline: "Delete my account",
        message: "This removes your Discord username and ID from Darklabs and logs you out.\nProjects in this browser stay. "
            + "Shared projects stay in the cloud, stop sharing them first if you don't want that.",
        approveText: "Delete",
        maxWidth: "24em"
    })
    if (approved) {await report(account.deleteAccount(), "Could not delete the account")}
}

export const AccountControls = ({lifecycle, account}: Construct) => {
    const name: HTMLElement = <span className="name"/>
    const loginButton: HTMLElement = (
        <Button lifecycle={lifecycle} className="pill" onClick={() => login(account)}
                appearance={{cursor: "pointer", tooltip: "Only for members of our Discord server"}}>
            <Icon symbol={IconSymbol.Discord}/> <span>Log in</span>
        </Button>
    )
    const userMenu: HTMLElement = (
        <MenuButton root={MenuItem.root().setRuntimeChildrenProcedure(parent => parent.addMenuItem(
            MenuItem.default({label: "Log out"})
                .setTriggerProcedure(() => report(account.logout(), "Could not log out")),
            MenuItem.default({label: "Delete my account...", separatorBefore: true})
                .setTriggerProcedure(() => deleteAccount(account))
        ))} className="pill">
            <Icon symbol={IconSymbol.Discord}/> {name}
        </MenuButton>
    )
    const element: HTMLElement = <div className={className}>{loginButton}{userMenu}</div>
    lifecycle.own(account.available.catchupAndSubscribe(owner =>
        element.classList.toggle("hidden", !owner.getValue())))
    lifecycle.own(account.user.catchupAndSubscribe(user => {
        name.textContent = user.mapOr(({username}) => username, "")
        loginButton.classList.toggle("hidden", user.nonEmpty())
        userMenu.classList.toggle("hidden", user.isEmpty())
    }))
    return element
}
