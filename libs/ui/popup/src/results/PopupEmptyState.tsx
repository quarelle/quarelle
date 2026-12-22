import { useRoleComponent } from '../../../roles/src/useRoleComponent'
import {
  EmptyStateContext,
  type EmptyStateRoleProps,
} from '../../../stub/src/EmptyStateContext'
import { EmptyState } from '../../../stub/src'
import styles from '../surface/Popup.module.css'

/** Combobox.Empty already owns the live region in the country picker. */
export function PopupEmptyState({
  title,
  announcedByParent = false,
}: {
  title: string
  announcedByParent?: boolean
}) {
  const Content = useRoleComponent<EmptyStateRoleProps>(
    EmptyStateContext,
    EmptyState,
  )
  return (
    <div
      className={styles.emptyResult}
      role={announcedByParent ? undefined : 'status'}
      data-popup-empty=""
    >
      {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: resolved by the nearest grid. */}
      <Content title={title} size="compact" />
    </div>
  )
}
