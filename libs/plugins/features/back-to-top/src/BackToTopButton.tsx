/**
 * Кнопки «наверх» и «к первой колонке» в нижней панели (ADR 0082, ADR 0105). Место
 * держится всегда — меняется только видимость (BT4); у «к первой колонке» — только пока
 * тело прокручивается по горизонтали (BT18). После нажатия кнопка ждёт ухода фокуса в
 * состоянии `aria-disabled` (BT8).
 */
import { ArrowLeftToLine, ArrowUpToLine } from 'lucide-react'
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import {
  reportAction,
  sourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
import { useEffect, useRef, useState } from 'react'

import type { StatusBarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { scrollLayer } from '../../../../grid/engine/src/viewport/scrollStretch'
import { IconButton as BuiltinIconButton } from '../../../../ui/icon-button/src'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import styles from './BackToTop.module.css'
import {
  type EdgeAxis,
  findGridScroller,
  scrollToStart,
  scrollToTop,
  scrollsHorizontally,
  watchThreshold,
} from './model'
import { backToTopLabels } from './labels'

const ICON_SIZE = 16

interface EdgeOptions {
  backToTopThreshold?: number
  backToTopHorizontalThreshold?: number
  backToTopAxes?: 'vertical' | 'horizontal' | 'both'
}

/** Следит, прокручивается ли тело по горизонтали: ширина колонок и области меняется. */
const useScrollsHorizontally = (
  slot: { current: HTMLElement | null },
  active: boolean,
) => {
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const scroller = findGridScroller(slot.current)
    if (!active || !scroller) {
      return
    }
    const check = () => setScrolls(scrollsHorizontally(scroller))
    check()
    // Ширину по колонкам задают шапка и тело внутри таблицы, а не рамка таблицы: следим за
    // ними и за заменой узлов — открытая заново таблица дорастает до ширины колонок позже.
    const observer = new ResizeObserver(check)
    const observeAll = () => {
      observer.disconnect()
      observer.observe(scroller)
      const table = scroller.firstElementChild
      if (!table) return
      observer.observe(table)
      for (const part of table.children) observer.observe(part)
    }
    observeAll()
    const replaced = new MutationObserver(() => {
      observeAll()
      check()
    })
    replaced.observe(scroller, { childList: true })
    if (scroller.firstElementChild)
      replaced.observe(scroller.firstElementChild, { childList: true })
    return () => {
      observer.disconnect()
      replaced.disconnect()
    }
  }, [slot, active])
  return scrolls
}

const EdgeButton = ({
  table,
  axis,
}: StatusBarComponentProps & { axis: EdgeAxis }) => {
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()
  const icons = useIconOverrides()
  const slot = useRef<HTMLSpanElement>(null)
  const ref = useRef<HTMLButtonElement>(null)
  const [past, setPast] = useState(false)
  const [focused, setFocused] = useState(false)
  const options = table.options as EdgeOptions
  const axes = options.backToTopAxes ?? 'both'
  const enabled = axes === 'both' || axes === axis
  const horizontal = axis === 'horizontal'
  const threshold = horizontal
    ? options.backToTopHorizontalThreshold
    : options.backToTopThreshold
  const scrolls = useScrollsHorizontally(slot, enabled && horizontal)

  useEffect(() => {
    const scroller = findGridScroller(slot.current)
    if (!enabled || !scroller) {
      return
    }
    return watchThreshold(scrollLayer(scroller).area, threshold, setPast, axis)
  }, [enabled, threshold, axis])

  if (!enabled) {
    return null
  }

  const shown = past || focused
  const Icon = horizontal
    ? (icons.backToStart ?? ArrowLeftToLine)
    : (icons.backToTop ?? ArrowUpToLine)

  return (
    <span
      ref={slot}
      className={styles.slot}
      data-shown={shown || undefined}
      hidden={horizontal && !scrolls}
    >
      {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
      <IconButton
        ref={ref}
        label={
          horizontal
            ? backToTopLabels(labels).backToStart
            : backToTopLabels(labels).backToTop
        }
        shape="square"
        disabled={!past}
        tooltipWhenDisabled
        data-testid={horizontal ? 'back-to-start' : 'back-to-top'}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={event => {
          reportAction(table, {
            plugin: 'backToTop',
            action: horizontal ? 'scrollToStart' : 'scrollToTop',
            source: sourceOf(event),
          })
          // Safari не фокусирует кнопку по клику: без фокуса она скрылась бы сразу.
          ref.current?.focus({ preventScroll: true })
          const scroller = findGridScroller(slot.current)
          if (past && scroller) {
            ;(horizontal ? scrollToStart : scrollToTop)(table, scroller)
          }
        }}
      >
        <Icon width={ICON_SIZE} height={ICON_SIZE} />
      </IconButton>
    </span>
  )
}

export const BackToTopButton = (props: StatusBarComponentProps) => (
  <EdgeButton {...props} axis="vertical" />
)

export const BackToStartButton = (props: StatusBarComponentProps) => (
  <EdgeButton {...props} axis="horizontal" />
)
