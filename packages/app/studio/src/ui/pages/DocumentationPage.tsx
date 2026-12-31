import css from "./DocumentationPage.sass?inline"
import {createElement, PageContext, PageFactory} from "@opendaw/lib-jsx"
import {StudioService} from "@/service/StudioService.ts"
import {Html} from "@opendaw/lib-dom"
import {isDefined} from "@opendaw/lib-std"
import {Colors} from "@opendaw/studio-enums"
import {installScrollbars} from "@/ui/components/Scrollbars"
import {Button} from "@opendaw/plugin-ui"
import {BackButton} from "@/ui/pages/BackButton"
import {BandLabExtension} from "@/bandlab/BandLabExtension"

const className = Html.adoptStyleSheet(css, "DocumentationPage")

type ShotConstruct = { name: string, alt: string, width: number, height: number }

const Shot = ({name, alt, width, height}: ShotConstruct) => (
    <img src={`/images/documentation/${name}.webp`} alt={alt} width={String(width)} height={String(height)}/>
)

const scrollToHash = (host: HTMLElement): void => {
    const id = location.hash.substring(1)
    const section = Array.from(host.querySelectorAll("section")).find(section => section.id === id)
    if (isDefined(section)) {section.scrollIntoView()}
}

export const DocumentationPage: PageFactory<StudioService> = ({lifecycle, service}: PageContext<StudioService>) => (
    <div className={className} onConnect={host => {
        lifecycle.own(installScrollbars(host))
        scrollToHash(host)
    }}>
        <BackButton lifecycle={lifecycle} service={service}/>
        <div className="content">
            <h1>How to use Darklabs</h1>
            <nav>
                <a href="#saving-projects">Saving projects</a>
                <a href="#loading-projects">Loading projects</a>
                <a href="#exporting-project-bundles">Exporting project bundles</a>
                <a href="#importing-project-bundles">Importing project bundles</a>
                <a href="#exporting-a-finished-song">Exporting a finished song</a>
                <a href="#working-together">Working together</a>
                <a href="#migrating-from-bandlab">Migrating from BandLab</a>
            </nav>
            <section id="saving-projects">
                <h2>Saving projects</h2>
                <p>Hit <b>Save</b> at the top right, or press <kbd>Ctrl</kbd> + <kbd>S</kbd> (<kbd>Cmd</kbd> + <kbd>S</kbd> on
                    Mac). The first time, it asks for a name. After that it saves over the same project.</p>
                <Shot name="save" alt="The Save button at the top right of the studio" width={1280} height={360}/>
                <p>Want a second version? Open the menu at the top left and pick <b>Save As...</b></p>
                <p className="note">Projects are saved in this browser, on this device. Only the ones
                    you <a href="#working-together">share</a> are uploaded. If you clear your browser data they are gone, so export a bundle of anything you care about. Darklabs reminds you
                    after the first save, and then at most once a week per project.</p>
            </section>
            <section id="loading-projects">
                <h2>Loading projects</h2>
                <p>Your saved projects are on the home screen, under <b>Projects</b>. Click one to open it.</p>
                <Shot name="load" alt="A saved project in the list on the home screen" width={1280} height={340}/>
                <p>Already in a project? Open the menu at the top left and pick <b>Open...</b> or <b>Recent</b>. Save
                    first, or you lose what you changed.</p>
            </section>
            <section id="exporting-project-bundles">
                <h2>Exporting project bundles</h2>
                <p>A bundle is one <b>.odb</b> file with your whole project in it, audio included. Use it as a backup, to
                    move to another computer, or to send the project to someone.</p>
                <p>Click <b>Export</b> at the top right, pick <b>Project File...</b> and hit <b>Save</b>.</p>
                <Shot name="export-bundle" alt="The Export menu with Project File selected" width={1280} height={360}/>
                <p className="note">Just want the song itself? See <a href="#exporting-a-finished-song">Exporting a finished
                    song</a>.</p>
            </section>
            <section id="importing-project-bundles">
                <h2>Importing project bundles</h2>
                <p>Click <b>Open Bundle</b> on the home screen and pick the <b>.odb</b> file.</p>
                <Shot name="import-bundle" alt="The Open Bundle button on the home screen" width={1280} height={300}/>
                <p>Then hit <b>Save</b> to keep it in this browser.</p>
            </section>
            <section id="exporting-a-finished-song">
                <h2>Exporting a finished song</h2>
                <p>This turns your project into one audio file you can upload or send to people.</p>
                <ol>
                    <li>Click <b>Export</b> at the top right and pick <b>Mixdown...</b></li>
                    <li>Leave <b>Section</b> on <b>Entire song</b> and <b>Format</b> on <b>WAV</b>, the best quality.</li>
                    <li>Set <b>Bit Depth</b> to <b>24 Bit</b>. Some sites and players can't read 32 Bit Float.</li>
                    <li>Hit <b>Export</b>, wait for it to finish, then hit <b>Save</b>.</li>
                </ol>
                <Shot name="export-song" alt="The Export Mixdown window with its Export button" width={1280} height={580}/>
                <p>Need a smaller file? Set <b>Format</b> to <b>MP3</b>. The first time you export an MP3 or FLAC, Darklabs
                    downloads a converter (FFmpeg, about 30 MB), so give it a moment.</p>
                <p>Want every track as its own file? Pick <b>Stems...</b> instead. You get a ZIP with one WAV per track.</p>
            </section>
            <section id="working-together">
                <h2>Working together</h2>
                <p>Share a project and your people can open it, change it and save it back. Everybody needs the
                    Darklabs role on our Discord server and logs in with Discord. Making music on your own needs no login.</p>
                <p className="note"><b>One person edits at a time. When you are done, always:</b><br/>
                    1. Hit <b>Save</b>, and wait until the button next to it says <b>Shared</b> again.<br/>
                    2. Click the <b>Darklabs logo</b> at the top left to go back to the home screen.<br/>
                    Until you do, everybody else sees that you are still editing and can't work on it.</p>
                <Shot name="collab-done" alt="The Darklabs logo at the top left, the Save and Shared buttons at the top right"
                      width={1280} height={300}/>
                <h3>Share and invite</h3>
                <ol>
                    <li>Open your project and click <b>Share</b> at the top right. Log in if it asks you to.</li>
                    <li>The button now says <b>Shared</b>. Click it, pick <b>Invite...</b> and hit <b>Copy link</b>.</li>
                    <li>Send the link to whoever should join. Everybody who opens it can edit.</li>
                </ol>
                <Shot name="collab-menu" alt="The Shared menu with Invite, Members, Reset invite link, Versions and Stop sharing"
                      width={1280} height={420}/>
                <p>A project always has the same link. It works for 7 days after you last clicked <b>Invite...</b>, and
                    <b>Reset invite link...</b> makes the old one stop working. Under <b>Members...</b> you see who is
                    in, and the owner can remove people.</p>
                <h3>Join a project</h3>
                <p>Open the link and log in. From then on the project is on your home screen under <b>Shared</b>, so you
                    need the link only once.</p>
                <Shot name="collab-tab" alt="The Shared tab on the home screen, showing who is editing" width={1280} height={340}/>
                <h3>When somebody else is editing</h3>
                <p>You see who it is, and you have two options:</p>
                <ol>
                    <li><b>Listen</b> opens the last save. What you save stays in your browser, not in the shared project.</li>
                    <li><b>Make a local copy</b> gives you a project of your own. Hit <b>Save</b> to keep it.</li>
                </ol>
                <Shot name="collab-editing" alt="The window that says who is editing, with Make a local copy and Listen"
                      width={1280} height={420}/>
                <p>To edit it yourself, ask them to save and go back to the home screen, then open it again.</p>
                <h3>If somebody walks away</h3>
                <p>After 2 minutes without touching anything, Darklabs saves the shared project for them. After 5 minutes
                    it frees the project, so somebody else can edit. Playing or recording doesn't count as walking away.
                    If the browser crashes or the computer goes to sleep, the project is free after about 3 minutes, but
                    changes made since the last save may not have made it to the cloud.</p>
                <h3>Unused projects get deleted</h3>
                <p>Our cloud storage is small, so a shared project goes after 30 days without a save. The bot pings
                    everybody in it on Discord after 14 days and again after 27.</p>
                <ol>
                    <li><b>Keep it:</b> save it, or right click it under <b>Shared</b> and pick <b>Keep for another 30
                        days</b>.</li>
                    <li><b>Done with it:</b> <a href="#exporting-project-bundles">export a bundle</a> and let it go.</li>
                    <li><b>Too late?</b> For 7 more days you can click it under <b>Shared</b> to restore it.</li>
                </ol>
                <p>The copies in your browsers are not deleted.</p>
                <h3>Get an older version back</h3>
                <p>Click <b>Shared</b> and pick <b>Versions...</b> It keeps the last 10 saves, plus the last one of each
                    day for a week. An older version opens as a copy, so the shared project stays as it is.</p>
            </section>
            <section id="migrating-from-bandlab">
                <h2>Migrating from BandLab</h2>
                <p>You can bring over a whole BandLab project, with separate tracks and clips. BandLab has no button for
                    that, so we made a small Chrome extension that does it. You need a computer with Chrome.</p>
                <h3>1. Get the extension</h3>
                <p>You only do this once. It never reads your password, and you can <a
                    href="https://github.com/andyscodestuff/darklabs/tree/main/tools/bandlab-export"
                    target="_blank">read its code</a> first.</p>
                <Button lifecycle={lifecycle} className="download" onClick={() => BandLabExtension.download()}
                        appearance={{framed: true, color: Colors.blue, cursor: "pointer"}}>
                    <span>Download the extension</span>
                </Button>
                <ol>
                    <li>Unzip it, and keep the folder. Chrome runs the extension from there.</li>
                    <li>Go to <code>chrome://extensions</code> and turn on <b>Developer mode</b>.</li>
                    <li>Click <b>Load unpacked</b> and pick the <b>bandlab-export</b> folder.</li>
                </ol>
                <Shot name="extension" alt="Developer mode and Load unpacked on Chrome's extensions page" width={1100}
                      height={420}/>
                <h3>2. Export from BandLab</h3>
                <ol>
                    <li>Open your project in the BandLab Studio, save it, then refresh the page.</li>
                    <li>Click the red <b>Export</b> button at the bottom right and wait for the ZIP.</li>
                </ol>
                <Shot name="export-button" alt="The red Export button that the extension adds" width={360} height={100}/>
                <h3>3. Import into Darklabs</h3>
                <ol>
                    <li>Click <b>Import BandLab</b> on the home screen and pick the ZIP. Don't unzip it.</li>
                    <li>Read the list of what is missing or may sound different, then hit <b>Save</b>.</li>
                </ol>
                <Shot name="import-bandlab" alt="An imported project with the list of what was not imported" width={1280}
                      height={720}/>
                <h3>What comes over</h3>
                <p>Audio tracks, clips, fades, loops, volume, pan, BPM, key, lyrics and many of the effects.</p>
                <p>Not yet: MIDI, drum patterns, automation, mastering, the reverb send, clips with changed speed or
                    pitch, and some effects.</p>
                <h3>Don't want an extension?</h3>
                <p>Download your tracks as audio files from BandLab and drop them onto the timeline here. You get the
                    sound, but not the separate clips or effects you can still change.</p>
            </section>
        </div>
    </div>
)
