import type { InputHTMLAttributes, ReactElement, ReactNode } from 'react'

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Use value or defaultValue for input text and start or end for adjacent content. */
  children?: never
  /** Content before the input, such as a decorative icon or an action. */
  start?: ReactNode
  /** Content after the input, such as a unit or one or more buttons. */
  end?: ReactNode
  /** Field element. Defaults to `<input>`. */
  render?: ReactElement
  /** Show the error border and aria-invalid. Use native constraints or setCustomValidity to block submission. */
  invalid?: boolean
}

/** @inline */
export type FieldInfo = {
  /** ID of the native input. Generated when omitted. */
  id?: string
  /** Visible label associated with the input. */
  label: string
  /** Persistent hint below the field. */
  description?: string
  /** Require a nonempty value. */
  required?: boolean
  /** Validation message supplied by the application. */
  error?: string
  /** Additional space-separated description IDs. */
  'aria-describedby'?: string
}
