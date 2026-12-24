import css from "./AutoButton.sass?inline"
import {DefaultObservableValue, Lifecycle, Provider, RuntimeNotifier} from "@opendaw/lib-std"
import {Html} from "@opendaw/lib-dom"
import {Promises} from "@opendaw/lib-runtime"
import {createElement} from "@opendaw/lib-jsx"
import {Colors} from "@opendaw/studio-enums"
import {Button} from "@opendaw/plugin-ui"

const className = Html.adoptStyleSheet(css, "AutoButton")

type Construct = {
    lifecycle: Lifecycle
    tooltip: string
    run: Provider<Promise<void>>
}

export const AutoButton = ({lifecycle, tooltip, run}: Construct) => {
    const busy = lifecycle.own(new DefaultObservableValue(false))
    return (
        <Button lifecycle={lifecycle}
                className={className}
                disabled={busy}
                appearance={{color: Colors.bright, tooltip}}
                onClick={async () => {
                    if (busy.getValue()) {return}
                    busy.setValue(true)
                    const {status, error} = await Promises.tryCatch(run())
                    busy.setValue(false)
                    if (status === "rejected") {RuntimeNotifier.notify({message: String(error), icon: "Warning"})}
                }}>Auto</Button>
    )
}
