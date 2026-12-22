import type { ActionPanelControls } from '../../../../grid/engine/src/actions/headerActions'
import type { FilterDefColumn } from '../../column-filtering-model/src/conditions'

export interface FilterColumn extends FilterDefColumn {
  id: string
  getFilterValue: () => unknown
}

export interface FilterPanelProps {
  table: unknown
  column: FilterColumn
  debounceMs: number
  controls: ActionPanelControls
}
