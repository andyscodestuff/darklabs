globalThis.DarklabsReport = (() => {
    const escape = value => String(value ?? "").replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)
    const time = seconds => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(3).padStart(6, "0")}`
    const link = (url, label) => /^https:\/\//.test(url ?? "")
        ? `<a href="${escape(url)}" target="_blank" rel="noreferrer">${escape(label)}</a>` : escape(label)
    const table = (heads, rows) => rows.length === 0 ? "" :
        `<table><tr>${heads.map(head => `<th>${head}</th>`).join("")}</tr>${rows
            .map(cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</table>`
    const fileName = url => url.split("?")[0].split("/").at(-1)
    const audio = (url, label) => /^https:\/\//.test(url ?? "")
        ? `${link(url, label)}<br><audio controls preload="none" src="${escape(url)}"></audio>` : "no audio link"
    const automated = automation => Object.entries(automation ?? {})
        .filter(([, points]) => Array.isArray(points) && points.length > 0)
        .map(([name, points]) => `${name} (${points.length} points)`).join(", ")
    const effect = ({slug, bypass, params, automation}) => [
        `${escape(slug)}${bypass ? " <em>off</em>" : ""}`,
        Object.entries(params ?? {}).map(([name, value]) => `${escape(name)} <b>${escape(value)}</b>`).join(" &middot; "),
        escape(automated(automation))
    ]
    const track = (entry, samples) => {
        const {name, type, volume, pan, isMuted, isSolo, soundbank, samplerKit, autoPitch, effectsData} = entry
        const instrument = soundbank ?? samplerKit
        const facts = [`type ${type}`, `volume ${volume}`, `pan ${pan}`, isMuted && "muted", isSolo && "solo",
            instrument && `instrument ${typeof instrument === "string" ? instrument : JSON.stringify(instrument)}`,
            autoPitch && !autoPitch.bypass && `AutoPitch ${autoPitch.slug}, ${autoPitch.tonic} ${autoPitch.scale}, mix ${autoPitch.mix}`,
            automated(entry.automation) && `automation: ${automated(entry.automation)}`].filter(Boolean)
        const clips = (entry.regions ?? []).map(region => {
            const sample = samples.get(region.sampleId)
            return [time(region.startPosition), time(region.endPosition), time(region.sampleOffset), escape(region.gain),
                `${escape(region.fadeIn)} / ${escape(region.fadeOut)}`, escape(region.playbackRate), escape(region.pitchShift),
                escape(region.loopLength), link(sample?.file, sample?.file ? fileName(sample.file) : region.sampleId)]
        })
        const preset = effectsData?.displayName && effectsData.displayName !== "None"
            ? `<p>Preset: ${link(effectsData.link, effectsData.displayName)}</p>` : ""
        return `<section><h3>${entry.order + 1}. ${escape(name)}</h3><p>${escape(facts.join(" · "))}</p>${
            table(["Start", "End", "Trim", "Gain", "Fades (s)", "Speed", "Pitch", "Loop", "Audio"], clips)}${preset}${
            table(["Effect", "Settings", "Automation"], (entry.effects ?? []).map(effect))}</section>`
    }
    const title = project => project.song?.name ?? "BandLab project"
    const render = project => {
        const samples = new Map(project.samples.map(sample => [sample.id, sample]))
        const tracks = project.tracks.toSorted((first, second) => first.order - second.order)
        const users = id => tracks.filter(({regions}) => (regions ?? []).some(({sampleId}) => sampleId === id))
            .map(({order, name}) => `${order + 1}. ${name}`).join(", ")
        const files = project.samples.filter(({file}) => file).map(({id, file, duration}) =>
            [audio(file, fileName(file)), escape(users(id) || "not used by a clip"), time(duration)])
        const {bpm, signature} = project.metronome ?? {}
        return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">
<title>${escape(title(project))} - BandLab export</title><style>
body{font:15px/1.5 system-ui,sans-serif;background:#0b0b0c;color:#ddd;max-width:75rem;margin:2rem auto;padding:0 1rem}
a{color:#ff6257}h1,h2,h3,b{color:#fff}section{background:#161719;border-radius:.5rem;padding:.5rem 1rem 1rem;margin:1rem 0;overflow-x:auto}
table{border-collapse:collapse;width:100%;margin:.5rem 0}td,th{text-align:left;padding:.35rem .75rem .35rem 0;border-bottom:1px solid #2a2b2e;vertical-align:top}
audio{height:2rem;width:18rem}pre{white-space:pre-wrap;font:inherit}em{color:#999}</style></head><body>
<h1>${escape(title(project))}</h1>
<p>${escape([bpm && `${bpm} BPM`, signature && `${signature.notesCount}/${signature.noteValue}`, project.key,
            `${tracks.length} tracks`, `volume ${project.volume}`].filter(Boolean).join(" · "))}</p>
<section><h2>Audio</h2><p id="access">Checking if other sites can load the audio...</p>${
            table(["File", "Used by", "Length"], [
                ...(project.mixdown?.file ? [[audio(project.mixdown.file, "Full mixdown"), "", time(project.mixdown.duration)]] : []),
                ...files])}</section>
<h2>Tracks</h2>${tracks.map(entry => track(entry, samples)).join("")}
${project.mastering ? `<section><h2>Mastering</h2><pre>${escape(JSON.stringify(project.mastering, null, 2))}</pre></section>` : ""}
${project.lyrics?.content ? `<section><h2>Lyrics</h2><pre>${escape(project.lyrics.content)}</pre></section>` : ""}
<script type="application/json" id="bandlab-project">${JSON.stringify(project).replaceAll("<", "\\u003c")}</script>
<script>
const access = document.getElementById("access"), first = document.querySelector("audio")
if (first === null) {access.textContent = "This project has no audio links."}
else {
    const stop = new AbortController()
    fetch(first.src, {signal: stop.signal}).then(response => {
        access.textContent = response.ok ? "Other sites can load the audio directly." : "The audio link answered with error " + response.status + "."
        stop.abort()
    }, () => {access.textContent = "Other sites can't load the audio directly, so download the files below."})
}
</script></body></html>`
    }
    return {render, title}
})()
