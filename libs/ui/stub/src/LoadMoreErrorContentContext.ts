import {
  createContext,
  type KeyboardEventHandler,
  type MouseEventHandler,
} from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'

/** Presentation of a failed page with an available retry action.
 * @inline
 */
export type LoadMoreErrorContentProps = {
  title: string
  reason?: string
  retryLabel: string
  onRetry: MouseEventHandler<HTMLButtonElement>
  onRetryKeyDown?: KeyboardEventHandler<HTMLButtonElement>
  /** Navigation attributes for the focusable retry button. */
  retryProps?: Record<string, string>
}

export const LoadMoreErrorContentContext = createContext<
  UiRoleComponent<LoadMoreErrorContentProps> | undefined
>(undefined)
