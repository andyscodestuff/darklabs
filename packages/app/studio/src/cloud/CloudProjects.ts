import {
    Arrays, DefaultObservableValue, EmptyProcedure, Errors, isAbsent, isDefined, isNotNull, isNull, MutableObservableValue, Notifier, Observer, Option, Progress,
    Nullable, RuntimeNotifier, RuntimeSignal, Subscription, Terminator, TimeSpan, UUID
} from "@opendaw/lib-std"
import {Clipboard} from "@opendaw/lib-dom"
import {RouteLocation} from "@opendaw/lib-jsx"
import {Promises, Wait} from "@opendaw/lib-runtime"
import {
    Project, ProjectMeta, ProjectPaths, ProjectProfile, ProjectSignals, ProjectStorage, Workers
} from "@opendaw/studio-core"
import {Dialogs} from "@/ui/components/dialogs"
import {MembersDialog} from "@/project/MembersDialog"
import {StudioService} from "@/service/StudioService"
import {CloudApi, CloudEditor, CloudProject} from "@/cloud/CloudApi"
import {CloudAssets, LocalAsset} from "@/cloud/CloudAssets"
import {CloudEditing} from "@/cloud/CloudEditing"
import {CloudFailure} from "@/cloud/CloudFailure"
import {CloudIdle} from "@/cloud/CloudIdle"
import {CloudLink} from "@/cloud/CloudLink"
import {CloudReminder} from "@/cloud/CloudReminder"

type Snapshot = Readonly<{
    uuid: UUID.Bytes, id: UUID.String, meta: ProjectMeta, file: ArrayBuffer, assets: Promise<ReadonlyArray<LocalAsset>>
}>

const PendingInvite = "darklabs-invite"

type Entry = "listen" | "copy" | "take-over" | "cancel"

type Resumed = Readonly<{ editor: Nullable<CloudEditor>, newerBy: Nullable<string> }>

export class CloudProjects {
    // whether the open project is shared
    readonly shared: MutableObservableValue<boolean> = new DefaultObservableValue(false)
    // from hitting Share until the upload is through
    readonly sharing: MutableObservableValue<boolean> = new DefaultObservableValue(false)
    readonly uploading: MutableObservableValue<boolean> = new DefaultObservableValue(false)

    readonly editing: CloudEditing
    readonly idle: CloudIdle
    readonly reminder: CloudReminder

    readonly #service: StudioService
    readonly #changes: Notifier<void>
    readonly #uploads: { last: Promise<void> }
    readonly #opening: MutableObservableValue<boolean>

