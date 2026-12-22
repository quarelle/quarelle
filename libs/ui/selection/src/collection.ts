/** @inline */
export interface CollectionProps {
  /** Request state for the option list, independent of saving the selection. */
  loadingState?: 'idle' | 'loading' | 'loadingMore' | 'error' | 'loadMoreError'
  /** Explanation shown for a failed request. */
  loadErrorMessage?: string
  /** Retry the failed request. Omit to hide the retry action. */
  onRetry?: () => void
  /** Called automatically near the end of the list. Omit after the last page. */
  onLoadMore?: () => void
  /** Query that produced the displayed options. Set even for an empty server query. */
  resultsQuery?: string
}

export interface SearchProps<Option> {
  /** Lock changes to the selection while saving. Search and navigation remain available. */
  pending?: boolean
  /** Called when the search input changes or resets. */
  onQueryChange?: (query: string) => void
  /** Selected options outside the current page, for their labels and constraints. */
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
