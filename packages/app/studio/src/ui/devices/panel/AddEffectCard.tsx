import css from "./AddEffectCard.sass?inline"
import {Exec} from "@opendaw/lib-std"
import {createElement} from "@opendaw/lib-jsx"
import {Html} from "@opendaw/lib-dom"
import {IconSymbol} from "@opendaw/studio-enums"
import {Icon} from "@/ui/components/Icon"

const className = Html.adoptStyleSheet(css, "AddEffectCard")

export const AddEffectCard = ({onClick}: { onClick: Exec }): HTMLElement => (
    <div className={className} onclick={onClick}>
        <Icon symbol={IconSymbol.Plus}/>
        <span>Add Effect</span>
    </div>
)
