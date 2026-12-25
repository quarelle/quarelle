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
  /** Styles or a function of the current state. */
  style?: CSSProperties | ((state: State) => CSSProperties | undefined)
  /**
   * Prevents interaction.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /**
   * Requires a selection before submitting the form.
   *
   * @defaultValue `false`
   */
  required?: boolean
  /**
   * Keeps the control focusable and prevents changes.
   *
   * @defaultValue `false`
   */
  readOnly?: boolean
  /** Ref to the hidden form input. */
  inputRef?: Ref<HTMLInputElement>
}

export type ChoiceRootProps = ChoiceAttributes<HTMLSpanElement, ChoiceState> & {
  /**
   * Indicates that the root is a native button.
   *
   * @defaultValue `false`
   */
  nativeButton?: boolean
  /** Replaces the root element. Forward its attributes and ref. */
  render?:
    | ReactElement
    | ((
        props: HTMLAttributes<any> & { ref?: Ref<any> },
        state: ChoiceState,
      ) => ReactElement)
  /** Clickable label text. Provide an accessible name when omitted. */
  children?: string
}
