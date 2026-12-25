import * as copy from '../../locale/src/messages'
import { useRef, useState } from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import { Bubble } from '../../bubble/src'
import styles from './SelectionSummary.module.css'

// Measure against the trigger's actual font. The probes never affect its width.
function useSummary(labels: string[], multiple: boolean) {
  const ref = useRef<HTMLSpanElement>(null)
  const [fit, setFit] = useState({ shown: 0, compact: false })
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const probe = node.querySelector<HTMLElement>('[data-probe]')!
    const text = probe.firstChild!
    const badges = Array.from(
      node.querySelectorAll<HTMLElement>('[data-badge]'),
    )
    function measure() {
      if (!node) return
      const width = node.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(node).columnGap)
      const compact =
        probe.nextElementSibling!.getBoundingClientRect().width > width
      let shown = 0
      if (labels.length && text) {
        const range = document.createRange()
        range.setStart(text, 0)
        let end = 0
        for (const [index, label] of labels.entries()) {
          end += label.length + (index ? 2 : 0)
          range.setEnd(text, end)
          const used = range.getBoundingClientRect().width
          if (used > width) break
          const left = labels.length - index - 1
          const extra = left
            ? gap +
              badges[String(left).length - 1]!.getBoundingClientRect().width
            : 0
          if (used + extra <= width) shown = index + 1
        }
      }
      setFit(prev =>
        prev.shown === shown && prev.compact === compact
          ? prev
          : { shown, compact },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(probe)
    return () => observer.disconnect()
  }, [labels])
  const hidden = fit.shown < labels.length
  const count = multiple && labels.length > 1 && hidden
  const shown = count ? fit.shown : labels.length
  return { ref, hidden, shown, compact: fit.compact }
}

export function useSelectionSummary(
  labels: string[],
  multiple: boolean,
  ru: boolean,
) {
  const { ref, hidden, shown, compact } = useSummary(labels, multiple)
  const { messages, locale } = useUiLocale()
  const all = labels.join(', ')
  const placeholder = messages.select ?? uiText(copy.select, ru)
  const total =
    messages.selected?.({ count: labels.length }) ??
    uiText(copy.selected, ru, { count: labels.length }, locale)
  const remaining = labels.length - shown
  const visible = !labels.length
    ? placeholder
    : shown
      ? labels.slice(0, shown).join(', ')
      : compact
        ? String(labels.length)
        : total
  const accessibleValue = !remaining
    ? visible
    : shown
      ? visible + ' +' + remaining + ', ' + labels.slice(shown).join(', ')
      : visible + ', ' + all

  return {
    hint: hidden ? all : undefined,
    all,
    accessibleValue,
    summary: (
      <span
        className={styles.value}
        ref={ref}
        aria-hidden={multiple || undefined}
      >
        <span className={styles.text} data-summary="">
          {visible}
        </span>
        {shown > 0 && remaining > 0 && (
          <Bubble tone="active" data-more="">
            +{remaining}
          </Bubble>
        )}
        <span className={styles.measure} aria-hidden="true">
          <span data-probe="" style={{ display: 'inline-block' }}>
            {all}
          </span>
          <span>{total}</span>
          {Array.from({ length: String(labels.length).length }, (_, i) => (
            <Bubble key={i} data-badge="" tone="active">
              +{'8'.repeat(i + 1)}
            </Bubble>
          ))}
        </span>
      </span>
    ),
  }
}
