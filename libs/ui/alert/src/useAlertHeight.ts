import { animateUi } from '../../motion/src/animateUi'
import { useCallback, useRef } from 'react'
import { parseDuration } from '../../../runtime/dom/src/cssTime'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'

/** Measure the final layout before paint, including an automatic move to stacked. */
export function useAlertHeight() {
  const previous = useRef<number | null>(null)
  const running = useRef<Animation | null>(null)
  useIsomorphicLayoutEffect(() => () => running.current?.cancel(), [])

  return useCallback((root: HTMLElement | null, leaving: boolean) => {
    const motion = running.current
    // Rerendering the owner during exit must not restart the collapse timer.
    if (root && leaving && motion && previous.current === 0) return
    const interrupted = motion && motion.playState !== 'finished'
    // At dismissal the held message still has its live layout, including any
    // wrapping caused by a container resize since the last React render.
    const from =
      root && (interrupted || leaving) ? root.offsetHeight : previous.current
    const padding =
      interrupted && root ? getComputedStyle(root).paddingBlock : null
    motion?.cancel()
    running.current = null
    const to = root && !leaving ? root.offsetHeight : 0
    previous.current = to
    if (!root || from === null || from === to) return

    const css = getComputedStyle(root)
    const duration = parseDuration(
      css.getPropertyValue('--qrl-comp-motion-duration'),
    )
    if (!duration || css.position === 'absolute' || css.position === 'fixed')
      return

    // Let the border box reach zero without scaling the text and controls.
    const inset = css.paddingBlock
    running.current = animateUi(
      root,
      {
        height: [from + 'px', to + 'px'],
        minHeight: ['0px', '0px'],
        paddingBlock: [
          padding ?? (from ? inset : '0px'),
          leaving ? '0px' : inset,
        ],
        overflow: ['clip', 'clip'],
      },
      {
        duration,
        easing: css.getPropertyValue('--qrl-comp-motion-easing').trim(),
        fill: leaving ? 'forwards' : 'none',
      },
    )
  }, [])
}
