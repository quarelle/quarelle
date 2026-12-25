import '../../theme/src/theme.css'
import type { CSSProperties, MouseEventHandler, ReactNode } from 'react'

import { Tooltip } from '../../tooltip/src'
import styles from './Segments.module.css'

export interface SegmentedLinksProps {
  /** Accessible name of the navigation region. */
  'aria-label': string
  /** Current address. Match it to the href of the active link. */
  currentHref: string
  /** Links in display order. */
  options: readonly {
    /** Destination URL. */
    href: string
    /** Visible link text. */
    label: ReactNode
    /** Handles a click on the link. */
    onClick?: MouseEventHandler<HTMLAnchorElement>
  }[]
  /**
   * Use page for a page or location for a position within it.
   *
   * @defaultValue `'page'`
   */
  'aria-current'?: 'page' | 'location'
}

export function SegmentedLinks({
  currentHref,
  options,
  'aria-label': label,
  'aria-current': current = 'page',
}: SegmentedLinksProps) {
  const index = options.findIndex(option => option.href === currentHref)
  return (
    <nav
      aria-label={label}
      data-qrl-ui=""
      className={styles.track}
      style={{ '--_count': options.length, '--_index': index } as CSSProperties}
    >
      {index >= 0 && (
        <span
          aria-hidden="true"
          data-segments-indicator=""
          className={styles.indicator}
        />
      )}
      {options.map(({ href, label, onClick }) => (
        <Tooltip key={href} title={label} overflowOnly longPress={false}>
          <a
            href={href}
            onClick={onClick}
            className={styles.segment}
            data-checked={href === currentHref || undefined}
            aria-current={href === currentHref ? current : undefined}
          >
            <span className={styles.label}>{label}</span>
          </a>
        </Tooltip>
      ))}
    </nav>
  )
}
