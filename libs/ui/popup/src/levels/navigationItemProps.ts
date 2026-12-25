import type { AriaAttributes, MouseEvent, ReactNode } from 'react'
/** One destination or a static value in a panel. */
export interface NavigationItemProps {
  /** Destination label. */
  title: ReactNode
  /** Description below the label. */
  description?: ReactNode
  /** Leading decoration. */
  start?: ReactNode
  /** Trailing value. */
  value?: string
  /**
   * Use forward for a trailing arrow or back for a leading return arrow.
   *
   * @defaultValue `'forward'`
   */
  direction?: 'forward' | 'back'
  /** Opens a section or goes back. Omit for a static row. */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void
  /**
   * Blocks navigation and hides the arrow. The button remains focusable.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
}
/** Full navigation row replacement. Preserve ARIA and data attributes on the root.
 * @inline
 */
export interface NavigationItemRoleProps
  extends NavigationItemProps, AriaAttributes {
  /** Layout class for this level. */
  className?: string
  /** Allow the label to occupy multiple lines. */
  wrap?: boolean
  /** Align static values with adjacent destinations. */
  reserveArrow?: boolean
  /** Hidden accessible description supplied by the parent. */
  children?: ReactNode
}
