const n=`{
  "manifest_version": 3,
  "name": "Darklabs Export for BandLab",
  "version": "0.3.1",
  "description": "Saves the BandLab project you have open, with its audio, as one ZIP file.",
  "host_permissions": ["https://static.bandlab.com/*"],
  "background": {"service_worker": "background.js"},
  "content_scripts": [{
    "matches": ["https://www.bandlab.com/*"],
    "js": ["bridge.js"],
    "run_at": "document_start"
  }, {
    "matches": ["https://www.bandlab.com/*"],
    "js": ["zip.js", "audio.js", "report.js", "capture.js"],
    "run_at": "document_start",
    "world": "MAIN"
  }]
}
`;export{n as default};
//# sourceMappingURL=manifest.1bda6d9f-e39c-4439-bebe-d66b118b831a.js.map
