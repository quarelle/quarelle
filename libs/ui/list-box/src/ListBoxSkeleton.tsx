import '../../theme/src/theme.css'
import clsx from 'clsx'
import { type ReactElement } from 'react'
import scrollStyles from '../../popup/src/scroll/scrollFade.module.css'
import styles from './ListBox.module.css'
import { PopupSkeletonRows } from '../../popup/src/results/PopupSkeletonRows'
import hidden from '../../styles/src/visuallyHidden.module.css'
/** Accessible name of the loading status. */
export interface ListBoxSkeletonProps {
  /** Accessible loading label. */
  label: string
}
const widths = ['64%', '43%', '57%', '36%']
const popupWidths = [76, 52, 94, 61, 110, 82, 67, 99, 55, 87]
export function searchSkeleton() {
  return (
    <div
      className={styles.searchSkeleton}
      data-search-skeleton=""
      aria-hidden="true"
    >
      <div className={styles.skeleton}>{skeletonRows(true)}</div>
    </div>
  )
}

export function pageSkeleton() {
  return (
    <div
      className={clsx(styles.skeleton, styles.tail)}
      aria-hidden="true"
      data-page-skeleton=""
    >
      {skeletonRows(true, 3)}
    </div>
  )
}

function skeletonRows(popup?: boolean, count?: number) {
  return (
    <PopupSkeletonRows
      count={count ?? (popup ? popupWidths.length : widths.length)}
      width={i => (popup ? `min(${popupWidths[i]}px, 85%)` : widths[i]!)}
      aria-hidden="true"
    />
  )
}
/** Placeholder for the first page of options. */
export function ListBoxSkeleton({
  label,
  popup,
  waiting,
}: ListBoxSkeletonProps & { popup?: boolean; waiting?: boolean }) {
  return (
    <div
      className={clsx(
        styles.skeleton,
        popup && scrollStyles.scrollFade,
        popup && styles.popupSkeleton,
        waiting ? styles.waiting : waiting === false && styles.reveal,
      )}
      data-qrl-ui=""
      role="status"
      data-listbox-skeleton=""
    >
      <span className={hidden['visually-hidden']} data-visually-hidden="">
        {label}
      </span>
      {skeletonRows(popup)}
    </div>
  )
}
/** Placeholder for the first page of options. */
export const PublicListBoxSkeleton: (
  props: ListBoxSkeletonProps,
) => ReactElement = ListBoxSkeleton
