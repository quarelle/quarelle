import { animateUi } from '../../motion/src/animateUi'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { parseDuration } from '../../../runtime/dom/src/cssTime'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { collectionState, type CollectionProps } from './collection'

type Message = {
  failed: boolean
  filtered: boolean
  reason?: string
  retry: boolean
}

export type CollectionPresentation = {
  skeleton: boolean
  retained?: Message
  result: RefObject<HTMLDivElement | null>
}

// Keep only the visual description of the last stub, never its callbacks.
// One timer spans changes of query and transitions between empty and stale rows.
export function useCollectionPresentation(
  source: CollectionProps,
  query: string,
  empty: boolean,
  open = true,
): CollectionPresentation {
  const { stale, refreshing, failed, loading } = collectionState(source, query)
  const waiting = open && (empty ? loading : stale && refreshing)
  const [elapsed, setElapsed] = useState(false)
  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setElapsed(true), 200)
    return () => clearTimeout(timer)
  }, [waiting])
  if (!waiting && elapsed) setElapsed(false)
  const skeleton = waiting && elapsed
  const filtered = !!query.trim()
  const retry = !!source.onRetry
  const reason = source.loadErrorMessage
  const message = useMemo(
    () =>
      open && empty && !loading
        ? { failed, filtered, reason, retry }
        : undefined,
    [open, empty, loading, failed, filtered, reason, retry],
  )
  const [last, setLast] = useState(message)
  const retain = waiting && empty && !skeleton
  if (!retain && last !== message) setLast(message)

  const result = useRef<HTMLDivElement>(null)
  const shown = useRef(false)
  useIsomorphicLayoutEffect(() => {
    const reveal = shown.current && open && !waiting
    shown.current = skeleton
    const node = result.current
    if (!reveal || !node) return
    const style = getComputedStyle(node)
    const duration = parseDuration(
      style.getPropertyValue('--qrl-comp-motion-duration'),
    )
    if (!duration) return
    const animation = animateUi(
      node,
      { opacity: [0, 1] },
      {
        duration,
        easing: style.getPropertyValue('--qrl-comp-motion-easing-out').trim(),
      },
    )
    return () => animation?.cancel()
  }, [skeleton, open, waiting, empty, query])
  return { skeleton, retained: retain ? last : undefined, result }
}
