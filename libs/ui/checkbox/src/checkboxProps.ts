import type {
  FocusEventHandler,
  KeyboardEventHandler,
  RefAttributes,
} from 'react'

export interface CheckboxProps {
  checked: boolean
  indeterminate?: boolean
  disabled?: boolean
  /** Visible plain-text label. Omit when an outer label already wraps the checkbox. */
  children?: string
  /** Accessible name, defaults to the visible text. Include the value in read-only mode. */
  label?: string
  /** Tooltip, for example a keyboard shortcut; none by default. */
  tooltip?: string
  'aria-keyshortcuts'?: string
  /**
   * Value only (ADR 0172, DT18): a dimmed, non-interactive indicator outside the focus order;
   * screen readers get an image named `label`.
   */
  readOnly?: boolean
  /** `0` — the checkbox is in the Tab order and inside a Base UI composite (a toolbar popover). */
  tabIndex?: number
  /** The value wasn't accepted: an error-colored border, `aria-invalid`. */
  invalid?: boolean
  'aria-describedby'?: string
  className?: string
  onCheckedChange?: (checked: boolean, event: Event | undefined) => void
  onFocus?: FocusEventHandler<HTMLElement>
  onBlur?: FocusEventHandler<HTMLElement>
  onKeyDown?: KeyboardEventHandler<HTMLElement>
}

export type CheckboxRoleProps = CheckboxProps & RefAttributes<HTMLElement>
