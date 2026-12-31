import {createElement, PageContext, PageFactory, RouteLocation} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService"

export const InvitePage: PageFactory<StudioService> = ({service}: PageContext<StudioService>) => {
    const code = location.hash.substring(1)
    queueMicrotask(() => {
        RouteLocation.get().replaceWith("/")
        service.cloudProjects.acceptInvite(code)
    })
    return <div/>
}
