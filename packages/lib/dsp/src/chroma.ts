import {int} from "@opendaw/lib-std"
import {AudioData} from "./audio-data"
import {FFT} from "./fft"
import {Window} from "./window"

export namespace Chroma {
    // weights: the strength of each pitch class from C, tonality: 0 (noise) to 1 (every partial sits on one tuning)
    export type Analysis = { readonly weights: Float64Array, readonly tonality: number }

    const Size = 8192
    const Hop = Size >> 1
    const TargetRate = 11025
    const MinFrequency = 65.0
    const MaxFrequency = 2000.0
    // partials 40 dB below the strongest of their frame are ignored
    const PeakFloor = 0.01

    const downmix = ({frames, numberOfFrames}: AudioData, factor: int): Float32Array => {
        const mono = new Float32Array(Math.floor(numberOfFrames / factor))
        for (const channel of frames) {
            for (let index = 0; index < mono.length; index++) {
                let sum = 0.0
                for (let offset = index * factor; offset < (index + 1) * factor; offset++) {sum += channel[offset]}
                mono[index] += sum / (factor * frames.length)
            }
        }
        return mono
    }

    export const analyse = (audio: AudioData): Analysis => {
        const factor = Math.max(1, Math.round(audio.sampleRate / TargetRate))
        const rate = audio.sampleRate / factor
        const mono = downmix(audio, factor)
        const fft = new FFT(Size)
        const window = Window.create(Window.Type.Hanning, Size)
        const real = new Float32Array(Size), imag = new Float32Array(Size), magnitudes = new Float32Array(Hop)
        const from = Math.ceil(MinFrequency * Size / rate), to = Math.min(Hop - 2, Math.floor(MaxFrequency * Size / rate))
        const pitches: Array<number> = []
        const strengths: Array<number> = []
        for (let start = 0; start === 0 || start + Size <= mono.length; start += Hop) {
            for (let index = 0; index < Size; index++) {real[index] = (mono[start + index] ?? 0.0) * window[index]}
            imag.fill(0.0)
            fft.process(real, imag)
            let max = 0.0
            for (let bin = from - 1; bin <= to + 1; bin++) {
                magnitudes[bin] = Math.hypot(real[bin], imag[bin])
                max = Math.max(max, magnitudes[bin])
            }
            if (max < 1e-3) {continue}
            for (let bin = from; bin <= to; bin++) {
                const left = magnitudes[bin - 1], center = magnitudes[bin], right = magnitudes[bin + 1]
                if (center <= left || center < right || center < max * PeakFloor) {continue}
                const a = Math.log(left + 1e-9), b = Math.log(center), c = Math.log(right + 1e-9)
                const frequency = (bin + 0.5 * (a - c) / (a - 2.0 * b + c)) * rate / Size
                pitches.push(69.0 + 12.0 * Math.log2(frequency / 440.0))
                strengths.push(center)
            }
        }
        let cosine = 0.0, sine = 0.0, total = 0.0
        pitches.forEach((pitch, index) => {
            const strength = Math.sqrt(strengths[index])
            cosine += Math.cos(pitch * 2.0 * Math.PI) * strength
            sine += Math.sin(pitch * 2.0 * Math.PI) * strength
            total += strength
        })
        const weights = new Float64Array(12)
        if (total === 0.0) {return {weights, tonality: 0.0}}
        const tuning = Math.atan2(sine, cosine) / (2.0 * Math.PI)
        pitches.forEach((pitch, index) => {
            const position = pitch - tuning
            const nearest = Math.round(position)
            weights[nearest % 12] += strengths[index] * Math.cos((position - nearest) * Math.PI) ** 2.0
        })
        const sum = weights.reduce((sum, weight) => sum + weight, 0.0)
        return {weights: weights.map(weight => weight / sum), tonality: Math.hypot(cosine, sine) / total}
    }
}
