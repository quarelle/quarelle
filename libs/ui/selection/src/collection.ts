/** @inline */
export interface CollectionProps {
  /** Request state for options or the next page. Omit for a static list. Passing idle explicitly enables request status handling. */
  loadingState?: 'idle' | 'loading' | 'loadingMore' | 'error' | 'loadMoreError'
  /** Details for a failed request. */
  loadErrorMessage?: string
  /** Offers a retry action after a request fails. */
  onRetry?: () => void
  /** Requests the next page near the end of the list. Omit after the last page. */
  onLoadMore?: () => void
  /** Query for the displayed results. An empty string also enables server mode. */
  resultsQuery?: string
}

export interface SearchProps<Option> {
  /**
   * Locks selection changes while saving. Search and navigation remain available.
   *
   * @defaultValue `false`
   */
  pending?: boolean
  /** Receives search input changes and resets. */
  onQueryChange?: (query: string) => void
  /**
   * Selected options outside the current page.
   *
   * @defaultValue `[]`
   */
  selectedOptions?: readonly Option[]
}

export function collectionState(
  props: CollectionProps,
  query: string,
  saving = false,
) {
  const { loadingState: state, resultsQuery } = props
  const stale = resultsQuery !== undefined && resultsQuery !== query
  const failed = state === 'error' || state === 'loadMoreError'
  const loading =
    state === 'loading' || state === 'loadingMore' || (stale && !failed)
  const refreshing = loading && state !== 'loadingMore'
  return {
    stale,
    failed,
    loading,
    refreshing,
    locked: stale || saving,
  }
}
