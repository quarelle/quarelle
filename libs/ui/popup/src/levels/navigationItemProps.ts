import type { AriaAttributes, MouseEvent, ReactNode } from 'react'

/** One destination or a static value in a panel. */
export interface NavigationItemProps {
  /** Non-interactive label naming the destination. */
  title: ReactNode
  /** Optional secondary line below the title. */
  description?: ReactNode
  /** Decorative content before the title. */
  start?: ReactNode
  /** Trailing text, truncated when space is limited. */
  value?: string
  /** Position the navigation arrow for entering or leaving a section. */
  direction?: 'forward' | 'back'
  /** Activate a destination. Omit for a static row. */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void
  /** Keep an unavailable destination focusable without activating it. */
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
