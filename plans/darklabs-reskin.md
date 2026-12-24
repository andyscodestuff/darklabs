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

The founder's BandLab chain in `ChainRecipes`, one card per effect. Read off the screenshot: gate, de-esser threshold and frequency, reverb mix, size and tone. Estimated from the knob angles: compressor, delay, both equalizers.

- DeEsser is a two-band `FrequencySplit` at 6392 Hz with a compressor on the upper band. Narrow bands do not work: the split is subtractive, neighbouring bands cancel and the tone gets louder.
- Graphic EQ is the 7-band curve fitted to the 5 bands of Revamp (0.3 dB off on average, 1 dB at most).
- EQ3-M is loaded switched off, as in the original.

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
