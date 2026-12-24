export namespace StudioFeatures {
    // set one to true to bring the hidden feature back
    export const liveRooms: boolean = false
    export const webclap: boolean = false
    export const community: boolean = false
    export const tour: boolean = false
    export const modulation: boolean = false
    export const analysis: boolean = false
    export const sampleEditor: boolean = false
    export const stepRecording: boolean = false
    export const clipLauncher: boolean = false
    export const harmonyTracks: boolean = false
    export const noteChance: boolean = false
    export const internalPages: boolean = false
    // reports visits and crashes to openDAW's own servers
    export const telemetry: boolean = false

    const HiddenDevices: ReadonlySet<string> = new Set([
        "Apparat", "Werkstatt", "Spielwerk",
        "InstrumentComposite", "MIDIOutput",
        "AudioEffectComposite", "StereoComposite", "MidSideComposite", "FrequencySplit", "AudioFxBundler", "Sink",
        "MidiFxBundler", "Euclid", "NoteFilter", "Zeitgeist"
    ])

    const WebClapDevices: ReadonlySet<string> = new Set(["Wclap", "WclapMidi"])

    export const offersDevice = (key: string): boolean =>
        !HiddenDevices.has(key) && (webclap || !WebClapDevices.has(key))
}
