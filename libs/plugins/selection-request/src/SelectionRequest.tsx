import type { ReactNode } from 'react'
import styles from '../../../ui/ring-states/src/ringStates.module.css'

/** The grid owns the request even when the application replaces Checkbox. */
export function SelectionRequest({
  pending,
  children,
}: {
  pending: boolean
  children: ReactNode
}) {
  return (
    <span
      data-selection-request=""
      className={styles.pendingHost}
      aria-busy={pending || undefined}
    >
      {children}
    </span>
  )
}
