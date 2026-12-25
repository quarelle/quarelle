import type { RowSelectionAll, RowSelectionValue } from '@quarelle/plugins'

/** What the server receives in place of a list of all selected rows. */
export interface SelectionRequest {
  mode: 'only' | 'all-except'
  ids: string[]
}

const isRowSelectionAll = (
  value: RowSelectionValue,
): value is RowSelectionAll => Array.isArray((value as RowSelectionAll).except)

/** For a table without row groups and nested rows. */
export function toSelectionRequest(value: RowSelectionValue): SelectionRequest {
  if (isRowSelectionAll(value)) {
    return { mode: value.all ? 'all-except' : 'only', ids: value.except }
  }
  return { mode: 'only', ids: Object.keys(value).filter(id => value[id]) }
}

export function countSelected({ mode, ids }: SelectionRequest, total: number) {
  return mode === 'only' ? ids.length : total - ids.length
}