    constructor(service: StudioService) {
        this.#service = service
        this.#changes = new Notifier<void>()
        this.#uploads = {last: Promise.resolve()}
        this.#opening = new DefaultObservableValue(false)
        this.editing = new CloudEditing()
        this.idle = new CloudIdle(service, this)
        this.reminder = new CloudReminder(service, this)
        const {projectProfileService} = service
        projectProfileService.catchupAndSubscribe(() => {
            this.#updateShared()
            this.#releaseClosed()
        })
        projectProfileService.subscribeSaved(profile => this.#update(profile))
        this.editing.lost.subscribe(owner => owner.ifSome(({username, isYou}) => RuntimeNotifier.notify({
            message: `${isYou ? "You took" : `${username} took`} over editing${isYou ? " somewhere else" : ""}. `
                + "Saves stay in this browser for now.",
            icon: "Warning"
        })))
    }

    subscribe(observer: Observer<void>): Subscription {return this.#changes.subscribe(observer)}

    share(): Promise<void> {
        this.sharing.setValue(true)
        return this.#share().finally(() => this.sharing.setValue(false))
    }

    async #share(): Promise<void> {
        const {cloudAccount, projectProfileService} = this.#service
        if (cloudAccount.user.isEmpty()) {
            const approved = await RuntimeNotifier.approve({
                headline: "Share Project",
                message: "Sharing puts the project in our cloud, so you need to log in with Discord first.\n"
                    + "Hit Share again once you are in.",
                approveText: "Log in"
            })
            if (approved && !cloudAccount.login()) {
                RuntimeNotifier.notify({message: "Your browser blocked the login window.", icon: "Warning"})
            }
            return
        }
        const optProfile = projectProfileService.getValue()
        if (optProfile.isEmpty()) {return}
        const profile = optProfile.unwrap()
        if (!profile.saved() || profile.hasUnsavedChanges()) {await projectProfileService.save()}
        if (!profile.saved() || profile.hasUnsavedChanges()) {return}
        const progress = new DefaultObservableValue(0.0)
        const dialog = RuntimeNotifier.progress({headline: "Sharing Project...", progress})
        const {status, error} = await Promises.tryCatch(
            this.#upload(this.#snapshot(profile), 0, value => progress.setValue(value)))
        dialog.terminate()
        if (status === "resolved") {
            await this.#holdOpen(UUID.toString(profile.uuid))
            RuntimeNotifier.notify({message: "Shared. Save now updates the cloud too.", icon: "Checkbox"})
            return
        }
        if (error instanceof CloudFailure && error.status === 409) {
            await this.#resolveConflict(this.#snapshot(profile))
            return
        }
        const taken = error instanceof CloudFailure && error.status === 404
        await this.#report("Could not share the project", taken
            ? new Error("Somebody else shared this project already. Use \"Save As...\" to share a copy of your own.")
            : error)
    }

    // whether the last save reached the cloud
    async isUploaded({uuid, meta}: ProjectProfile): Promise<boolean> {
        await this.#uploads.last
        return (await CloudLink.read(uuid)).mapOr(({modified}) => modified === meta.modified, false)
    }

    // edits on if nobody else does, and tells who saved in the meantime
    async resume({uuid}: ProjectProfile): Promise<Resumed> {
        const id = UUID.toString(uuid)
        const editor = await this.#holdOpen(id)
        if (isNotNull(editor)) {return {editor, newerBy: null}}
        const [latest] = await CloudApi.listVersions(id)
        const isCurrent = (await CloudLink.read(uuid)).mapOr(({version}) => version === latest.version, false)
        return {editor, newerBy: isCurrent ? null : latest.savedBy ?? "Somebody"}
    }

    // brings the project in this browser up to date before it opens
    async open(uuid: UUID.Bytes, meta: ProjectMeta, isShared: boolean = false): Promise<void> {
        const {projectProfileService, cloudAccount} = this.#service
        const link = await Promises.tryCatch(CloudLink.read(uuid))
        const linked = link.status === "resolved" && link.value.nonEmpty()
        if (!isShared && (!linked || cloudAccount.user.isEmpty())) {return projectProfileService.load(uuid, meta)}
        if (!await projectProfileService.approveLosingChanges()) {return}
        if (!await this.#enter(UUID.toString(uuid), meta.name)) {return}
        this.#opening.setValue(true)
        projectProfileService.setValue(Option.None)
        return this.#openCurrent(uuid, meta).finally(() => {
            this.#opening.setValue(false)
            this.#releaseClosed()
        })
    }

