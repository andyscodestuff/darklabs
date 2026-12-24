import {isDefined} from "@opendaw/lib-std"
import {Capture, Project} from "@opendaw/studio-core"
import {Devices} from "@opendaw/studio-adapters"

export namespace RecordingStart {
    const autoArmed = new WeakSet<Capture>()

    // with no track armed by hand, the selected track is the one that records
    const armSelected = ({captureDevices, userEditingManager, boxAdapters}: Project): void => {
        const armed = captureDevices.filterArmed()
        if (armed.some(capture => !autoArmed.has(capture))) {return}
        const selected = userEditingManager.audioUnit.get()
            .map(({box}) => boxAdapters.adapterFor(box, Devices.isHost).audioUnitBoxAdapter())
            .flatMap(({uuid}) => captureDevices.get(uuid)).unwrapOrUndefined()
        if (!isDefined(selected)) {return}
        armed.forEach(capture => capture.armed.setValue(capture === selected))
        selected.armed.setValue(true)
        autoArmed.add(selected)
    }

    export const start = (project: Project, countIn: boolean): void => {
        armSelected(project)
        project.startRecording(countIn)
    }
}
