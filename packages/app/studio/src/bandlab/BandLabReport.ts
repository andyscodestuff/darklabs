import {isDefined} from "@opendaw/lib-std"

export class BandLabReport {
    readonly #translated: Map<string, Array<string>>
    readonly #missing: Map<string, Array<string>>

    constructor() {
        this.#translated = new Map()
        this.#missing = new Map()
    }

    // the settings came along but were never compared by ear or measurement
    translated(what: string, where: string): void {BandLabReport.#add(this.#translated, what, where)}
    missing(what: string, where: string): void {BandLabReport.#add(this.#missing, what, where)}

    get isEmpty(): boolean {return this.#translated.size === 0 && this.#missing.size === 0}

    toString(): string {
        const section = (title: string, entries: Map<string, Array<string>>): string => entries.size === 0 ? ""
            : [title, ...Array.from(entries, ([what, places]) => `- ${what}: ${BandLabReport.#join(places)}`)].join("\n")
        return [
            section("Not imported", this.#missing),
            section("Imported, may sound a bit different", this.#translated)
        ].filter(text => text.length > 0).join("\n\n")
    }

    static #join(places: ReadonlyArray<string>): string {
        const tracks = places.filter(place => /^\d+$/.test(place))
        const others = places.filter(place => !tracks.includes(place))
        return [...(tracks.length === 0 ? [] : [`${tracks.length === 1 ? "track" : "tracks"} ${tracks.join(", ")}`]), ...others].join(", ")
    }

    static #add(entries: Map<string, Array<string>>, what: string, where: string): void {
        const places = entries.get(what)
        if (!isDefined(places)) {
            entries.set(what, [where])
        } else if (!places.includes(where)) {
            places.push(where)
        }
    }
}
