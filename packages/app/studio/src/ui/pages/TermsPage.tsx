import css from "./PrivacyPage.sass?inline"
import {createElement, LocalLink, PageContext, PageFactory} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService.ts"
import {Html} from "@opendaw/lib-dom"
import {installScrollbars} from "@/ui/components/Scrollbars"
import {BackButton} from "@/ui/pages/BackButton"

const className = Html.adoptStyleSheet(css, "TermsPage")

export const TermsPage: PageFactory<StudioService> = ({lifecycle, service}: PageContext<StudioService>) => (
    <div className={className} onConnect={host => lifecycle.own(installScrollbars(host))}>
        <BackButton lifecycle={lifecycle} service={service}/>
        <h1>Terms of Use</h1>
        <p>Last changed on January 1, 2027.</p>
        <p>Darklabs is a free music studio in your browser, built by bajaswg for SWG Media. These terms are for this website
            and its cloud. By using them you agree to these terms. If you don't agree, please don't use them.</p>
        <h3>Your music is yours</h3>
        <p>Everything you make here belongs to you, and you can sell or publish it without asking or paying us. We claim
            no rights to it. When you share a project, you only allow us to store it and to send it to its members,
            because sharing can't work without that. We don't use your music for anything else.</p>
        <h3>Other people's sounds</h3>
        <p>Only use and share recordings, samples and beats you have the rights to. The sound library comes from openDAW,
            and some sounds may have licenses of their own. If you import a project from BandLab, make sure it is yours
            or that everybody in it is fine with it.</p>
        <h3>Who can log in</h3>
        <p>You need no login to make music on your own. Logging in and sharing are for members of our Discord server who
            have the Darklabs role. You have to be old enough to use Discord in your country. We can give or take away
            the role at any time, and without it you can't open shared projects here.</p>
        <h3>Working together</h3>
        <p>Everybody in a shared project can change it, save over it and export it, and keeps a copy in their browser.
            Only invite people you trust with it. Agree among yourselves who owns the song and how you split it, we
            don't decide that.</p>
        <h3>What is not okay</h3>
        <p>Don't share anything illegal or anything that hurts other people. Don't use the cloud as storage for things that
            are not music projects. Don't try to get into projects that are not yours, and don't overload or break the
            service. We can delete such content and remove whoever does this.</p>
        <p>If something here uses your work without permission, tell us and we look into it.</p>
        <h3>Keep your own backups</h3>
        <p>Solo projects are stored only in your browser, and clearing its data deletes them. Shared projects are deleted
            from the cloud when nobody saves them for 30 days, and can be restored for 7 more days. The cloud is for
            working together, it is not a backup. <LocalLink href="/documentation#exporting-project-bundles">Export a
                bundle</LocalLink> of anything you care about.</p>
        <h3>No guarantees</h3>
        <p>Darklabs is a free project, offered as it is. It can have bugs, be down, change or end. As far as the law
            allows, we are not liable for lost projects or for any other damage that comes from using it. If we ever shut
            down the cloud, we try to tell you on Discord early enough to export your projects.</p>
        <h3>The software</h3>
        <p>Darklabs is a modified version of <a href="https://opendaw.org" target="_blank">openDAW</a>, licensed under the
            {" "}<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank">AGPL v3</a> or later. You can use, change
            and run <a href="https://github.com/andyscodestuff/darklabs" target="_blank">the source code</a> yourself under
            that license. Nothing in these terms limits those rights.</p>
        <h3>Other services</h3>
        <p>Discord, BandLab, SoundCloud and TONE3000 have their own terms. Darklabs is not run or endorsed by any of them.</p>
        <h3>Privacy, changes and contact</h3>
        <p>What we store is on the <LocalLink href="/privacy">privacy page</LocalLink>. When we change these terms, we
            change the date at the top, and announce bigger changes on Discord.</p>
        <p>Questions? Ask us on our Discord server, or <a href="https://github.com/andyscodestuff/darklabs/issues"
            target="_blank">on GitHub</a>, where everybody can read along.</p>
    </div>
)
