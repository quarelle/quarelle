import { type ReactNode, useRef } from 'react'

import clsx from 'clsx'

import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useScrollFade } from '../scroll/useScrollFade'
import styles from '../surface/Popup.module.css'
import scroll from '../scroll/scrollFade.module.css'

/** Область выдачи сохраняет размер при поиске и показывает края прокрутки (PK31, PK40). */
export const PopupSearchResults = ({
  className,
  children,
  filtering,
}: {
  className?: string
  children: ReactNode
  filtering?: boolean
}) => {
  const ref = useRef<HTMLDivElement>(null)
  // Search and results can be siblings separated by actions. Capture before filtering.
  useIsomorphicLayoutEffect(() => {
    const results = ref.current
    const scope = results?.closest('[data-popup-surface]')
    if (!results || !scope) return
    const rememberSize = ({ target }: Event) => {
      if (
        !(target instanceof HTMLInputElement) ||
        !target.closest('[data-search-field]') ||
        !target
          .closest('[data-popup-level], [data-popup-surface]')
          ?.contains(results) ||
        results.style.getPropertyValue('--_search-initial-size')
      )
        return
      results.style.setProperty(
        '--_search-initial-size',
        getComputedStyle(results).blockSize,
      )
    }
    scope.addEventListener('input', rememberSize, true)
    return () => scope.removeEventListener('input', rememberSize, true)
  }, [])
  useIsomorphicLayoutEffect(() => {
    if (filtering === false)
      ref.current?.style.removeProperty('--_search-initial-size')
  }, [filtering])
  return (
    <div
      ref={useScrollFade(ref)}
      className={clsx(styles.searchResults, scroll.scrollFade, className)}
      data-popup-search-results=""
    >
      {children}
    </div>
  )
}
