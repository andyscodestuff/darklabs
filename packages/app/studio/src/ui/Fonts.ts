import {FontFaceProperties} from "@opendaw/lib-dom"

const figtree = (weight: 500 | 600 | 700): FontFaceProperties => ({
    "font-family": "Figtree",
    "font-weight": weight,
    "font-style": "normal",
    "src": `/fonts/figtree-${weight}.woff2`
})

export const Fonts = {
    Regular: figtree(500),
    SemiBold: figtree(600),
    Bold: figtree(700)
}
