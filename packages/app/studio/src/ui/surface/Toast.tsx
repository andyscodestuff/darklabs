import css from "./Toast.sass?inline"
import {createElement} from "@opendaw/lib-jsx"
import {Colors, IconSymbol} from "@opendaw/studio-enums"
import {Html} from "@opendaw/lib-dom"
import {Exec, isDefined, Terminator, TimeSpan} from "@opendaw/lib-std"
import {Wait} from "@opendaw/lib-runtime"
import {Button} from "@opendaw/plugin-ui"
import {Icon} from "@/ui/components/Icon.tsx"

const className = Html.adoptStyleSheet(css, "Toast")

const LONG_TEXT_THRESHOLD = 60
const ACTION_SECONDS = 12

export type ToastAction = Readonly<{ label: string, run: Exec }>

type Construct = { text: string, icon: IconSymbol, action?: ToastAction }

export const Toast = ({text, icon, action}: Construct): HTMLElement => {
    const lifecycle = new Terminator()
    const element: HTMLElement = (
        <div className={className}>
            <Icon symbol={icon}/>
            <span>{text}</span>
            {isDefined(action) && (
                <Button lifecycle={lifecycle}
                        appearance={{framed: true, color: Colors.blue, cursor: "pointer"}}
                        onClick={() => {
                            element.remove()
                            lifecycle.terminate()
                            action.run()
                        }}>
                    <span>{action.label}</span>
                </Button>
            )}
        </div>
    )
    const seconds = isDefined(action) ? ACTION_SECONDS : text.length > LONG_TEXT_THRESHOLD ? 5 : 2
    Wait.timeSpan(TimeSpan.seconds(seconds))
        .then(() => element.classList.add("leaving"))
        .then(() => Wait.event(element, "transitionend"))
        .then(() => {
            element.remove()
            lifecycle.terminate()
        })
    return element
}
