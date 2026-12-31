import css from "./InvitePage.sass?inline"
import {createElement, PageContext, PageFactory} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {StudioService} from "@/service/StudioService"

const className = Html.adoptStyleSheet(css, "InvitePage")

export const InvitePage: PageFactory<StudioService> = ({service}: PageContext<StudioService>) => {
    const link = location.hash
    // after the page is in place
    setTimeout(() => service.cloudProjects.acceptInvite(link))
    return <div className={className}>Opening the invite...</div>
}
