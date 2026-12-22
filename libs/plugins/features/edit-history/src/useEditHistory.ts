import { pluginStateKey } from '../../../../grid/engine/src/extensions/definePlugin'
import { DRAFTS_KEY } from '../../../../grid/engine/src/actions/drafts/drafts'
import { useKeyedSlice } from '../../../../grid/engine/src/state/reactivity'
import { ID, type EditHistoryState } from './history'

// Draft changes also affect the unsaved flag of existing history entries.
export function useHistoryUpdates(table: unknown) {
  useKeyedSlice(table, pluginStateKey(ID))
  useKeyedSlice(table, DRAFTS_KEY)
}

/** Subscribe to the table's localized edit history, its current position and pending steps. */
export function useEditHistory(table: {
  getHistory: () => EditHistoryState
}): EditHistoryState {
  useHistoryUpdates(table)
  return table.getHistory()
}
