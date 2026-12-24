import {isDefined, isInstanceOf, Option, Progress, RuntimeNotifier} from "@opendaw/lib-std"
import {Promises} from "@opendaw/lib-runtime"
import {AudioData, bpm, ChordDetection, Chroma, Harmony, TimeBase} from "@opendaw/lib-dsp"
import {
    AnyRegionBoxAdapter,
    AudioFileBoxAdapter,
    AudioRegionBoxAdapter,
    AudioUnitBoxAdapter,
    PlayfieldDeviceBoxAdapter,
    Validator
} from "@opendaw/studio-adapters"
import {Project} from "@opendaw/studio-core"
import {StudioService} from "@/service/StudioService"
import {HarmonyDetection} from "@/service/HarmonyDetection"

export namespace ProjectAnalysis {
    export type Tempo = { readonly tempo: bpm, readonly seconds: number }

    // drums alone stay below, a full beat with loud drums reaches 0.05 and more
    const MinTonality = 0.03

    // the measurement is off by up to 0.15 percent
    export const snapTempo = (value: bpm): bpm => {
        const snapped = [Math.round(value), Math.round(value * 2.0) / 2.0]
            .find(candidate => Math.abs(value / candidate - 1.0) < 0.002)
        return snapped ?? Math.round(value * 10.0) / 10.0
    }

    // files at half or double time support each other, the longest of the winning group names the tempo
    export const pickTempo = (tempos: ReadonlyArray<Tempo>): Option<bpm> => {
        const agree = (left: bpm, right: bpm): boolean =>
            [0.5, 1.0, 2.0].some(factor => Math.abs(left * factor / right - 1.0) < 0.015)
        const support = ({tempo}: Tempo): number => tempos
            .filter(other => agree(tempo, other.tempo))
            .reduce((sum, {seconds}) => sum + seconds, 0.0)
        return Option.wrap(tempos.toSorted((left, right) => support(right) - support(left) || right.seconds - left.seconds).at(0))
            .map(({tempo}) => tempo)
    }

    // audio in seconds keeps its distance to the earliest recording, so takes stay in sync with each other
    export const applyTempo = ({editing, timelineBox: {bpm: field}, rootBoxAdapter}: Project, tempo: bpm): void => {
        const ratio = tempo / field.getValue()
        const tracks = rootBoxAdapter.audioUnits.adapters()
            .flatMap(unit => unit.tracks.collection.adapters())
            .map(track => track.regions.collection.asArray().slice())
            .filter(regions => regions.length > 0 && regions.every(region =>
                isInstanceOf(region, AudioRegionBoxAdapter) && region.timeBase === TimeBase.Seconds))
        const anchor = tracks.flat().reduce((min, {position}) => Math.min(min, position), Number.POSITIVE_INFINITY)
        const moves = tracks.flatMap(regions => {
            const starts: Array<{ region: AnyRegionBoxAdapter, position: number }> = []
            regions.reduce((end, region) => {
                const position = Math.max(end, Math.round(anchor + (region.position - anchor) * ratio))
                starts.push({region, position})
                return Math.ceil(position + region.duration * ratio - 1e-3)
            }, 0)
            return starts
        })
        editing.modify(() => {
            field.setValue(tempo)
            moves.forEach(({region, position}) => region.box.position.setValue(position))
        })
    }

    const audibleUnits = ({rootBoxAdapter}: Project): ReadonlyArray<AudioUnitBoxAdapter> =>
        rootBoxAdapter.audioUnits.adapters().filter(unit => !unit.box.mute.getValue())

    const audibleRegions = (units: ReadonlyArray<AudioUnitBoxAdapter>): ReadonlyArray<AnyRegionBoxAdapter> => units
        .flatMap(unit => unit.tracks.collection.adapters())
        .filter(track => track.enabled.getValue())
        .flatMap(track => track.regions.collection.asArray().filter(region => !region.mute))

    const audibleAudio = (project: Project): ReadonlyArray<AudioRegionBoxAdapter> => audibleRegions(audibleUnits(project))
        .filter((region): region is AudioRegionBoxAdapter => isInstanceOf(region, AudioRegionBoxAdapter))

