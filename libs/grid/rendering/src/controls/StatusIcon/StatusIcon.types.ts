import type { ReactNode } from 'react'

export interface StatusIconProps {
  /** Reason displayed in the tooltip and exposed as the accessible name. */
  reason: string
  icon: ReactNode
  tone?: 'error' | 'neutral'
  'data-testid'?: string
}
