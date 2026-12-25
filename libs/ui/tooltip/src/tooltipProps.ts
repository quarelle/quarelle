import type { CSSProperties, ReactElement, ReactNode, RefObject } from 'react'
/** Preferred placement relative to the trigger. */
export type TooltipSide = 'top' | 'right' | 'bottom' | 'left'
/** Options for a tooltip attached to a single trigger. */
export interface TooltipProps {
  /** Tooltip content. An empty value suppresses the tooltip. */
  title: ReactNode
  /** A single element that forwards a ref and event handlers. */
  children: ReactElement
  /**
   * Suppresses the hint while keeping the trigger usable.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /**
   * Preferred tooltip side. Use top, right, bottom or left.
   *
   * @defaultValue `'top'`
   */
  side?: TooltipSide
  /**
   * Opening delay in milliseconds. Returning to the same trigger during fade-out resumes the tooltip without another delay.
   *
   * @defaultValue `200`
   */
  delayDuration?: number
  /**
   * Shows the hint only for clipped text.
   *
   * @defaultValue `false`
   */
  overflowOnly?: boolean
  /**
   * Opens on touch and hold without activating the trigger.
   *
   * @defaultValue `overflowOnly`
   */
  longPress?: boolean
  /**
   * Alignment along the preferred side.
   *
   * @defaultValue `'center'`
   */
  align?: 'start' | 'center' | 'end'
  /**
   * Distance from the anchor in pixels.
   *
   * @defaultValue `6`
   */
  sideOffset?: number
  /**
   * Offset along the side in pixels.
   *
   * @defaultValue `0`
   */
  alignOffset?: number
  /**
   * Allows shifting and flipping near the viewport edge.
   *
   * @defaultValue `true`
   */
  avoidCollisions?: boolean
  /** Positions the tooltip relative to another element. */
  anchor?: RefObject<Element | null>
  /**
   * Follows the mouse pointer on hover.
   *
   * @defaultValue `false`
   */
  followCursor?: boolean
  /** Visibility when controlled by the application. */
  open?: boolean
  /**
   * Initial uncontrolled visibility.
   *
   * @defaultValue `false`
   */
  defaultOpen?: boolean
  /** Receives requests to open or close. */
  onOpenChange?: (open: boolean) => void
  /**
   * Allows the pointer to enter the tooltip and select text.
   *
   * @defaultValue `true`
   */
  interactive?: boolean
  /**
   * Delay in milliseconds before closing the tooltip.
   *
   * @defaultValue `interactive ? 150 : 0`
   */
  closeDelay?: number
  /**
   * Shows the arrow pointing to the anchor.
   *
   * @defaultValue `true`
   */
  arrow?: boolean
  /** Maximum width in pixels or CSS units. Collision avoidance also limits the width to the available space. */
  maxWidth?: CSSProperties['maxWidth']
  /**
   * Keeps the tooltip visible while uncontrolled.
   *
   * @defaultValue `false`
   * @deprecated Use `open` with `onOpenChange`.
   */
  shown?: boolean
}
