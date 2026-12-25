import type {
  FocusEventHandler,
  KeyboardEventHandler,
  RefAttributes,
} from 'react'

export interface CheckboxProps {
  /** Current value when controlled by the application. */
  checked: boolean
  /**
   * Displays a mixed selection.
   *
   * @defaultValue `false`
   */
  indeterminate?: boolean
  /**
   * Prevents interaction.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /** Clickable label text. Provide an accessible name when omitted. */
  children?: string
  /**
   * Accessible name. Uses the trimmed label text when omitted.
   *
   * @defaultValue `children?.trim()`
   */
  label?: string
  /** Additional hint. */
  tooltip?: string
  /** Names of available keyboard shortcuts. */
  'aria-keyshortcuts'?: string
  /**
   * Displays a static, non-focusable indicator.
   *
   * @defaultValue `false`
   */
  readOnly?: boolean
  /** Participation in the tab order. */
  tabIndex?: number
  /**
   * Marks a validation error.
   *
   * @defaultValue `false`
   */
  invalid?: boolean
  /** IDs of elements describing the field or error. */
  'aria-describedby'?: string
  /** CSS class for the root element. */
  className?: string
  /** Receives the next value and the original event when available. */
  onCheckedChange?: (checked: boolean, event: Event | undefined) => void
  /** Called on focus. */
  onFocus?: FocusEventHandler<HTMLElement>
  /** Called on blur. */
  onBlur?: FocusEventHandler<HTMLElement>
  /** Called on keydown while focused. */
  onKeyDown?: KeyboardEventHandler<HTMLElement>
}

export type CheckboxRoleProps = CheckboxProps & RefAttributes<HTMLElement>
