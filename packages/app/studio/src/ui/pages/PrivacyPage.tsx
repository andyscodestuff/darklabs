import css from "./PrivacyPage.sass?inline"
import {createElement, LocalLink, PageContext, PageFactory} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService.ts"
import {Html} from "@opendaw/lib-dom"
import {installScrollbars} from "@/ui/components/Scrollbars"
import {BackButton} from "@/ui/pages/BackButton"

const className = Html.adoptStyleSheet(css, "PrivacyPage")

export const PrivacyPage: PageFactory<StudioService> = ({lifecycle, service}: PageContext<StudioService>) => (
    <div className={className} onConnect={host => lifecycle.own(installScrollbars(host))}>
        <BackButton lifecycle={lifecycle} service={service}/>
        <h1>Privacy Policy</h1>
        <p>Last changed on January 1, 2027.</p>
        <p>Darklabs is built by bajaswg for SWG Media. It has no analytics and no ads, sends no usage or crash reports, and we
            don't sell or give away your data. You need no account to make music on your own.</p>
        <h3>Your music</h3>
        <p>Your projects, samples, recordings and settings are stored in this browser, on your own device. We only receive
            the projects you share. Clearing the data of this site deletes everything in the browser.</p>
        <h3>Logging in</h3>
        <p>Logging in is optional and only for members of our Discord server. Discord tells us your username and user ID,
            and our bot checks your role there about once a day. We store the username, the ID, the time of the last check
            and that you are logged in. We never see your password or email address.</p>
        <p>Logging in puts one cookie in your browser. It ends after 30 days or when you log out. We use no other
            cookies for accounts, except a short-lived one while you log in.</p>
        <h3>Shared projects</h3>
        <p>When you share a project, we store the project, its audio, its members and who saved it when. Older versions
            are kept for a while, so you can go back. Only the members of the project, the people who opened its invite
            link, can open it here. Members see each other's Discord names and who is editing. Whoever runs Darklabs
            could technically access it too.</p>
        <p>If nobody saves a shared project for 14 days, and again after 27, our bot pings its members in a channel of our
            Discord server, with the name of the project. Others in that channel can read that.</p>
        <h3>How long we keep it</h3>
        <p>A shared project that nobody saves for 30 days is hidden, and deleted for good 7 days later. "Stop sharing"
            deletes it from the cloud right away once you are the last member. Audio that no project uses anymore can
            take another day or so, and our database keeps a history of 7 days to recover from mistakes.</p>
        <p>"Delete my account" in the menu under your name removes your username, your ID and your logins. Projects you
            shared stay for the other members, so stop sharing them first if you don't want that. Copies in the browsers
            of other members and messages on Discord are not deleted by this.</p>
        <h3>Your choices</h3>
        <p>You can ask us what we store about you, and have it corrected or deleted, also if you can't log in anymore.
            Write to us on our Discord server.</p>
        <h3>Hosting</h3>
        <p>This site, its database and the shared projects run on Cloudflare, which may process them in other countries.
            It receives your IP address and browser details with each request, as any host does.</p>
        <h3>Sound library</h3>
        <p>The library of samples, soundfonts and presets, the audio analysis models and the converter for MP3 and FLAC
            are loaded from the servers of <a href="https://opendaw.org" target="_blank">openDAW</a>, a separate project.
            Those servers receive your IP address and browser details too. Your own audio is not sent to them for this.</p>
        <h3>Other services</h3>
        <p>If you use TONE3000 or SoundCloud from within the studio, you log in on their own pages. A SoundCloud login
            is completed by a server of openDAW. Your mixdown and its description go to SoundCloud.</p>
        <p>Our BandLab extension reads the project you have open and saves it as a file on your computer. It sends
            nothing to us.</p>
        <h3>Changes</h3>
        <p>When we change this page, we change the date at the top, and announce bigger changes on Discord. The rules for
            using Darklabs are in the <LocalLink href="/terms">terms of use</LocalLink>.</p>
    </div>
)
