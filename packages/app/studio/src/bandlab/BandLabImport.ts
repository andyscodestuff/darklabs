import {asDefined, clamp, Color, Errors, isAbsent, isDefined, panic, RuntimeNotifier, UUID} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {Files} from "@opendaw/lib-dom"
import {gainToDb, Harmony, PPQN, TimeBase} from "@opendaw/lib-dsp"
import {AudioFileBox, AudioRegionBox, TrackBox, ValueEventCollectionBox} from "@opendaw/studio-boxes"
import {InstrumentFactories, Sample, Validator} from "@opendaw/studio-adapters"
import {ExternalLib, FilePickerAcceptTypes, Project, RegionColorDefaults} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {ChainRecipes, RecipeEffect, RecipeSamples} from "@/ui/devices/panel/ChainRecipes"
import {BandLabProject} from "@/bandlab/BandLabProject"
import {BandLabEffects} from "@/bandlab/BandLabEffects"
import {BandLabReport} from "@/bandlab/BandLabReport"

export type BandLabTrack = {
    source: BandLabProject.Track
    name: string
    place: string
    effects: ReadonlyArray<RecipeEffect>
}

export namespace BandLabImport {
    const labelOf = ({name}: BandLabProject.Track): string => isDefined(name) && name.trim().length > 0 ? name.trim() : "Track"

    // reads the tracks and notes down everything that does not survive
    export const plan = ({tracks, mastering}: BandLabProject.Data, report: BandLabReport): ReadonlyArray<BandLabTrack> => {
        if (isDefined(mastering) && mastering.bypass !== true) {report.missing(`Mastering (${mastering.preset ?? "unknown"})`, "whole song")}
        return tracks.toSorted((left, right) => (left.order ?? 0) - (right.order ?? 0)).map((source, index) => {
            const place = String(index + 1)
            const effects: Array<RecipeEffect> = []
            const {autoPitch, auxSends, automation, patterns, regions} = source
            if (isDefined(autoPitch) && autoPitch.bypass !== true) {
                BandLabEffects.convertAutoPitch(autoPitch).match({
                    none: () => report.missing("AutoPitch", place),
                    some: effect => {
                        effects.push(effect)
                        report.translated("AutoPitch", place)
                    }
                })
            }
            for (const effect of source.effects ?? []) {
                BandLabEffects.convert(effect).match({
                    none: () => report.missing(`${BandLabEffects.nameOf(effect.slug)}${effect.bypass === true ? " (was off)" : ""}`, place),
                    some: ({name, exact, effect: recipe}) => {
                        effects.push(recipe)
                        if (!exact && effect.bypass !== true) {report.translated(name, place)}
                    }
                })
                if (BandLabProject.hasAutomation(effect.automation)) {report.missing("Effect automation", place)}
            }
            if ((auxSends ?? []).some(({sendLevel}) => (sendLevel ?? 0) > 0)) {report.missing("Shared reverb send", place)}
            if (BandLabProject.hasAutomation(automation)) {report.missing("Volume and pan automation", place)}
            if (isDefined(patterns) && patterns.length > 0) {report.missing("Drum patterns", place)}
            if ((regions ?? []).some(({playbackRate, pitchShift}) => (playbackRate ?? 1) !== 1 || (pitchShift ?? 0) !== 0)) {
                report.missing("Clip speed and pitch changes", place)
            }
            return {source, name: labelOf(source), place, effects}
        })
    }

