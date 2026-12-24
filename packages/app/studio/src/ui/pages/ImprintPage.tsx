import css from "./ImprintPage.sass?inline"
import {createElement, PageContext, PageFactory} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService.ts"
import {Html} from "@opendaw/lib-dom"
import {installScrollbars} from "@/ui/components/Scrollbars"
import {BackButton} from "@/ui/pages/BackButton"

const className = Html.adoptStyleSheet(css, "ImprintPage")

export const ImprintPage: PageFactory<StudioService> = ({lifecycle, service}: PageContext<StudioService>) => (
    <div className={className} onConnect={host => lifecycle.own(installScrollbars(host))}>
        <BackButton lifecycle={lifecycle} service={service}/>
        <h1>Imprint</h1>
        <p>Darklabs is an independent project. It is a modified version of <a href="https://opendaw.org"
            target="_blank">openDAW</a> by André Michelle and contributors, and is not run or endorsed by them.</p>
        <p>The software is licensed under the AGPL v3 or later. Its source code
            is <a href="https://github.com/andyscodestuff/darklabs" target="_blank">on GitHub</a>.</p>
    </div>
)
