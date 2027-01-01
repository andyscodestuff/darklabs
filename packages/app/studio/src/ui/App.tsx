import {isDefined, Terminator} from "@opendaw/lib-std"
import {createElement, Frag, PageFactory, RouteLocation, Router} from "@opendaw/lib-jsx"
import {WorkspacePage} from "@/ui/workspace/WorkspacePage.tsx"
import {StudioService} from "@/service/StudioService.ts"
import {ComponentsPage} from "@/ui/pages/ComponentsPage.tsx"
import {IconsPage} from "@/ui/pages/IconsPage.tsx"
import {AutomationPage} from "@/ui/pages/AutomationPage.tsx"
import {SampleUploadPage} from "@/ui/pages/SampleUploadPage.tsx"
import {Footer} from "@/ui/Footer"
import {RoomStatus} from "@/ui/RoomStatus"
import {ChatOverlay} from "@/ui/ChatOverlay"
import {ColorsPage} from "@/ui/pages/ColorsPage"
import {Header} from "@/ui/header/Header"
import {ErrorsPage} from "@/ui/pages/ErrorsPage.tsx"
import {ImprintPage} from "@/ui/pages/ImprintPage.tsx"
import {DocumentationPage} from "@/ui/pages/DocumentationPage"
import {GraphPage} from "@/ui/pages/GraphPage"
import {SignalGraphPage} from "@/ui/pages/SignalGraphPage"
import {OpenBundlePage} from "@/ui/pages/OpenBundlePage"
import {CommunityConnectPage, CommunityConnectRoute} from "@/ui/pages/CommunityConnectPage"
import {InvitePage} from "@/ui/pages/InvitePage"
import {OpenProjectPage} from "@/ui/pages/OpenProjectPage"
import {OpenTemplatePage} from "@/ui/pages/OpenTemplatePage"
import {DashboardPage} from "@/ui/pages/stats/DashboardPage"
import {PrivacyPage} from "@/ui/pages/PrivacyPage"
import {TermsPage} from "@/ui/pages/TermsPage"
import {ManifestoPage} from "@/ui/pages/ManifestoPage"
import {ChangelogPage} from "@/ui/pages/ChangelogPage"
import {PreferencesPage} from "@/ui/pages/PreferencesPage"
import {StoragePage} from "@/ui/pages/StoragePage"
import {SampleFormatsPage} from "@/ui/pages/SampleFormatsPage"
import {TestPage} from "@/ui/pages/TestPage"
import {JoinRoomPage} from "@/ui/pages/JoinRoomPage"
import {PerformancePage} from "@/ui/pages/PerformancePage"
import {SampleReadPage} from "@/ui/pages/SampleReadPage"
import {DemoModePage} from "@/ui/pages/DemoModePage"
import {TestingPage} from "@/ui/pages/TestingPage"
import {DemoModeRoute} from "@/service/StudioNavigation"
import {SampleEditorPage} from "@/ui/pages/SampleEditorPage"
import {SampleEditorRoute} from "@/service/SampleEditorService"
import {ContestPage} from "@/ui/pages/contest/ContestPage"
import {StudioFeatures} from "@/StudioFeatures"

const StandaloneRoutes: ReadonlySet<string> = new Set([SampleEditorRoute])

type StudioRoute = { path: string, factory: PageFactory<StudioService> }

const CommunityRoutes: ReadonlyArray<StudioRoute> = [
    {path: CommunityConnectRoute, factory: CommunityConnectPage},
    {path: "/contests/*", factory: ContestPage}
]

const InternalRoutes: ReadonlyArray<StudioRoute> = [
    {path: "/manifesto", factory: ManifestoPage},
    {path: "/icons", factory: IconsPage},
    {path: "/components", factory: ComponentsPage},
    {path: "/automation", factory: AutomationPage},
    {path: "/errors", factory: ErrorsPage},
    {path: "/upload", factory: SampleUploadPage},
    {path: "/colors", factory: ColorsPage},
    {path: "/graph", factory: GraphPage},
    {path: "/signal-graph", factory: SignalGraphPage},
    {path: "/stats", factory: DashboardPage},
    {path: "/test", factory: TestPage},
    {path: "/testing", factory: TestingPage},
    {path: "/performance", factory: PerformancePage},
    {path: "/performance/sample-read", factory: SampleReadPage}
]

export const App = (service: StudioService) => {
    const terminator = new Terminator()
    const favicon = document.querySelector<HTMLLinkElement>("link[rel='icon']")
    if (isDefined(favicon)) {
        terminator.own(service.roomAwareness.catchupAndSubscribe(owner =>
            favicon.href = isDefined(owner.getValue()) ? "/favicon-live.svg" : "/favicon.svg"))
    }
    const header: HTMLElement = <Header lifecycle={new Terminator()} service={service}/>
    const footer: HTMLElement = <Footer lifecycle={terminator} service={service}/>
    terminator.own(RouteLocation.get().catchupAndSubscribe(({path}) => {
        const standalone = StandaloneRoutes.has(path)
        header.classList.toggle("hidden", standalone || path === DemoModeRoute)
        footer.classList.toggle("hidden", standalone || path === DemoModeRoute)
    }))
    return (
        <Frag>
            <RoomStatus lifecycle={terminator} service={service}/>
            {header}
            <Router
                runtime={terminator}
                service={service}
                fallback={() => (
                    <div style={{flex: "1 0 0", display: "flex", justifyContent: "center", alignItems: "center"}}>
                        <span style={{fontSize: "50vmin"}}>404</span>
                    </div>
                )}
                routes={[
                    {path: "/", factory: WorkspacePage, reuse: true},
                    {path: "/create", factory: WorkspacePage, reuse: true},
                    {path: "/preferences", factory: PreferencesPage},
                    {path: "/storage", factory: StoragePage},
                    {path: "/storage/samples", factory: SampleFormatsPage},
                    {path: "/documentation", factory: DocumentationPage},
                    {path: "/imprint", factory: ImprintPage},
                    {path: "/privacy", factory: PrivacyPage},
                    {path: "/terms", factory: TermsPage},
                    {path: "/changelog", factory: ChangelogPage},
                    {path: "/open-bundle/*", factory: OpenBundlePage},
                    {path: "/open-project", factory: OpenProjectPage},
                    {path: "/invite", factory: InvitePage},
                    {path: "/open-template", factory: OpenTemplatePage},
                    {path: DemoModeRoute, factory: DemoModePage},
                    ...(StudioFeatures.sampleEditor ? [{path: SampleEditorRoute, factory: SampleEditorPage}] : []),
                    ...(StudioFeatures.liveRooms ? [{path: "/join/*", factory: JoinRoomPage}] : []),
                    ...(StudioFeatures.community ? CommunityRoutes : []),
                    ...(StudioFeatures.internalPages ? InternalRoutes : [])
                ]}
            />
            <ChatOverlay lifecycle={terminator} service={service}/>
            {footer}
        </Frag>
    )
}