    const createRegions = ({boxGraph}: Project,
                           trackBox: TrackBox,
                           {source: {regions}, name, place}: BandLabTrack,
                           samples: ReadonlyMap<string, Sample>,
                           tempo: number,
                           report: BandLabReport): void => {
        const toPulses = (seconds: number): number => PPQN.secondsToPulses(seconds, tempo)
        const toSeconds = (pulses: number): number => PPQN.pulsesToSeconds(pulses, tempo)
        const clips = (regions ?? []).toSorted((left, right) => left.startPosition - right.startPosition)
        clips.forEach((region, index) => {
            const {sampleId, startPosition, endPosition, sampleOffset, gain, fadeIn, fadeOut, loopLength} = region
            const sample = isDefined(sampleId) ? samples.get(sampleId) : undefined
            if (isAbsent(sample)) {return report.missing("Clips without audio (MIDI or missing files)", place)}
            const position = Math.max(0, Math.round(toPulses(startPosition)))
            // positions are whole pulses, the content moves along so nothing shifts in time
            const shift = toSeconds(position) - startPosition
            const next = clips.at(index + 1)
            const limit = isDefined(next) ? toSeconds(Math.round(toPulses(next.startPosition)) - position) : Number.POSITIVE_INFINITY
            const duration = Math.min(endPosition - startPosition - shift, limit)
            if (duration <= 0) {return report.missing("Clips without length", place)}
            const offset = sampleOffset ?? 0
            const isLooped = isDefined(loopLength) && loopLength > 0
            const loopDuration = isLooped ? loopLength : Math.max(sample.duration, offset + duration)
            const uuid = UUID.parse(sample.uuid)
            const file = boxGraph.findBox<AudioFileBox>(uuid).unwrapOrElse(() => AudioFileBox.create(boxGraph, uuid, box => {
                box.fileName.setValue(sample.name)
                box.endInSeconds.setValue(sample.duration)
            }))
            const events = ValueEventCollectionBox.create(boxGraph, UUID.generate())
            AudioRegionBox.create(boxGraph, UUID.generate(), box => {
                box.regions.refer(trackBox.regions)
                box.file.refer(file)
                box.events.refer(events.owners)
                box.timeBase.setValue(TimeBase.Seconds)
                box.position.setValue(position)
                box.duration.setValue(duration)
                box.loopDuration.setValue(loopDuration)
                box.waveformOffset.setValue(shift)
                box.loopOffset.setValue(toPulses((offset % loopDuration + loopDuration) % loopDuration))
                box.gain.setValue(clamp(gainToDb(gain ?? 1), -96, 24))
                box.fading.in.setValue(toPulses(Math.min(fadeIn ?? 0, duration)))
                box.fading.out.setValue(toPulses(Math.min(fadeOut ?? 0, duration)))
                box.fading.inSlope.setValue(0.5)
                box.fading.outSlope.setValue(0.5)
                box.label.setValue(name)
                box.hue.setValue(RegionColorDefaults.forTrack(trackBox))
            })
        })
    }

    export const build = (project: Project,
                          {metronome: {bpm, signature}, key, volume}: BandLabProject.Data,
                          tracks: ReadonlyArray<BandLabTrack>,
                          samples: ReadonlyMap<string, Sample>,
                          recipeSamples: RecipeSamples,
                          report: BandLabReport): void => {
        const {boxGraph, api, timelineBox, primaryAudioUnitBox} = project
        const tempo = Validator.clampBpm(bpm)
        const toVolume = (gain: number): number => clamp(gainToDb(gain), -96, 6)
        // outside of the history, the import is where the project starts
        boxGraph.beginTransaction()
        timelineBox.bpm.setValue(tempo)
        if (isDefined(signature)) {
            timelineBox.signature.nominator.setValue(clamp(Math.round(signature.notesCount), 1, 32))
            timelineBox.signature.denominator.setValue(clamp(Math.round(signature.noteValue), 1, 32))
        }
        BandLabEffects.parseKey(key ?? "").ifSome(({root, minor}) => {
            timelineBox.keyTrack.root.setValue(root)
            timelineBox.keyTrack.scale.setValue(minor ? Harmony.NaturalMinorBits : Harmony.MajorBits)
        })
        primaryAudioUnitBox.volume.setValue(toVolume(volume ?? 1))
        const end = tracks.reduce((max, track) => {
            const {source, name, effects} = track
            const {audioUnitBox, instrumentBox, trackBox} = api.createInstrument(InstrumentFactories.Tape)
            instrumentBox.label.setValue(name)
            audioUnitBox.volume.setValue(toVolume(source.volume ?? 1))
            audioUnitBox.panning.setValue(clamp(source.pan ?? 0, -1, 1))
            audioUnitBox.mute.setValue(source.isMuted === true)
            audioUnitBox.solo.setValue(source.isSolo === true)
            if (isDefined(source.color) && /^#[0-9a-f]{6}$/i.test(source.color)) {
                trackBox.regionHue.setValue(Math.round(Color.hexToHsl(source.color).h) % 360)
            }
            effects.forEach((effect, index) =>
                ChainRecipes.insertEffect(project, audioUnitBox.audioEffects, effect, recipeSamples, index))
            createRegions(project, trackBox, track, samples, tempo, report)
            return (source.regions ?? []).reduce((last, {endPosition}) => Math.max(last, endPosition), max)
        }, 0)
        const bar = PPQN.fromSignature(timelineBox.signature.nominator.getValue(), timelineBox.signature.denominator.getValue())
        const songEnd = Math.ceil(PPQN.secondsToPulses(end, tempo) / bar) * bar
        timelineBox.durationInPulses.setValue(Math.max(timelineBox.durationInPulses.getValue(), songEnd + 4 * bar))
        boxGraph.endTransaction()
    }

    const notesOf = ({lyrics}: BandLabProject.Data, report: BandLabReport): string => [
        // two spaces keep a line break in Markdown
        (lyrics?.content ?? "").trim().replace(/[ \t]*\r?\n(?=[^\r\n])/g, "  \n"), report.isEmpty ? "" : `BandLab import\n\n${report.toString()}`
    ].filter(text => text.length > 0).join("\n\n---\n\n")

