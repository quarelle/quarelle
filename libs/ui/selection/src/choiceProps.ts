import type {
  CSSProperties,
  HTMLAttributes,
  ReactElement,
  Ref,
  SyntheticEvent,
} from 'react'

/** Call cancel synchronously to keep the current selection.
 * @inline
 */
export interface ChoiceChangeDetails {
  reason: 'none'
  event: Event
  trigger: Element | undefined
  cancel: () => void
  isCanceled: boolean
  allowPropagation: () => void
  isPropagationAllowed: boolean
}

/** @inline */
interface GroupState {
  disabled: boolean
  readOnly: boolean
  required: boolean
  touched: boolean
  dirty: boolean
  valid: boolean | null
  filled: boolean
  focused: boolean
}

/** @inline */
export interface ChoiceState extends GroupState {
  checked: boolean
}

// Keep the existing DOM handler extensions for consumers composing controls.
type ChoiceHandler<T> = T extends (event: infer E) => void
  ? E extends SyntheticEvent
    ? (
        event: E & {
          preventBaseUIHandler: () => void
          readonly baseUIHandlerPrevented?: boolean
        },
      ) => void
    : T
  : T

type Attributes<Element> = Omit<
  HTMLAttributes<Element>,
  | 'color'
  | 'defaultValue'
  | 'defaultChecked'
  | 'style'
  | 'children'
  | 'className'
>
export type ChoiceAttributes<Element, State = GroupState> = {
  [K in keyof Attributes<Element>]: ChoiceHandler<Attributes<Element>[K]>
} & {
  style?: CSSProperties | ((state: State) => CSSProperties | undefined)
  disabled?: boolean
  required?: boolean
  readOnly?: boolean
  inputRef?: Ref<HTMLInputElement>
}

export type ChoiceRootProps = ChoiceAttributes<HTMLSpanElement, ChoiceState> & {
  nativeButton?: boolean
  render?:
    | ReactElement
    | ((
        props: HTMLAttributes<any> & { ref?: Ref<any> },
        state: ChoiceState,
      ) => ReactElement)
  /** Plain text for the clickable label. Omit when using an external label. */
  children?: string
}
