import type { HTMLAttributes, ReactNode } from 'react'

/** A dot carries its status visually. Only a count accepts content. */
export type BubbleProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /**
   * Tone for an active state, a draft, an error, or an accent count.
   */
  tone?: 'accent' | 'active' | 'draft' | 'error'
  /** Largest count shown in full. Defaults to 99. Use Infinity for exact counts. */
  max?: number
  /** Use compact notation instead of max. Set lang to override the regional format inherited from the provider. */
  compact?: boolean
} & ({ size?: 'sm'; children?: ReactNode } | { size: 'dot'; children?: never })
