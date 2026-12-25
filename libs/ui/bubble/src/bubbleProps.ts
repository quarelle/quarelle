import type { HTMLAttributes, ReactNode } from 'react'
/** A dot carries its status visually. Only a count accepts content. */
export type BubbleProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /**
   * Language for compact number formatting.
   *
   * @defaultValue Provider region or resolved language
   */
  lang?: HTMLAttributes<HTMLSpanElement>['lang']

  /**
   * Indicator color.
   *
   * @defaultValue `'accent'`
   */
  tone?: 'accent' | 'active' | 'draft' | 'error'
  /**
   * Shows a plus sign above the limit. Negative values stay unchanged.
   *
   * @defaultValue `99`
   */
  max?: number
  /**
   * Uses localized compact numbers and takes priority over max.
   *
   * @defaultValue `false`
   */
  compact?: boolean
} & (
    | {
        /**
         * Choose dot for an indicator without a value.
         *
         * @defaultValue `'sm'`
         */
        size?: 'sm'
        /** Count content. Omit children for dots. Limits and compact notation apply to numbers. */
        children?: ReactNode
      }
    | {
        /** Choose dot for an indicator without a value. */
        size: 'dot'
        children?: never
      }
  )
