import type { KeyboardEventHandler, Ref } from 'react'
import type { FieldInfo, FieldProps } from '../control/fieldProps'

/** Options for a single-line text field with a visible label and validation. */
export type TextFieldProps = FieldInfo &
  Pick<
    FieldProps,
    | 'lang'
    | 'name'
    | 'placeholder'
    | 'minLength'
    | 'inputMode'
    | 'maxLength'
    | 'disabled'
    | 'readOnly'
    | 'start'
    | 'end'
    | 'autoComplete'
  > & {
    type?: 'text' | 'email' | 'url' | 'tel' | 'password'
    /** Display the UTF-16 length and optional maximum beside the label. */
    showCount?: boolean
    /** Offer a clear action for nonempty editable values. */
    clearable?: boolean
    value?: string
    defaultValue?: string
    /** Called on edit, clear, or restoration with Escape. */
    onValueChange?: (value: string) => void
    /** Called once for a valid change on Enter or when focus leaves the group. */
    onValueCommitted?: (value: string) => void
  }

/** @inline */
type Size =
  | { rows?: number; autoSize?: false }
  | { rows?: never; autoSize: true | { minRows?: number; maxRows?: number } }
/** Multiline text with either a fixed row count or content-based sizing. */
export type TextAreaProps = Omit<
  TextFieldProps,
  'type' | 'start' | 'end' | 'clearable' | 'onValueCommitted'
> &
  Size & {
    /** Called once for a valid change when focus leaves the field. */
    onValueCommitted?: (value: string) => void
    /** Receives native editing shortcuts before the group handles Escape. */
    onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>
  }

export type TextAreaRoleProps = TextAreaProps & {
  ref?: Ref<HTMLTextAreaElement>
}
