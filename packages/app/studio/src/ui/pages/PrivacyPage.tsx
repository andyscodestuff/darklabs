import css from "./PrivacyPage.sass?inline"
import {createElement, PageContext, PageFactory} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService.ts"
import {Html} from "@opendaw/lib-dom"
import {installScrollbars} from "@/ui/components/Scrollbars"
import {BackButton} from "@/ui/pages/BackButton"

const className = Html.adoptStyleSheet(css, "PrivacyPage")

export const PrivacyPage: PageFactory<StudioService> = ({lifecycle, service}: PageContext<StudioService>) => (
    <div className={className} onConnect={host => lifecycle.own(installScrollbars(host))}>
        <BackButton lifecycle={lifecycle} service={service}/>
        <h1>Privacy Policy</h1>
        <p>Darklabs has no analytics and no ads. It sends no usage or crash reports. You need no account to make music
            on your own.</p>
        <h3>Your music</h3>
        <p>Your projects, samples and recordings are stored in this browser, on your own device. We only receive
            the ones you share. Clearing the data of this site deletes them.</p>
        <h3>Logging in</h3>
        <p>Logging in is optional and only for members of our Discord server. Discord tells us your username and user ID,
            and our bot checks your role there. We store the username, the ID and the time of the last check. We never see
            your password or email address.</p>
        <p>Logging in puts one cookie in your browser. It ends after 30 days or when you log out. We use no other
            cookies for accounts, except a short-lived one while you log in.</p>
        <p>"Delete my account" in the menu under your name removes all of that from our database right away.</p>
        <h3>Shared projects</h3>
        <p>When you share a project, we store the project, its audio and who saved it when, on Cloudflare. Only the
            members of the project, the people who opened its invite link, can open it here. Members see each other's
            Discord names and who is editing. Whoever runs Darklabs could technically access it too.
            "Stop sharing" deletes it from the cloud once you are the last member.</p>
        <p>A shared project that nobody saves for 30 days is hidden, and deleted for good 7 days later. Before that, our bot
            pings its members in a channel of our Discord server, with the name of the project.</p>
        <h3>Hosting</h3>
        <p>The company that hosts this site receives your IP address and browser details with each request, as with any
            website.</p>
        <h3>Sound library</h3>
        <p>The library of samples, soundfonts and presets and the audio analysis models are loaded from the servers
            of <a href="https://opendaw.org" target="_blank">openDAW</a>, a separate project. Those servers receive your
            IP address and browser details too. Your own audio is not sent to them.</p>
        <h3>Other services</h3>
        <p>If you use TONE3000 or SoundCloud from within the studio, you log in on their own pages. A SoundCloud login
            is completed by a server of openDAW. Your mixdown and its description go to SoundCloud.</p>
    </div>
)
