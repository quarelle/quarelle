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
    /**
     * Language for errors and clearing. Inherits from ancestors.
     *
     * @defaultValue Provider, HTML lang, then en
     */
    lang?: FieldProps['lang']
    /** On-screen keyboard hint. */
    inputMode?: FieldProps['inputMode']
    /** Autofill purpose. */
    autoComplete?: FieldProps['autoComplete']
    /** Field name in FormData. */
    name?: FieldProps['name']
    /** Minimum length for a nonempty string. */
    minLength?: FieldProps['minLength']
    /** Input limit in UTF-16 units. */
    maxLength?: FieldProps['maxLength']

    /**
     * Native input type.
     *
     * @defaultValue `'text'`
     */
    type?: 'text' | 'email' | 'url' | 'tel' | 'password'
    /**
     * Displays length and the optional limit.
     *
     * @defaultValue `false`
     */
    showCount?: boolean
    /**
     * Clear button for editable text.
     *
     * @defaultValue `false`
     */
    clearable?: boolean
    /** String controlled by the application. */
    value?: string
    /**
     * Initial and reset value for uncontrolled input.
     *
     * @defaultValue `''`
     */
    defaultValue?: string
    /** Typing, clearing and restoring with Escape. */
    onValueChange?: (value: string) => void
    /** Valid change on Enter or leaving the group. */
    onValueCommitted?: (value: string) => void
  }
/** @inline */
type Size =
  | {
      /**
       * Visible lines in fixed-height mode.
       *
       * @defaultValue 3 unless autoSize sets minRows
       */
      rows?: number
      /**
       * Grow with content, starting at three rows with no upper bound. Set minRows and maxRows to adjust the bounds. Mutually exclusive with rows.
       *
       * @defaultValue `false`
       */
      autoSize?: false
    }
  | {
      rows?: never
      /** Grow with content, starting at three rows with no upper bound. Set minRows and maxRows to adjust the bounds. Mutually exclusive with rows. */
      autoSize: true | { minRows?: number; maxRows?: number }
    }
/** Multiline text with either a fixed row count or content-based sizing. */
export type TextAreaProps = Omit<
  TextFieldProps,
  'type' | 'start' | 'end' | 'clearable' | 'onValueCommitted'
> &
  Size & {
    /** Valid change when focus leaves the field. */
    onValueCommitted?: (value: string) => void
    /** Keyboard handler on the native textarea. */
    onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>
  }

export type TextAreaRoleProps = TextAreaProps & {
  ref?: Ref<HTMLTextAreaElement>
}