    async #openCurrent(uuid: UUID.Bytes, meta: ProjectMeta): Promise<void> {
        const {projectProfileService} = this.#service
        const progress = new DefaultObservableValue(0.0)
        const dialog = RuntimeNotifier.progress({headline: "Opening Shared Project...", progress})
        const {status, value: current, error} = await Promises.tryCatch(
            this.#download(uuid, meta, value => progress.setValue(value)))
        dialog.terminate()
        if (status === "resolved") {return projectProfileService.load(uuid, current)}
        if (Errors.isAbort(error)) {return}
        if (!await ProjectStorage.exists(uuid)) {return this.#report("Could not open the project", error)}
        console.warn(error)
        if (error instanceof CloudFailure && error.status === 404) {
            await CloudLink.remove(uuid)
            RuntimeNotifier.notify({message: "This project is no longer shared with you.", icon: "Warning"})
        } else if (error instanceof CloudFailure && error.status === 410) {
            RuntimeNotifier.notify({message: `${error.message}. This is the copy in your browser.`, icon: "Warning"})
        } else {
            RuntimeNotifier.notify({message: "The cloud can't be reached, this is the copy in your browser.", icon: "Warning"})
        }
        return projectProfileService.load(uuid, meta)
    }

    async browseVersions(id: UUID.String, name: string): Promise<void> {
        const {status, value: versions, error} = await Promises.tryCatch(CloudApi.listVersions(id))
        if (status === "rejected") {return this.#report("Could not read the versions", error)}
        const format = new Intl.DateTimeFormat("en-US", {dateStyle: "medium", timeStyle: "short"})
        const selected = await Dialogs.select({
            headline: "Versions",
            message: `The latest saves of "${name}". A version opens as a copy, the shared project stays as it is.`,
            choices: versions.map(({version, savedAt, savedBy}) => ({
                text: `${format.format(savedAt)}, ${savedBy ?? "deleted user"}`, value: {version, savedAt}
            })),
            okText: "Open as a copy"
        })
        if (selected.isEmpty()) {return}
        const {version, savedAt} = selected.unwrap()
        if (!await this.#service.projectProfileService.approveLosingChanges()) {return}
        return this.#openCopy(id, version, `${name} (${format.format(savedAt)})`)
    }

    async invite(id: UUID.String, name: string): Promise<void> {
        const {status, value: code, error} = await Promises.tryCatch(CloudApi.readInvite(id))
        if (status === "rejected") {return this.#report("Could not get the invite link", error)}
        const approved = await RuntimeNotifier.approve({
            headline: "Invite",
            message: `Everybody with this link and the Darklabs role can edit "${name}".\nIt works for 7 days from now.\n\n`
                + `${location.origin}/invite#${code}`,
            approveText: "Copy link"
        })
        if (!approved) {return}
        await Clipboard.writeText(`${location.origin}/invite#${code}`)
    }

    async resetInvite(id: UUID.String): Promise<void> {
        const approved = await RuntimeNotifier.approve({
            headline: "Reset Invite Link?",
            message: "The link you sent out stops working. Members stay in the project.",
            approveText: "Reset"
        })
        if (!approved) {return}
        const {status, error} = await Promises.tryCatch(CloudApi.resetInvite(id))
        if (status === "rejected") {return this.#report("Could not reset the invite link", error)}
        RuntimeNotifier.notify({message: "The old link no longer works. Invite gives you a new one.", icon: "Checkbox"})
    }

    async showMembers(id: UUID.String): Promise<void> {
        const {status, value: members, error} = await Promises.tryCatch(CloudApi.listMembers(id))
        if (status === "rejected") {return this.#report("Could not read the members", error)}
        await MembersDialog.show(members, async ({id: memberId, username}) => {
            const approved = await RuntimeNotifier.approve({
                headline: "Remove Member?",
                message: `${username} can no longer open the project. The invite link changes too.`,
                approveText: "Remove"
            })
            if (!approved) {return false}
            const removed = await Promises.tryCatch(CloudApi.removeMember(id, memberId))
            if (removed.status === "rejected") {
                await this.#report("Could not remove the member", removed.error)
                return false
            }
            this.#changes.notify()
            return true
        })
    }

    // without a code it goes on with the invite that was interrupted by the login
    async acceptInvite(link: string): Promise<void> {
        await this.#acceptInvite(link.length > 1 ? link : sessionStorage.getItem(PendingInvite) ?? "")
        if (RouteLocation.get().path === "/invite") {RouteLocation.get().replaceWith("/")}
    }

    async #acceptInvite(link: string): Promise<void> {
        // chats like to add punctuation to a link
        const [code] = link.match(/[0-9a-f]{32,}/) ?? Arrays.empty<string>()
        if (isAbsent(code)) {
            return this.#report("Could not open the invite", new Error("Part of the link is missing. Ask for it again."))
        }
        const {status, value: id, error} = await Promises.tryCatch(CloudApi.acceptInvite(code))
        if (status === "rejected" && error instanceof CloudFailure && error.status === 401) {
            const approved = await RuntimeNotifier.approve({
                headline: "You're Invited",
                message: "Log in with Discord to open the shared project.",
                approveText: "Log in"
            })
            if (!approved) {return}
            sessionStorage.setItem(PendingInvite, code)
            this.#service.cloudAccount.loginForInvite()
            return Wait.timeSpan(TimeSpan.seconds(10)) // the page is about to leave
        }
        sessionStorage.removeItem(PendingInvite)
        if (status === "rejected") {return this.#report("Could not open the invite", error)}
        this.#changes.notify()
        const content = await Promises.tryCatch(CloudApi.readVersion(id, "latest"))
        if (content.status === "rejected") {return this.#report("Could not open the project", content.error)}
        return this.open(UUID.parse(id), ProjectMeta.fromJSON(content.value.meta), true)
    }

    // false when the project should not open, an unreachable cloud is handled when it is read
    async #enter(id: UUID.String, name: string): Promise<boolean> {
        const {status, value: editor, error} = await Promises.tryCatch(this.editing.hold(id))
        if (status === "rejected") {
            console.warn(error)
            return true
        }
        if (isNull(editor)) {return true}
        const choice = await this.#chooseEntry(editor)
        switch (choice.unwrapOrElse("cancel")) {
            case "listen": return true
            case "copy":
                await this.#openCopy(id, "latest", `${name} (copy)`)
                return false
            case "take-over": {
                const taken = await Promises.tryCatch(this.editing.hold(id, true))
                if (taken.status === "resolved" && isNull(taken.value)) {return true}
                RuntimeNotifier.notify({message: "Could not take over editing. Try again.", icon: "Warning"})
                return false
            }
            case "cancel": return false
        }
    }

    #chooseEntry({username, isYou}: CloudEditor): Promise<Option<Entry>> {
        return Dialogs.choose<Entry>(isYou ? {
            headline: "Already Open",
            message: "You are editing this in another tab or on another computer.\n"
                + "If you edit here, save there first.",
            choices: [{text: "Make a local copy", value: "copy"}, {text: "Edit here", value: "take-over"}]
        } : {
            headline: `${username} Is Editing This`,
            message: `You can listen to the last save, or make a local copy of your own.\n`
                + `While ${username} edits, your saves stay in this browser.`,
            choices: [{text: "Make a local copy", value: "copy"}, {text: "Listen", value: "listen"}]
        })
    }

    async #openCopy(id: UUID.String, version: number | "latest", name: string): Promise<void> {
        const {projectProfileService} = this.#service
        const progress = new DefaultObservableValue(0.0)
        const dialog = RuntimeNotifier.progress({headline: "Opening Copy...", progress})
        const opened = await Promises.tryCatch(
            this.#readVersion(id, version, name, value => progress.setValue(value)))
        dialog.terminate()
        if (opened.status === "resolved") {
            projectProfileService.setValue(Option.wrap(opened.value))
        } else if (!Errors.isAbort(opened.error)) {
            await this.#report("Could not open the copy", opened.error)
        }
    }

    // a deleted project comes back first
    async openShared({id, meta, restorableUntil}: CloudProject): Promise<void> {
        if (isDefined(restorableUntil) && !await this.#restore(id, meta.name, restorableUntil)) {return}
        return this.open(UUID.parse(id), ProjectMeta.fromJSON(meta), true)
    }

    async keep(id: UUID.String, name: string): Promise<void> {
        const {status, error} = await Promises.tryCatch(CloudApi.keepProject(id))
        if (status === "rejected") {return this.#report("Could not keep the project", error)}
        this.#changes.notify()
        RuntimeNotifier.notify({message: `"${name}" stays for another 30 days.`, icon: "Checkbox"})
    }

    async #restore(id: UUID.String, name: string, until: number): Promise<boolean> {
        const date = new Intl.DateTimeFormat("en-US", {dateStyle: "long"}).format(until)
        const approved = await RuntimeNotifier.approve({
            headline: "Restore Project?",
            message: `Nobody used "${name}" for 30 days, so it was deleted.\nYou can still get it back until ${date}.`,
            approveText: "Restore"
        })
        if (!approved) {return false}
        const {status, error} = await Promises.tryCatch(CloudApi.restoreProject(id))
        if (status === "rejected") {
            await this.#report("Could not restore the project", error)
            return false
        }
        this.#changes.notify()
        return true
    }

    async stopSharing(id: UUID.String, name: string, members: number): Promise<void> {
        const alone = members <= 1
        const approved = await RuntimeNotifier.approve({
            headline: alone ? "Stop Sharing?" : "Leave Project?",
            message: alone
                ? `This deletes "${name}" and its versions from the cloud. The copy in this browser stays.`
                : `"${name}" stays in the cloud for the others. The copy in this browser stays too.`,
            approveText: alone ? "Stop sharing" : "Leave"
        })
        if (!approved) {return}
        await this.#uploads.last
        if (this.editing.holds(id)) {this.editing.release()}
        const {status, error} = await Promises.tryCatch(CloudApi.leaveProject(id))
        if (status === "rejected") {return this.#report("Could not stop sharing", error)}
        await CloudLink.remove(UUID.parse(id))
        this.#updateShared()
        this.#changes.notify()
    }

    #updateShared(): void {
        const optProfile = this.#service.projectProfileService.getValue()
        if (optProfile.isEmpty()) {
            this.shared.setValue(false)
            return
        }
        const {uuid} = optProfile.unwrap()
        CloudLink.read(uuid).then(link => {
            const isCurrent = this.#service.projectProfileService.getValue()
                .mapOr(profile => UUID.equals(profile.uuid, uuid), false)
            if (isCurrent) {this.shared.setValue(link.nonEmpty())}
        }, error => console.warn(error))
    }

    #isOpen(id: UUID.String): boolean {
        return this.#service.projectProfileService.getValue().mapOr(({uuid}) => UUID.toString(uuid) === id, false)
    }

    #releaseClosed(): void {
        if (this.#opening.getValue()) {return}
        const optProfile = this.#service.projectProfileService.getValue()
        if (optProfile.mapOr(({uuid}) => this.editing.holds(UUID.toString(uuid)), false)) {return}
        this.editing.release()
    }

    async #holdOpen(id: UUID.String): Promise<Nullable<CloudEditor>> {
        const editor = await this.editing.hold(id)
        if (!this.#isOpen(id)) {this.#releaseClosed()}
        return editor
    }

    // everything is taken at once, later edits belong to the next save
    #snapshot(profile: ProjectProfile): Snapshot {
        const {uuid, project} = profile
        const meta = ProjectMeta.copy(profile.meta)
        delete meta.radioToken
        const assets = CloudAssets.collect(profile)
        assets.catch(EmptyProcedure) // awaited later, the upload reports it
        return {uuid, id: UUID.toString(uuid), meta, file: new Uint8Array(project.toArrayBuffer()).slice().buffer, assets}
    }

    #upload(snapshot: Snapshot, base: number, progress: Progress.Handler): Promise<void> {
        const upload = async (): Promise<void> => {
            const {uuid, id, meta, file} = snapshot
            const assets = await snapshot.assets
            await CloudAssets.upload(assets, progress)
            const version = await CloudApi.storeVersion(id, base, meta, assets.map(({asset: {id}}) => id), file)
            await CloudLink.write(uuid, {version, modified: meta.modified})
            this.#updateShared()
            this.#changes.notify()
        }
        this.uploading.setValue(true)
        return upload().finally(() => this.uploading.setValue(false))
    }

    // one after the other, each save builds on the version the previous one created
    #update(profile: ProjectProfile): void {
        if (!this.shared.getValue()) {return}
        if (this.#service.cloudAccount.user.isEmpty()) {
            RuntimeNotifier.notify({message: "Saved in this browser only. Log in to update the shared project.", icon: "Warning"})
            return
        }
        const snapshot = this.#snapshot(profile)
        const isEditor = this.editing.holds(snapshot.id)
        this.#uploads.last = this.#uploads.last.then(async () => {
            const held = await Promises.tryCatch(isEditor ? Promise.resolve(null) : this.#holdOpen(snapshot.id))
            if (held.status === "rejected") {return this.#handleFailedUpdate(snapshot, held.error)}
            if (isNotNull(held.value)) {
                const {username, isYou} = held.value
                RuntimeNotifier.notify({
                    message: `Saved in this browser only, ${isYou ? "you are editing it somewhere else" : `${username} is editing`}.`,
                    icon: "Warning"
                })
                return
            }
            const {status, error} = await Promises.tryCatch(CloudLink.read(snapshot.uuid)
                .then(link => link.nonEmpty()
                    ? this.#upload(snapshot, link.unwrap().version, Progress.Empty)
                    : Promise.resolve()))
            if (status === "rejected") {await this.#handleFailedUpdate(snapshot, error)}
        })
    }

    async #handleFailedUpdate(snapshot: Snapshot, error: unknown): Promise<void> {
        const status = error instanceof CloudFailure ? error.status : 0
        if (status === 409) {return this.#resolveConflict(snapshot)}
        console.warn(error)
        if (status === 404) {
            await CloudLink.remove(snapshot.uuid)
            this.#updateShared()
        }
        if (status === 401) {await this.#service.cloudAccount.refresh()}
        RuntimeNotifier.notify({message: `Saved in this browser only. ${CloudFailure.messageOf(error)}`, icon: "Warning"})
    }

    async #resolveConflict(snapshot: Snapshot): Promise<void> {
        const {status, value: versions, error} = await Promises.tryCatch(CloudApi.listVersions(snapshot.id))
        if (status === "rejected") {return this.#report("Could not update the shared project", error)}
        const [latest] = versions
        const choice = await Dialogs.choose({
            headline: "There is a newer version",
            message: `${latest.savedBy ?? "Somebody"} saved "${snapshot.meta.name}" since you opened it.\n`
                + "If you save yours on top, theirs stays in the versions.",
            choices: [{text: "Keep mine in this browser", value: false}, {text: "Save mine on top", value: true}]
        })
        if (!choice.unwrapOrElse(false)) {return}
        const uploaded = await Promises.tryCatch(this.#upload(snapshot, latest.version, Progress.Empty))
        if (uploaded.status === "rejected") {await this.#handleFailedUpdate(snapshot, uploaded.error)}
    }

    async #download(uuid: UUID.Bytes, meta: ProjectMeta, progress: Progress.Handler): Promise<ProjectMeta> {
        await this.#uploads.last
        const id = UUID.toString(uuid)
        const content = await CloudApi.readVersion(id, "latest")
        const link = await CloudLink.read(uuid)
        const exists = await ProjectStorage.exists(uuid)
        if (exists && link.mapOr(({version}) => version === content.version, false)) {return meta}
        await CloudAssets.download(id, content.assets, progress)
        const file = await CloudApi.readProjectFile(id, content.version)
        const cover = content.assets.find(({kind}) => kind === "cover")
        const coverBytes = isDefined(cover) ? Option.wrap(await CloudApi.readAsset(id, cover.id)) : Option.None
        if (exists) {await this.#keepUnsharedChanges(uuid, link)}
        await Workers.Opfs.write(ProjectPaths.projectFile(uuid), new Uint8Array(file))
        if (coverBytes.nonEmpty()) {
            await Workers.Opfs.write(ProjectPaths.projectCover(uuid), new Uint8Array(coverBytes.unwrap()))
        } else if (await Workers.Opfs.exists(ProjectPaths.projectCover(uuid))) {
            await Workers.Opfs.delete(ProjectPaths.projectCover(uuid))
        }
        const current = ProjectMeta.fromJSON(content.meta)
        await Workers.Opfs.write(ProjectPaths.projectMeta(uuid), new TextEncoder().encode(JSON.stringify(current)))
        await CloudLink.write(uuid, {version: content.version, modified: current.modified})
        RuntimeSignal.dispatch(ProjectSignals.StorageUpdated)
        return current
    }

    async #keepUnsharedChanges(uuid: UUID.Bytes, link: Option<CloudLink>): Promise<void> {
        const meta = ProjectMeta.fromJSON(JSON.parse(new TextDecoder().decode(await ProjectStorage.loadMeta(uuid))))
        if (link.mapOr(({modified}) => modified === meta.modified, false)) {return}
        const terminator = new Terminator()
        const project = terminator.own(await Project.loadAnyVersion(this.#service, await ProjectStorage.loadProject(uuid)))
        const profile = new ProjectProfile(uuid, project, meta, await ProjectStorage.loadCover(uuid), true)
        const name = `${meta.name} (my copy)`
        const copied = await Promises.tryCatch(profile.saveAs(Object.assign(ProjectMeta.copy(meta), {name})))
        if (copied.status === "resolved") {copied.value.ifSome(({project}) => terminator.own(project))}
        terminator.terminate()
        if (copied.status === "rejected") {throw copied.error}
        RuntimeNotifier.notify({message: `Your own changes are kept as "${name}".`, icon: "Info"})
    }

    async #readVersion(id: UUID.String, requested: number | "latest", name: string,
                       progress: Progress.Handler): Promise<ProjectProfile> {
        const {version, assets, meta} = await CloudApi.readVersion(id, requested)
        await CloudAssets.download(id, assets, progress)
        const project = await Project.loadAnyVersion(this.#service, await CloudApi.readProjectFile(id, version))
        const cover = assets.find(({kind}) => kind === "cover")
        const profile = new ProjectProfile(UUID.generate(), project, ProjectMeta.fromJSON(meta),
            isDefined(cover) ? Option.wrap(await CloudApi.readAsset(id, cover.id)) : Option.None)
        profile.updateMetaData("name", name)
        return profile
    }

    async #report(headline: string, error: unknown): Promise<void> {
        console.warn(error)
        await RuntimeNotifier.info({headline, message: CloudFailure.messageOf(error)})
    }
}
