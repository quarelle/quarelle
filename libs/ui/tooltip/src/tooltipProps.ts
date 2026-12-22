import type { CSSProperties, ReactElement, ReactNode, RefObject } from 'react'

/** Preferred placement relative to the trigger. */
export type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

/** Options for a tooltip attached to a single trigger. */
export interface TooltipProps {
  /** Supplemental content. An empty title suppresses the tooltip. */
  title: ReactNode
  /** One element that accepts a DOM ref and forwards input handlers. */
  children: ReactElement
  /** Suppress the hint while keeping the trigger usable. */
  disabled?: boolean
  /** Preferred placement. Defaults to top. */
  side?: TooltipSide
  /** Delay in milliseconds before hover or keyboard focus opens the hint. Defaults to 200. */
  delayDuration?: number
  /** Show the hint only when the trigger text is clipped. */
  overflowOnly?: boolean
  /** Open on a touch hold without activating the trigger. Defaults to overflowOnly. */
  longPress?: boolean
  /** Alignment along the preferred side. Defaults to center. */
  align?: 'start' | 'center' | 'end'
  /** Distance from the anchor in pixels. Defaults to 6. */
  sideOffset?: number
  /** Offset along the alignment axis in pixels. */
  alignOffset?: number
  /** Allow flipping or shifting near an edge. Defaults to true. */
  avoidCollisions?: boolean
  /** Position relative to this element while listening on the child. */
  anchor?: RefObject<Element | null>
  /** Track the mouse instead of the anchor during hover. */
  followCursor?: boolean
  /** Controlled visibility. A disabled or empty tooltip remains hidden. */
  open?: boolean
  /** Initial uncontrolled visibility. */
  defaultOpen?: boolean
  /** Called when an interaction requests a visibility change. */
  onOpenChange?: (open: boolean) => void
  /** Allow pointer hover and text selection. Defaults to true. */
  interactive?: boolean
  /** Pointer leave delay in milliseconds. Defaults to 150 for interactive hints and 0 otherwise. */
  closeDelay?: number
  /** Show the arrow. Defaults to true. */
  arrow?: boolean
  /** Maximum width as a CSS length or number of pixels. */
  maxWidth?: CSSProperties['maxWidth']
  /** @deprecated Use open with onOpenChange. True keeps the hint visible. */
  shown?: boolean
}
