const e=`# Darklabs Export for BandLab

Saves the BandLab project you have open as one ZIP file: all audio, tracks, clips, effects and settings.

1. Open \`chrome://extensions\` and turn on **Developer mode**.
2. Click **Load unpacked** and pick this folder. Keep the folder, the extension runs from it.
3. Save your project in BandLab, then refresh the page.
4. Click the red **Export** button at the bottom right.
5. In Darklabs, click **Import BandLab** on the home screen and pick the ZIP.

The extension only reads project data the page has already loaded. It never reads your login. Your browser sends its BandLab cookies along when the extension loads audio from BandLab, as it does when you open a link. Keep the ZIP private, the audio links in it may work for anyone.

| File | What it is |
|---|---|
| \`project.html\` | Overview with players, clips and effect settings |
| \`project.json\` | The raw project, for the Darklabs importer |
| \`audio/\` | Every recording, named after its id in the project, in the quality it was uploaded if BandLab still has that |
| \`audio-log.txt\` | Every audio address that was tried, and the answer |
| \`mixdown.m4a\` | The full mixdown, if there is one |
`;export{e as default};
//# sourceMappingURL=README.1bda6d9f-e39c-4439-bebe-d66b118b831a.js.map
