import { createContext, type ReactNode } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'

/** Content supplied to the alert presentation adapter.
 * @inline
 */
export type AlertRoleProps = {
  title: string
  titleId: string
  description?: string
  icon?: ReactNode
  tone?: 'success' | 'neutral' | 'warning' | 'error'
  layout: 'inline' | 'stacked'
  action?: ReactNode
  dismiss?: { label: string; onClick: () => void }
}

export const AlertContext = createContext<
  UiRoleComponent<AlertRoleProps> | undefined
>(undefined)