    export const run = async (service: StudioService): Promise<void> => {
        const picked = await Promises.tryCatch(Files.open({types: [FilePickerAcceptTypes.ZipFileType]}))
        if (picked.status === "rejected") {
            if (Errors.isAbort(picked.error)) {return}
            return panic(String(picked.error))
        }
        const file = picked.value.at(0)
        if (isDefined(file)) {return importFile(service, file)}
    }

    export const importFile = async (service: StudioService, file: File): Promise<void> => {
        const {status, error} = await Promises.tryCatch(load(service, file))
        if (status === "resolved" || Errors.isAbort(error)) {return}
        console.warn(error)
        await RuntimeNotifier.info({
            headline: "Could not import the BandLab project",
            message: error instanceof Error ? error.message : String(error)
        })
    }

    const load = async (service: StudioService, file: File): Promise<void> => {
        const {status, value: JSZip, error} = await ExternalLib.JSZip()
        if (status === "rejected") {return panic(String(error))}
        const zip = await Promises.tryCatch(JSZip.loadAsync(await file.arrayBuffer()))
        if (zip.status === "rejected") {
            console.warn(zip.error)
            return panic("This file can't be opened as a ZIP. Export the project from BandLab again.")
        }
        const {files} = zip.value
        const entries = Object.entries(files).filter(([path, {dir}]) => !dir && !path.startsWith("__MACOSX/"))
        const projectEntry = entries.find(([path]) => /(^|\/)project\.json$/.test(path))
        if (isAbsent(projectEntry)) {return panic("This ZIP has no project.json. Use the ZIP the BandLab export button saved.")}
        const [projectPath, projectFile] = projectEntry
        const parsed = BandLabProject.parse(await projectFile.async("string"))
        if (parsed.isEmpty()) {return panic("The project.json in this ZIP can't be read as a BandLab project.")}
        const data = parsed.unwrap()
        if (!await service.projectProfileService.approveLosingChanges()) {return}
        const root = projectPath.slice(0, -"project.json".length)
        const audio = new Map(entries.filter(([path]) => path.startsWith(`${root}audio/`))
            .map(([path, entry]) => [path.slice(`${root}audio/`.length).replace(/\.[^.]+$/, ""), entry]))
        const report = new BandLabReport()
        const tracks = plan(data, report)
        const labels = new Map<string, string>()
        tracks.forEach(({source, name}) => source.regions?.forEach(({sampleId}) => {
            if (isDefined(sampleId) && !labels.has(sampleId)) {labels.set(sampleId, name)}
        }))
        const controller = new AbortController()
        const dialog = RuntimeNotifier.progress({headline: "Importing BandLab project...", cancel: () => controller.abort()})
        const {status: importStatus, error: importError, value: result} = await Promises.tryCatch((async () => {
            const samples = new Map<string, Sample>()
            const wanted = Array.from(labels).filter(([id]) => audio.has(id))
            for (const [index, [id, name]] of wanted.entries()) {
                controller.signal.throwIfAborted()
                dialog.message = `Loading ${name} (${index + 1}/${wanted.length})`
                const arrayBuffer = await asDefined(audio.get(id)).async("arraybuffer")
                // bpm 0 is 'unknown' and skips the tempo detection
                const imported = await Promises.tryCatch(service.sampleService.importFile({name, bpm: 0, arrayBuffer}))
                if (imported.status === "resolved") {
                    samples.set(id, imported.value)
                } else {
                    console.warn(`Could not import '${name}' (${id})`, imported.error)
                    report.missing("Recordings that could not be read", name)
                }
            }
            controller.signal.throwIfAborted()
            dialog.message = "Loading effects"
            const recipeSamples = await ChainRecipes.load(service.sampleService, tracks.flatMap(({effects}) => effects))
            controller.signal.throwIfAborted()
            return {samples, recipeSamples}
        })())
        dialog.terminate()
        if (importStatus === "rejected") {return Promise.reject(importError)}
        const project = Project.new(service)
        build(project, data, tracks, result.samples, result.recipeSamples, report)
        const songName = data.song?.name?.trim() ?? ""
        service.projectProfileService.setProject(project, songName.length > 0 ? songName : "BandLab Project")
        const notes = notesOf(data, report)
        if (notes.length > 0) {service.profile.updateMetaData("notepad", notes)}
        await RuntimeNotifier.info({
            headline: "BandLab project imported",
            message: report.isEmpty ? "Everything came along." : `${report.toString()}\n\nThis list is also in Lyrics/Notes.`
        })
    }
}
