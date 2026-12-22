import { animateUi } from '../../../motion/src/animateUi'
import { useRef } from 'react'
import { parseDuration } from '../../../../runtime/dom/src/cssTime'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import styles from './FieldLayout.module.css'

/** Only the space below the input transitions. The live message updates immediately. */
export function useFieldMessage(text: string | undefined) {
  const ref = useRef<HTMLDivElement>(null)
  const previous = useRef<number | null>(null)
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const from = previous.current
    let to = text ? node.offsetHeight : 0
    let motion: Animation | null = null
    if (from !== null && from !== to) {
      const css = getComputedStyle(node)
      const duration = parseDuration(
        css.getPropertyValue('--qrl-comp-motion-duration'),
      )
      if (duration) {
        motion = animateUi(
          node,
          { height: [from + 'px', to + 'px'], overflow: ['clip', 'clip'] },
          {
            duration,
            easing: css.getPropertyValue('--qrl-comp-motion-easing').trim(),
          },
        )
      }
    }
    // Wrapping may change between edits without a change of message.
    const observer =
      text &&
      new ResizeObserver(() => {
        if (!motion || motion.playState === 'finished') to = node.offsetHeight
      })
    if (observer) observer.observe(node)
    return () => {
      if (observer) observer.disconnect()
      // React may have replaced the text already. Read the animated box only
      // while it has an explicit height, otherwise use the last natural size.
      previous.current =
        motion?.playState === 'running' || motion?.playState === 'paused'
          ? node.offsetHeight
          : to
      motion?.cancel()
    }
  }, [text])
  return { ref, className: styles.message }
}
