import {describe, expect, it} from "vitest"
import {Chroma} from "./chroma"
import {ChordDetection} from "./chord-detection"
import {Harmony} from "./harmony"
import {AudioData} from "./audio-data"

const Rate = 44100

const random = (() => {
    let seed = 1
    return () => (seed = seed * 16807 % 2147483647) / 2147483647 * 2 - 1
})()

const render = (seconds: number, chords: ReadonlyArray<ReadonlyArray<number>>, tuning: number, drums: number): AudioData => {
    const audio = AudioData.create(Rate, seconds * Rate, 1)
    const [frame] = audio.frames
    for (let index = 0; index < frame.length; index++) {
        const time = index / Rate
        const chord = chords[Math.floor(time) % Math.max(1, chords.length)] ?? []
        let sum = 0
        chord.forEach(pitch => {
            const phase = 2 * Math.PI * 440 * 2 ** ((pitch + tuning - 69) / 12) * time
            for (let partial = 1; partial <= 6; partial++) {sum += Math.sin(phase * partial) / partial}
        })
        const beat = time % 0.5
        const hit = random() * Math.exp(-beat * 20) + Math.sin(30 * Math.exp(-beat * 30)) * Math.exp(-beat * 8)
        frame[index] = sum * 0.08 + hit * drums
    }
    return audio
}

const triad = (root: number, minor: boolean) => [root - 12, root, root + (minor ? 3 : 4), root + 7]
const keyOf = (audio: AudioData) => ChordDetection.detectKey(Chroma.analyse(audio).weights).unwrap("key")

describe("Chroma", () => {
    it("finds every major and minor key, detuned and with drums on top", () => {
        for (let root = 0; root < 12; root++) {
            const base = 48 + root
            const major = [triad(base, false), triad(base + 5, false), triad(base + 7, false), triad(base, false)]
            const minor = [triad(base, true), triad(base + 8, false), triad(base + 5, true), triad(base + 7, true)]
            expect(keyOf(render(8, major, 0.3, 0.3))).toEqual({root, bits: Harmony.MajorBits})
            expect(keyOf(render(8, minor, -0.2, 0.3))).toEqual({root, bits: Harmony.NaturalMinorBits})
        }
    }, 60_000)
    it("rates noise and drums as not tonal", () => {
        const music = Chroma.analyse(render(8, [triad(48, false)], 0, 0.3)).tonality
        const drums = Chroma.analyse(render(8, [], 0, 0.5)).tonality
        expect(music).toBeGreaterThan(0.35)
        expect(drums).toBeLessThan(0.03)
    })
    it("handles silence and very short audio", () => {
        expect(Chroma.analyse(render(1, [], 0, 0)).tonality).toBe(0)
        expect(Chroma.analyse(AudioData.create(Rate, 10, 1)).tonality).toBe(0)
    })
})
