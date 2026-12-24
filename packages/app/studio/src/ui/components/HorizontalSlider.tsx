import css from "./HorizontalSlider.sass?inline"
import {clampUnit, EmptyExec, Lifecycle, Option, Terminator, unitValue} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Events, Html} from "@opendaw/lib-dom"
import {Runtime} from "@opendaw/lib-runtime"
import {Edits, UiHost, ValueDragging} from "@opendaw/plugin-ui"
import {AutomatableParameterFieldAdapter} from "@opendaw/studio-adapters"

const className = Html.adoptStyleSheet(css, "HorizontalSlider")

type Construct = {
    lifecycle: Lifecycle
    editing: Edits
    parameter: AutomatableParameterFieldAdapter<number>
    className?: string
}

const SnapLength = 8
const WheelRatio = 0.01

export const HorizontalSlider = ({lifecycle, editing, parameter, className: extraClassName}: Construct) => {
    const thumb: HTMLElement = <div className="thumb"/>
    const element: HTMLElement = <div className={Html.buildClassList(className, extraClassName)}>{thumb}</div>
    const dragging = lifecycle.own(new Terminator())
    const installDragging = () => {
        dragging.terminate()
        dragging.own(ValueDragging.installUnitValueRelativeDragging(event => Option.wrap({
            start: (): unitValue => {
                editing.mark()
                if (event.target === thumb) {return parameter.getUnitValue()}
                const {left, width} = element.getBoundingClientRect()
                const value = clampUnit((event.clientX - left) / width)
                editing.modify(() => parameter.setUnitValue(value), false)
                return value
            },
            modify: (value: unitValue) => editing.modify(() => parameter.setUnitValue(value), false),
            cancel: (value: unitValue) => editing.modify(() => parameter.setUnitValue(value), false),
            finalise: (): void => editing.mark(),
            finally: (): void => {}
        }), element, {
            horizontal: true,
            trackLength: Math.max(1, element.clientWidth - SnapLength),
            snap: {snapLength: SnapLength, threshold: parameter.valueMapping.x(0.0)},
            ratio: 1.0
        }))
    }
    const wheelLifecycle = lifecycle.own(new Terminator())
    const markLater = Runtime.debounce(() => editing.mark())
    lifecycle.ownAll(
        Html.watchResize(element, installDragging),
        parameter.catchupAndSubscribe(() =>
            element.style.setProperty("--value", String(parameter.getControlledUnitValue()))),
        UiHost.get().valueTooltip(element, () => {
            const {left, bottom} = thumb.getBoundingClientRect()
            return {clientX: left + 8, clientY: bottom + 8, ...parameter.getPrintValue()}
        }),
        Events.subscribeDblDwn(thumb, () => {
            const {left, top, height} = thumb.getBoundingClientRect()
            const {value, unit} = parameter.getPrintValue()
            const resolvers = Promise.withResolvers<string>()
            resolvers.promise.then(value => {
                editing.modify(() => parameter.setPrintValue(value))
                editing.mark()
            }, EmptyExec)
            UiHost.get().textInput(thumb, {
                position: {x: left, y: top + height / 2}, value, unit, numeric: true, resolvers
            })
        }),
        UiHost.get().subscribeWheelControls(enabled => {
            wheelLifecycle.terminate()
            if (!enabled) {return}
            wheelLifecycle.own(Events.subscribe(element, "wheel", event => {
                const value = clampUnit(parameter.getUnitValue() - Math.sign(event.deltaY) * WheelRatio)
                editing.modify(() => parameter.setUnitValue(value), false)
                markLater()
                event.preventDefault()
                event.stopImmediatePropagation()
            }))
        })
    )
    return element
}
