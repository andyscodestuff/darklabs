# Darklabs reskin

Goal: a simple browser studio on top of the openDAW engine. Frontend and feature set change, the project format and the engine do not.

## Decisions

- Removed: video export, screen recorder, cloud backup providers, Stage website, Shadertoy, agent relay, script editor, code editors of Apparat, Werkstatt and Spielwerk. Their boxes and engine side stay, so old projects load.
- Hidden through `StudioFeatures`: live rooms, WebCLAP, community, clip launcher, modulators and other expert features. Flip the flag to bring one back.
- Layout: two-row header, coloured tracks, bottom tabs (Effects, Editor, Mixer, Lyrics/Notes, Sounds).
- Each instrument track gets its own hue on creation. The user can change it in the track menu.
- Effects panel: presets on the left, the effect chain as cards, volume and pan on the right. The Tape device of a plain audio track is hidden, its menu brings it back.
- `ChainRecipes` ships the built-in chain presets, so they work without the cloud library. Loading one replaces the chain in one undo step.
- Record uses the selected track when no track was armed by hand.

## Effect library

openDAW's server only answers its own sites, so the effect plugins (WebCLAP) and the presets without samples ship in `packages/app/studio/public/library`. `node scripts/library.mjs` copies them again from openDAW's catalogue. License, credits and source link of each are in the `index.json` files, the effect list shows license and source.

- Left out: instrument plugins (Surge XT and Odin2 are above the 25 MiB of Cloudflare Pages), presets that need openDAW's samples, script devices.
- The loader for a user's own bundles stays hidden (`StudioFeatures.webclap`): plugin pages run on the studio's origin until `VITE_WCLAP_ORIGIN` names a separate one.

## SWG MAIN preset

The founder's BandLab chain in `ChainRecipes`, one card per effect. A 65 s test signal (impulses, sweeps, level steps, bursts, pink noise) was exported from BandLab once per effect and once through the whole chain. The settings are fitted to those exports.

- DIGI Comp is a fast peak compressor: 3:1 at -15 dB with 6 dB makeup.
- Noise Gate has no hard edge, it fades in from -48.5 to about -34 dB. Three gates in series follow it in steps, about 1 dB off.
- DeEsser turns the whole signal down, not only the highs. The compressor listens to a silent, high-passed cell.
- D-Delay raises the dry signal by 3.8 dB, a cell with a Stereo Tool does this. The echo is one quiet, band-limited repeat at 376 ms.
- Graphic EQ fits into one Revamp within 0.1 dB.
- Studio Reverb is a Convolver with the measured response, `public/impulses/swg-room.wav`.
- EQ3-M is loaded switched off, as in the original, and is not measured.

The effects live in `SwgEffects`. SWG MAIN is built from that list, and the effect browser and Spotlight offer each one on its own (tag `swg`). There EQ3-M is switched on.

Exports of our chain from a 48 kHz file stay within about 0.6 dB of BandLab in level and tone, the gate region within 1.5 dB. A 44.1 kHz WAV loses about 2.4 dB above 9 kHz, with or without effects: the region player interpolates linearly to the 48 kHz engine.

## Acceptance test

0. Add Effect lists 80 entries, each loads and passes audio.

1. Drop an audio file, load a preset: the sound changes. Switch all effects off: the dry sound is back.
2. Drag an effect card to reorder, remove one with its X, undo.
3. Select an audio track, press record: a take appears on that track.
4. Save, reopen, export a mixdown.

## Open

- Own server for samples, soundfonts and live rooms (still openDAW's addresses).
- Accounts and cloud saves.
- Contact details of the operator on `ImprintPage` and `PrivacyPage`.
- SoundCloud upload uses openDAW's app and server, it needs its own registration.

## Hosting on Cloudflare Pages

`npm run build`, then `npm run pages`. Upload `dist-pages`. The script writes the isolation headers, gzips the onnx runtime (Pages takes no file above 25 MiB) and asks search engines to stay out (`X-Robots-Tag`), remove that line for the launch.

Automatic: `.github/workflows/cloudflare.yml` builds every push to `main` and puts the result on the `cloudflare` branch. Connect that branch in Cloudflare Pages without a build command. The branch holds one commit, never edit it.

## Automatic BPM and key

Two "Auto" buttons in the header, next to the tempo and the key (`ProjectAnalysis`). Muted tracks and regions are left out.

- **BPM** is measured from every audio file in the project, the tempo most of the audio agrees on wins. Recordings keep their distance in seconds to the earliest one, so takes stay in sync with the beat. It refuses when tempo automation is active.
- **Key** uses the pitch classes of the audio (`Chroma` in lib-dsp) plus the notes of all instruments except Playfield. Drums alone report no key.
- The tempo detector (`crates/stretch/src/tempo.rs`) now weighs the repeats after 2, 4 and 8 beats. On 86 generated beats (72 to 186 bpm, five patterns) it went from 19 wrong results to none, 18 are read at half or double time. Loops too short for four slow beats use the previous weights.

## Preset files

"Load Preset" and "Export Preset" sit below "Save Preset" in the effects panel. Export writes the current chain as an `.opb`, without adding it to the list. Load adds the file to the list under its file name and puts it on the track, where several effects arrive in one FX Bundler. The files carry no audio: Load fetches the sounds of the built-in SWG effects from the site, a user's own samples inside an effect are not included.

## BandLab export

`tools/bandlab-export` is an unpacked Chrome extension. It keeps the project data that the open BandLab page loads and saves it as one ZIP: every recording, the mixdown, a readable `project.html`, and the raw `project.json`, which a later importer reads. The project links to converted copies (`samples-formatted`), so the upload next to it (`samples-original`) is tried first. Audio is loaded by the page first and by the extension's background worker if the page may not.

## BandLab import

"Import BandLab" on the home screen, in the Import menu and in Spotlight opens the ZIP of the export extension as a new project (`src/bandlab`).

- `BandLabProject` checks the `project.json`, `BandLabEffects` turns settings into chain recipes, `BandLabReport` collects what is left out, `BandLabImport` builds the project outside of the undo history.
- Clips stay in seconds. Positions are whole pulses, the rounding goes into the waveform offset, so nothing moves in time. The whole recording stays behind each clip, its edges can be pulled out again.
- Effects with exactly the measured SWG settings use the measured recipe. Other settings are scaled from it and listed as "may sound a bit different". The limits of the compressor follow the usual soft knee curve and its automatic makeup.
- EQ3-M: the bands were estimated from a mixdown, shelves at 100 Hz and 8 kHz fit far better than at 320 Hz and 3.2 kHz.
- Not imported yet, always listed: mastering, the shared reverb send, automation, MIDI and drum patterns, clip speed and pitch, and the effects without a counterpart (`compr1176`, `backCompr`, `la2aCompr`, `reverbHybrid`, `univerb`, `bossCE5`, `autoPan`, `beatSyncDelay2`, `overdrive`).
- The lyrics and the list land in Lyrics/Notes.

## Documentation

`/documentation` explains saving, loading, bundles, exporting a song and the move from BandLab. The screenshots show a made-up project. The extension ZIP is packed in the browser from `tools/bandlab-export`, so it cannot fall behind the code.
