import { useEffect, useRef } from 'react'
import { shouldLoadMore } from '../../../runtime/pagination/src/shouldLoadMore'
import type { CollectionProps } from '../../selection/src/collection'

export function useLoadMore(
  viewport: HTMLElement | null,
  loaded: number,
  query: string,
  { onLoadMore, loadingState = 'idle', resultsQuery }: CollectionProps,
  rowStep: number,
) {
  const thresholdPx = 2 * rowStep
  // Lock synchronously, including the gap before the owner reports loadingMore.
  const requested = useRef<{
    query: string
    loaded: number
    loadingObserved: boolean
  } | null>(null)
  useEffect(() => {
    if (!viewport || !onLoadMore || !loaded) {
      requested.current = null
      return
    }
    if (resultsQuery !== undefined && resultsQuery !== query) return
    if (loadingState === 'loadingMore' || loadingState === 'loadMoreError') {
      requested.current = { query, loaded, loadingObserved: true }
      return
    }
    if (loadingState !== 'idle') return
    const check = () => {
      if (!viewport.clientHeight) return
      const distance =
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
      if (distance > thresholdPx && requested.current?.loadingObserved)
        requested.current = null
      if (
        !shouldLoadMore({
          distance,
          thresholdPx,
          loaded,
          stalled:
            requested.current?.query === query &&
            requested.current.loaded === loaded,
        })
      )
        return
      requested.current = { query, loaded, loadingObserved: false }
      onLoadMore()
    }
    const observer = new ResizeObserver(check)
    observer.observe(viewport)
    viewport.addEventListener('scroll', check)
    check()
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', check)
    }
  }, [
    viewport,
    loaded,
    query,
    resultsQuery,
    onLoadMore,
    loadingState,
    thresholdPx,
  ])
}
