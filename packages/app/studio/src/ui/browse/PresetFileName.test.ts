import {describe, expect, it} from "vitest"
import {PresetFileName} from "./PresetFileName"

describe("PresetFileName", () => {
    it("writes a name the file picker accepts", () => {
        expect(PresetFileName.fromName("SWG MAIN")).toBe("SWG MAIN.opb")
        expect(PresetFileName.fromName("Lead/Vox: 2?")).toBe("Lead-Vox- 2-.opb")
    })
    it("reads the preset name from the file, without extension and download counter", () => {
        expect(PresetFileName.toName("My Vocal.opb").unwrap()).toBe("My Vocal")
        expect(PresetFileName.toName("My Vocal (1).opb").unwrap()).toBe("My Vocal")
        expect(PresetFileName.toName("Verse 2.OPB").unwrap()).toBe("Verse 2")
        expect(PresetFileName.toName(".opb").isEmpty()).toBe(true)
    })
})
