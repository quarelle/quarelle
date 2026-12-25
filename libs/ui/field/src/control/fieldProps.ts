import type { InputHTMLAttributes, ReactElement, ReactNode } from 'react'

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /**
   * Excludes the field from tab order and form submission.
   *
   * @defaultValue `false`
   */
  disabled?: InputHTMLAttributes<HTMLInputElement>['disabled']
  /** Hint shown when empty. */
  placeholder?: InputHTMLAttributes<HTMLInputElement>['placeholder']
  /**
   * Allows focus and copying but prevents editing.
   *
   * @defaultValue `false`
   */
  readOnly?: InputHTMLAttributes<HTMLInputElement>['readOnly']
  /** Controlled input text. Field does not accept `children`. */
  value?: InputHTMLAttributes<HTMLInputElement>['value']
  /** Receives the change event when the value changes. */
  onChange?: InputHTMLAttributes<HTMLInputElement>['onChange']
  /** Initial uncontrolled value. */
  defaultValue?: InputHTMLAttributes<HTMLInputElement>['defaultValue']
  /** Space-separated IDs of hints and errors. */
  'aria-describedby'?: InputHTMLAttributes<HTMLInputElement>['aria-describedby']
  /** Accessible name when no visible label is present. */
  'aria-label'?: InputHTMLAttributes<HTMLInputElement>['aria-label']

  /** Use value or defaultValue for input text and start or end for adjacent content. */
  children?: never
  /** Content before the input. */
  start?: ReactNode
  /** Content after the input. */
  end?: ReactNode
  /**
   * Element that forwards props and the ref to the input.
   *
   * @defaultValue `<input />`
   */
  render?: ReactElement
  /**
   * Marks the input invalid. The aria-invalid attribute also applies. Use constraints or setCustomValidity to prevent submission.
   *
   * @defaultValue `false`
   */
  invalid?: boolean
}
/** @inline */
export type FieldInfo = {
  /** ID of the input or segmented group. Generated when omitted. */
  id?: string
  /** Visible field label. */
  label: string
  /** Persistent description below the field. */
  description?: string
  /**
   * Requires a nonempty value.
   *
   * @defaultValue `false`
   */
  required?: boolean
  /** Application error that blocks commit and submission. */
  error?: string
  /** Additional space-separated description IDs. */
  'aria-describedby'?: string
}