    const readFile = async (file: AudioFileBoxAdapter): Promise<Option<AudioData>> => {
        const {status, value, error} = await Promises.tryCatch(file.audioData)
        if (status === "resolved") {return Option.wrap(value)}
        RuntimeNotifier.notify({message: `Could not read '${file.fileName}': ${String(error)}`, icon: "Warning"})
        return Option.None
    }

    const notifyNothing = (message: string): void => RuntimeNotifier.notify({message, icon: "Info"})

    export const detectTempo = async (service: StudioService): Promise<void> => {
        const {project, sampleService: {bpmDetector}} = service
        const {timelineBox: {tempoTrack: {enabled}}, timelineBoxAdapter: {tempoTrackEvents}} = project
        if (enabled.getValue() && tempoTrackEvents.mapOr(({events}) => !events.isEmpty(), false)) {
            return notifyNothing("Tempo automation is on. Turn it off to set the BPM automatically")
        }
        const files = new Set(audibleAudio(project).map(({file}) => file))
        if (files.size === 0) {return notifyNothing("Add a beat or a loop first, the BPM is read from audio")}
        const tempos: Array<Tempo> = []
        for (const file of files) {
            const audio = await readFile(file)
            if (audio.isEmpty()) {continue}
            const data = audio.unwrap()
            const detected = await bpmDetector.detect(data, Progress.Empty)
            detected.ifSome(tempo => tempos.push({tempo, seconds: data.numberOfFrames / data.sampleRate}))
        }
        if (!service.optProject.contains(project)) {return}
        pickTempo(tempos).match({
            none: () => notifyNothing("Couldn't find a steady beat"),
            some: detected => {
                const tempo = Validator.clampBpm(snapTempo(detected))
                applyTempo(project, tempo)
                notifyNothing(`BPM set to ${tempo}`)
            }
        })
    }

    const centsOf = (region: AudioRegionBoxAdapter): number => region.asPlayModeSignalsmith.mapOr(({cents}) => cents,
        region.asPlayModeTimeStretch.mapOr(({cents}) => cents, 0))

    export const detectKey = async (service: StudioService): Promise<void> => {
        const {project} = service
        const {editing, timelineBoxAdapter: {keyTrack}, tempoMap} = project
        const weights = new Float64Array(12)
        const add = (source: ArrayLike<number>, amount: number, semitones: number): void => {
            for (let index = 0; index < 12; index++) {weights[((index + semitones) % 12 + 12) % 12] += source[index] * amount}
        }
        const {notes} = HarmonyDetection.fromRegions(audibleRegions(audibleUnits(project)
            .filter(unit => !unit.inputAdapter.mapOr(input => isInstanceOf(input, PlayfieldDeviceBoxAdapter), false))))
        notes.forEach(({position, duration, pitch}) =>
            weights[pitch % 12] += tempoMap.intervalToSeconds(position, position + duration))
        const analyses = new Map<AudioFileBoxAdapter, Option<Chroma.Analysis>>()
        for (const region of audibleAudio(project)) {
            const {file} = region
            if (!analyses.has(file)) {
                analyses.set(file, (await readFile(file)).map(audio => Chroma.analyse(audio)))
            }
            const analysis = analyses.get(file)
            if (isDefined(analysis)) {
                analysis.ifSome(({weights, tonality}) => {
                    if (tonality < MinTonality) {return}
                    add(weights, tonality * tempoMap.intervalToSeconds(region.position, region.complete), Math.round(centsOf(region) / 100.0))
                })
            }
        }
        if (!service.optProject.contains(project)) {return}
        if (notes.length === 0 && analyses.size === 0) {return notifyNothing("Add some music first, the key is read from audio and notes")}
        ChordDetection.detectKey(weights).match({
            none: () => notifyNothing("Couldn't find a key, drums alone don't have one"),
            some: key => {
                editing.modify(() => {
                    keyTrack.object.root.setValue(key.root)
                    keyTrack.object.scale.setValue(key.bits)
                })
                notifyNothing(`Key set to ${Harmony.keyName(key)}`)
            }
        })
    }
}
