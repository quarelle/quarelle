import type { CSSProperties } from 'react'

export interface SkeletonProps {
  /**
   * Placeholder shape. Rounded corners use the theme radius.
   *
   * @defaultValue `'rounded'`
   */
  shape?: 'rounded' | 'rectangle' | 'circle'
  /** Width in pixels or a CSS value. Defaults to 100%. Sets the circle diameter. */
  width?: number | string
  /** Height in pixels or a CSS value. Defaults to 14 px in the standard theme. Sets the circle diameter when width is omitted. */
  height?: number | string
  /**
   * Wave effect. Pass false for a static placeholder.
   *
   * @defaultValue `'wave'`
   */
  animation?: 'wave' | false
  /** Additional CSS class. */
  className?: string
  /** Inline styles override the size props. */
  style?: CSSProperties
}
