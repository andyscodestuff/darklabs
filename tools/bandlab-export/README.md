# Darklabs Export for BandLab

Saves the BandLab project you have open as one HTML file with its audio links, tracks, clips, effects and settings.

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick this folder.
3. Save your project in BandLab, then refresh the page.
4. Click the red **Export** button at the bottom right.

The extension only reads project data the page has already loaded. It never reads your login. Keep the HTML private, the audio links in it may work for anyone.

The raw project is in the HTML as JSON, in `<script id="bandlab-project">`.
