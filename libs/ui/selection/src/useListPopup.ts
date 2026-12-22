import { animateUi } from '../../motion/src/animateUi'
import { useRef, useState } from 'react'
import { parseDuration } from '../../../runtime/dom/src/cssTime'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import type { CollectionProps } from './collection'

// Keep the last placement as the preference. Base UI still handles collisions
// when scrolling or resizing leaves too little room on that side.
export function useListPlacement(open: boolean) {
  const [node, ref] = useState<HTMLDivElement | null>(null)
  const [side, setSide] = useState<'top' | 'bottom'>('bottom')
  useIsomorphicLayoutEffect(() => {
    if (!node || !open) return
    const remember = () => {
      const current = node.dataset.side
      if (current === 'top' || current === 'bottom') setSide(current)
    }
    remember()
    const observer = new MutationObserver(remember)
    observer.observe(node, { attributes: true, attributeFilter: ['data-side'] })
    return () => observer.disconnect()
  }, [node, open])
  if (!node && side !== 'bottom') setSide('bottom')
  return { ref, side }
}

/** Animate changes of the result set, never changes of the virtual window. */
export function useResultHeight(
  node: HTMLDivElement | null,
  open: boolean,
  count: number,
  state: CollectionProps['loadingState'],
  skeleton: boolean,
) {
  const previous = useRef(0)
  const running = useRef<Animation | null>(null)
  useIsomorphicLayoutEffect(() => {
    if (!open || !node) {
      previous.current = 0
      return
    }
    const resize = new ResizeObserver(() => {
      if (!running.current) previous.current = node.offsetHeight
    })
    resize.observe(node)
    return () => {
      resize.disconnect()
      if (running.current) {
        node.style.height = node.offsetHeight + 'px'
        running.current.cancel()
        running.current = null
      }
    }
  }, [open, node])
  useIsomorphicLayoutEffect(() => {
    if (!open || !node) return
    const from = running.current ? node.offsetHeight : previous.current
    running.current?.cancel()
    running.current = null
    node.style.removeProperty('height')
    const to = node.offsetHeight
    previous.current = to
    if (!from || from === to) return
    const css = getComputedStyle(node)
    const duration = parseDuration(
      css.getPropertyValue('--qrl-comp-motion-duration'),
    )
    if (!duration) return
    // Let the positioner measure the final height once. Compensate above
    // the panel so its bottom edge stays attached throughout the transition.
    const above = node.dataset.side === 'top'
    const animation = animateUi(
      node,
      {
        height: [from + 'px', to + 'px'],
        overflow: ['clip', 'clip'],
        ...(above && { marginTop: [to - from + 'px', '0px'] }),
      },
      {
        duration,
        easing: css.getPropertyValue('--qrl-comp-motion-easing').trim(),
      },
    )
    if (!animation) return
    running.current = animation
    animation.onfinish = () => {
      if (running.current === animation) running.current = null
    }
  }, [open, node, count, state, skeleton])
}
