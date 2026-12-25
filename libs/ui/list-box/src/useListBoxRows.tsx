import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type KeyboardEvent,
} from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import {
  defaultRangeExtractor,
  useVirtualizer,
} from '../../../runtime/virtualization/src/tanstack-virtual/react-virtual'
import type { Key } from '../../selection-model/src'
import type { CollectionProps } from '../../selection/src/collection'
import { rowHeight as initialHeight, rowGap, windowHeight } from './geometry'
import { useLoadMore } from './useLoadMore'
import { pageSkeleton } from './ListBoxSkeleton'
import { Tooltip } from '../../tooltip/src/Tooltip'
import { useScrollFade } from '../../popup/src/scroll/useScrollFade'
import styles from './ListBox.module.css'
/** One row with a unique key and an optional non-interactive detail. */
export type ListBoxOption<K extends Key = string, T = unknown> = {
  /** Original application record. */
  record?: T
  /** Unique key. Strings, numbers and booleans are distinct. */
  value: K
  /** Label for the list, search and closed field. */
  label: string
  /**
   * Prevent selecting this option.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
}
export const keyOf = (value: Key) => typeof value + ':' + String(value)

// ADR 0342. Keep fractional CSS pixels: rounding each row accumulates across long lists.
function useRowGeometry(
  ref: RefObject<HTMLDivElement | null>,
  virtualCount: number,
) {
  const [rowHeight, setRowHeight] = useState(initialHeight)
  const rowStep = rowHeight + rowGap
  const observer = useRef<ResizeObserver | null>(null)
  const anchor = useRef<number | null>(null)
  const measureRow = useCallback(
    (row: HTMLElement | null) => {
      observer.current?.disconnect()
      if (!row) return
      observer.current = new ResizeObserver(entries => {
        const height = entries[0]?.borderBoxSize[0]?.blockSize
        if (!height || height === rowHeight) return
        const node = ref.current
        if (node && virtualCount && node.scrollTop > 0) {
          // A taller last option already protrudes beyond the old virtual track.
          const previousHeight = virtualCount * rowStep - rowGap
          const bottom =
            previousHeight - node.clientHeight - node.scrollTop <= 1
          anchor.current = bottom ? Infinity : node.scrollTop / rowStep
        }
        setRowHeight(height)
      })
      observer.current.observe(row, { box: 'border-box' })
    },
    [ref, rowHeight, rowStep, virtualCount],
  )
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (node && anchor.current !== null) {
      node.scrollTop = Math.min(node.scrollHeight, anchor.current * rowStep)
    }
    anchor.current = null
  }, [ref, rowStep])
  return { measureRow, rowHeight, rowStep }
}

// ADR 0347. Focus stays on the list or input, never on an individual label.
function useOptionHint(active: number, options: readonly ListBoxOption<Key>[]) {
  const [intent, setIntent] = useState<
    'keyboard' | { index: number; value: Key }
  >()
  const index = intent === 'keyboard' ? active : intent?.index
  const item = index === undefined ? undefined : options[index]
  const target =
    intent === 'keyboard' || intent?.value === item?.value
      ? item?.value
      : undefined
  const [label, setLabel] = useState<HTMLSpanElement | null>(null)
  const row = useRef<Element | null>(null)
  const [shown, setShown] = useState<Key>()
  const dismiss = useCallback(() => {
    setIntent(undefined)
    setShown(undefined)
  }, [])
  const title = item?.label
  useIsomorphicLayoutEffect(() => {
    if (
      !label ||
      target === undefined ||
      label.dataset.optionLabel !== String(index) ||
      !label.isConnected
    ) {
      setShown(undefined)
      return
    }
    const list = label.closest('[role="listbox"]')
    if (!list) return
    row.current = label.closest('[role="option"]')
    const measure = () => {
      const bounds = list.getBoundingClientRect()
      const line = label.getBoundingClientRect()
      const visible = line.bottom > bounds.top && line.top < bounds.bottom
      setShown(
        visible && label.scrollWidth > label.clientWidth ? target : undefined,
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(label)
    list.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', measure)
    }
  }, [label, target, title, index])
  function onKeyDownCapture(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape' && shown !== undefined) {
      event.preventDefault()
      event.stopPropagation()
      dismiss()
    }
  }
  function renderLabel(index: number, children: ReactNode) {
    const item = options[index]!
    return (
      <Tooltip
        title={item.label}
        anchor={row}
        side="right"
        overflowOnly
        open={shown === item.value && target === item.value}
        onOpenChange={next => {
          if (next) {
            setIntent({ index, value: item.value })
          } else if (shown === item.value) dismiss()
        }}
      >
        <span
          className={styles.text}
          data-option-label={index}
          ref={target === item.value ? setLabel : undefined}
        >
          {children}
        </span>
      </Tooltip>
    )
  }
  return {
    renderLabel,
    dismiss,
    onKeyDownCapture,
    keyboard: () => setIntent('keyboard'),
  }
}

// ADR 0291. Keep the active row mounted even during pointer scrolling.
export function useListBoxRows<K extends Key>(
  source: CollectionProps & {
    options: readonly ListBoxOption<K>[]
    virtualized?: boolean
    customRows?: boolean
    query?: string
  },
  initial: Key | null,
  isDisabled: (item: ListBoxOption<K>) => boolean,
) {
  const { options, virtualized, customRows, resultsQuery, query = '' } = source
  const ref = useRef<HTMLDivElement>(null)
  // A portal can mount the scroll node after the owner's layout effects.
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const attach = useCallback((node: HTMLDivElement | null) => {
    ref.current = node
    setViewport(node)
  }, [])
  const scroller = useScrollFade(
    virtualized || source.onLoadMore ? attach : ref,
  )
  const { measureRow, rowHeight, rowStep } = useRowGeometry(
    ref,
    virtualized ? options.length : 0,
  )
  useLoadMore(viewport, options.length, query, source, rowStep)
  // null uses the first enabled option. Explicitly clearing a Combobox leaves no cursor.
  const [current, setCurrent] = useState<Key | null | undefined>(initial)
  const [pageQuery, setPageQuery] = useState(resultsQuery)
  if (resultsQuery !== pageQuery) {
    setPageQuery(resultsQuery)
    if (current !== undefined) setCurrent(null)
  }
  const index = options.findIndex(o => o.value === current && !isDisabled(o))
  const active =
    current === undefined
      ? -1
      : index < 0
        ? options.findIndex(o => !isDisabled(o))
        : index
  const virtualizer = useVirtualizer({
    enabled: !!virtualized,
    // Resizing the viewport can unmount measured rows during ResizeObserver delivery.
    // Defer both measurements together only for variable-height rows (PK42).
    useAnimationFrameWithResizeObserver: !!customRows,
    count: options.length,
    estimateSize: () => rowHeight,
    gap: rowGap,
    getScrollElement: () => viewport,
    getItemKey: i => keyOf(options[i]!.value),
    overscan: 5,
    initialRect: { width: 0, height: windowHeight },
    rangeExtractor: range => {
      const rows = defaultRangeExtractor(range)
      if (active < 0 || rows.includes(active)) return rows
      return active < range.startIndex ? [active, ...rows] : [...rows, active]
    },
  })
  const reveal = useCallback(
    (index: number) => {
      const node = ref.current
      if (!node || index < 0) return
      if (virtualized) virtualizer.scrollToIndex(index, { align: 'auto' })
      else {
        const item = customRows
          ? node.querySelector<HTMLElement>('[data-index="' + index + '"]')
          : null
        const top = item
          ? item.getBoundingClientRect().top -
            node.getBoundingClientRect().top +
            node.scrollTop
          : index * rowStep
        const height = item?.offsetHeight ?? rowHeight
        if (top < node.scrollTop) node.scrollTop = top
        else if (top + height > node.scrollTop + node.clientHeight)
          node.scrollTop = top + height - node.clientHeight
      }
    },
    [virtualized, virtualizer, rowHeight, rowStep, customRows],
  )
  const activeKey = options[active]?.value
  const last = useRef<{ key: Key | undefined; query?: string } | null>(null)
  useIsomorphicLayoutEffect(() => {
    if (virtualized && !viewport) return
    // Appending a page must not scroll back to the keyboard cursor.
    if (
      last.current &&
      last.current.key === activeKey &&
      last.current.query === resultsQuery
    )
      return
    last.current = { key: activeKey, query: resultsQuery }
    reveal(active)
  }, [active, activeKey, resultsQuery, reveal, virtualized, viewport])
  const hint = useOptionHint(active, options)
  function navigate(event: KeyboardEvent) {
    const { key } = event
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return
    hint.keyboard()
    event.preventDefault()
    const step = key === 'End' || key === 'ArrowUp' ? -1 : 1
    let i =
      key === 'Home'
        ? 0
        : key === 'End' || (active < 0 && step < 0)
          ? options.length - 1
          : active + step
    while (options[i] && isDisabled(options[i]!)) i += step
    const option = options[i]
    if (!option) return
    if (i === active) {
      reveal(i)
      return
    }

    setCurrent(option.value)
  }
  const rows = virtualized
    ? virtualizer.getVirtualItems()
    : options.map((_, index) => ({ index, start: index * rowStep }))
  return {
    measureRow:
      virtualized && customRows ? virtualizer.measureElement : measureRow,
    ref,
    scroller,
    active,
    setCurrent,
    navigate,
    hint,
    rows,
    tail:
      options.length &&
      source.loadingState === 'loadingMore' &&
      (resultsQuery === undefined || query === resultsQuery)
        ? pageSkeleton()
        : null,
    height: virtualized ? virtualizer.getTotalSize() : undefined,
  }
}
