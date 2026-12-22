import { useRef } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useScrollFade } from '../scroll/useScrollFade'
import styles from '../surface/Popup.module.css'

/** Keep a single scroll viewport when a wrapped heading leaves less than one row. */
export function usePanelBody(kind: 'popover' | 'stack') {
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    const body = ref.current
    if (!body) return
    const panel = body.parentElement!
    if (
      panel.hidden ||
      (kind === 'popover' && !panel.classList.contains(styles.panel))
    )
      return

    const update = () => {
      // Measure the fixed sections including their spacing in either scroll mode.
      const first = panel.firstElementChild as HTMLElement
      const last = panel.lastElementChild as HTMLElement
      const fixed =
        last.offsetTop + last.offsetHeight - first.offsetTop - body.offsetHeight
      const row = parseFloat(getComputedStyle(body).minBlockSize)
      const whole =
        fixed + row > panel.clientHeight &&
        (kind === 'stack' ||
          !body.querySelector(
            '[data-panel-stack], [data-popup-scroller], [role="listbox"]',
          ))
      if (panel.hasAttribute('data-scroll-panel') === whole) return
      panel.toggleAttribute('data-scroll-panel', whole)
      const focused = panel.ownerDocument.activeElement
      if (focused && panel.contains(focused))
        focused.scrollIntoView({ block: 'nearest' })
    }
    // Switching the scroll owner resizes Body. Write outside the observer cycle.
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    })
    observer.observe(panel)
    for (const section of panel.children) {
      if (section !== body) observer.observe(section, { box: 'border-box' })
    }
    update()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  })
  return useScrollFade<HTMLDivElement>(ref, { deferResize: true })
}
