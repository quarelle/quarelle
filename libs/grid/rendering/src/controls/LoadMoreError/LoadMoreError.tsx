/**
 * Строка ошибки загрузки строк с причиной и повтором (ADR 0081, ADR 0138): лента — в
 * конце таблицы, серверная модель — на месте отказавшего блока. Блок — по центру видимой
 * ширины области прокрутки.
 */
import { useRoleComponent } from '../../../../../ui/roles/src/useRoleComponent'
import {
  LoadMoreErrorContentContext,
  type LoadMoreErrorContentProps,
} from '../../../../../ui/stub/src/LoadMoreErrorContentContext'
import {
  type CSSProperties,
  type Ref,
  useEffect,
  useRef,
  useState,
} from 'react'

import { useCompactLoadError } from '../../../../../ui/stub/src/States'
import { assignRef } from '../../../../../runtime/react/src/assignRef'

import styles from './LoadMoreError.module.css'

export type LoadMoreErrorProps = LoadMoreErrorContentProps & {
  ariaRowIndex?: number
  colSpan?: number
  /** Ячейка — `gridcell` под клавиатурной навигацией. */
  navigable: boolean
  rowRef?: Ref<HTMLDivElement>
  className?: string
  testId?: string
}

/**
 * Ошибка дозагрузки — компактный Stub без media, с причиной и повтором (ADR 0081, ADR 0175 ED24): строка
 * ошибки таблицы и список вариантов поповера показывают отказ одинаково.
 */
export const LoadErrorBlock = ({
  title,
  reason,
  retryLabel,
  onRetry,
  onRetryKeyDown,
  retryProps,
  testId,
}: Omit<LoadMoreErrorContentProps, 'onRetry'> & {
  onRetry?: LoadMoreErrorContentProps['onRetry']
  testId?: string
}) => {
  return useCompactLoadError(
    { title, description: reason, className: styles.block },
    {
      label: retryLabel,
      onClick: onRetry,
      onKeyDown: onRetryKeyDown,
      attributes: retryProps,
      testId,
    },
  )
}

export const LoadMoreError = ({
  title,
  reason,
  retryLabel,
  onRetry,
  onRetryKeyDown,
  retryProps,
  ariaRowIndex,
  colSpan,
  navigable,
  rowRef,
  className,
  testId,
}: LoadMoreErrorProps) => {
  const Content = useRoleComponent<LoadMoreErrorContentProps>(
    LoadMoreErrorContentContext,
    LoadErrorBlock,
  )
  const ownRef = useRef<HTMLDivElement>(null)

  // Блок ошибки — по центру видимой ширины области прокрутки, а не всей таблицы.
  const [viewportWidth, setViewportWidth] = useState<number>()
  useEffect(() => {
    const scroller = ownRef.current?.closest<HTMLElement>(
      '.data-grid__container',
    )
    if (!scroller) return
    const observer = new ResizeObserver(() =>
      setViewportWidth(scroller.clientWidth),
    )
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={node => {
        ownRef.current = node
        assignRef(rowRef, node)
      }}
      role="row"
      data-load-error-row=""
      aria-rowindex={ariaRowIndex}
      className={
        className ? `${styles['error-row']} ${className}` : styles['error-row']
      }
      data-testid={testId}
    >
      <div
        role={navigable ? 'gridcell' : 'cell'}
        aria-colspan={colSpan || undefined}
        className={styles['error-cell']}
        style={
          viewportWidth
            ? ({
                '--qrl-load-more-viewport': `${viewportWidth}px`,
              } as CSSProperties)
            : undefined
        }
      >
        {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип берётся из карты компонентов экземпляра. */}
        <Content
          title={title}
          reason={reason}
          retryLabel={retryLabel}
          onRetry={onRetry}
          onRetryKeyDown={onRetryKeyDown}
          retryProps={retryProps}
        />
      </div>
    </div>
  )
}
