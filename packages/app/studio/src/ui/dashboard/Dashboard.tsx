import css from "./Dashboard.sass?inline"
import {Lifecycle} from "@opendaw/lib-std"
import {createElement, Frag} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService.ts"
import {Html} from "@opendaw/lib-dom"
import {Resources} from "@/ui/dashboard/Resources"
import {IntroTiles} from "@/ui/dashboard/IntroTiles"
import {ActionButtons} from "@/ui/dashboard/ActionButtons"
import {Sponsors} from "@/ui/dashboard/Sponsors"
import {Contributors} from "@/ui/dashboard/Contributors"
import {SampleProviders} from "@/ui/dashboard/SampleProviders"
import {HelpFeedback} from "@/ui/dashboard/HelpFeedback"
import {Links} from "@/ui/dashboard/Links"
import {ScrollFade} from "@/ui/components/ScrollFade"
import {installScrollbars} from "@/ui/components/Scrollbars"
import {CommunityPanel} from "@/ui/dashboard/CommunityPanel"
import {StudioFeatures} from "@/StudioFeatures"

const className = Html.adoptStyleSheet(css, "Dashboard")

type Construct = {
    lifecycle: Lifecycle
    service: StudioService
}

export const Dashboard = ({lifecycle, service}: Construct) => (
    <div className={className}>
        <div className="scroll" onInit={scroll => ScrollFade.install(lifecycle, scroll)}
             onConnect={scroll => lifecycle.own(installScrollbars(scroll, {autoHide: false}))}>
            <div className="intro">
                <header className="hero">
                    <h1>DARKLABS <span className="byline">by Dark Matter</span></h1>
                    <div className="tagline">Open-source alternative to Bandlab</div>
                </header>
                <ActionButtons lifecycle={lifecycle} service={service}/>
            </div>
            <div className={Html.buildClassList("main", !StudioFeatures.community && "single")}>
                <div className="panel">
                    <div className="work">
                        <Resources lifecycle={lifecycle} service={service}/>
                    </div>
                    {StudioFeatures.community && (
                        <div className="people">
                            <Contributors/>
                            <Sponsors/>
                        </div>
                    )}
                </div>
                {StudioFeatures.community && (
                    <div className="panel">
                        <CommunityPanel lifecycle={lifecycle} service={service}/>
                    </div>
                )}
            </div>
            {StudioFeatures.community && (
                <Frag>
                    <IntroTiles/>
                    <div className="rail">
                        <div className="column"><HelpFeedback/></div>
                        <div className="column"><Links/></div>
                        <div className="column"><SampleProviders/></div>
                    </div>
                </Frag>
            )}
            <div className="credits">
                <span>Built by bajaswg for SWG Media</span>
                <span>
                    Built on <a href="https://github.com/andremichelle/openDAW" target="_blank">openDAW</a> by André Michelle
                    and contributors
                </span>
                <span>
                    Licensed under <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank">AGPL v3</a>
                    , <a href="https://github.com/andyscodestuff/darklabs" target="_blank">source code</a>
                </span>
            </div>
        </div>
    </div>
)