import type { CSSProperties } from 'react'

export interface SkeletonProps {
  /** Outline of the placeholder. Defaults to rounded. */
  shape?: 'rounded' | 'rectangle' | 'circle'
  /** CSS width or pixel count. For circles this is the diameter. */
  width?: number | string
  /** CSS height or pixel count. Supplies the circle diameter when width is omitted. */
  height?: number | string
  /** Shimmer by default. Pass false for a static placeholder. */
  animation?: 'wave' | false
  /** Additional class on the placeholder. */
  className?: string
  /** Inline style overrides, applied after dimensions. */
  style?: CSSProperties
}
