import { createContext } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'

/** Non-interactive content of a compact search result.
 * @inline
 */
export type EmptyStateRoleProps = { title: string; size: 'compact' }

export const EmptyStateContext = createContext<
  UiRoleComponent<EmptyStateRoleProps> | undefined
>(undefined)
