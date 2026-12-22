import type {
  ColumnFiltersState,
  SortingState,
  Updater,
} from '../../../../grid/types/src'
import type { SortablePinsProps } from '../../../../grid/engine/src/extensions/pluginWrappers'
import type { RowSource } from '../../../../grid/engine/src/rows/rowSource'

/** Query and visibility of restored pinned rows. */
export interface PinnedRowsRequest {
  ids: string[]
  request: {
    sorting: SortingState
    columnFilters: ColumnFiltersState
    globalFilter: string
    grouping: string[]
    pagination?: { pageIndex: number; pageSize: number }
  }
  visibility: 'hide' | 'keep'
  signal: AbortSignal
}
/** Reload pinned rows for the current query. */
export type GetPinnedRows<TData = any> = (
  request: PinnedRowsRequest,
) => Promise<{ rows: TData[]; filteredOut?: string[] }>

/** Ordered row IDs at the top and bottom edges. */
export interface PinnedRowsState {
  top: string[]
  bottom: string[]
}

export type PinPosition = keyof PinnedRowsState | false

export interface RowPinningModelOptions {
  /** Resolve saved pin IDs against the current server query. */
  getPinnedRows?: GetPinnedRows
  /** Enable the model. */
  enabled?: boolean
  /** Pin order controlled by the application. */
  rowPinning?: PinnedRowsState
  /** Initial pin order for an uncontrolled grid. */
  initialRowPinning?: PinnedRowsState
  /** Called when the grid changes the pin order. */
  onRowPinningChange?: (next: PinnedRowsState) => void
  /** Maximum number of rows across both edges. Defaults to five. */
  maxPinnedRows?: number
  /** Keep rows visible across filtering and pagination. Defaults to hide. */
  visibility?: 'hide' | 'keep'
}

export interface PinOptions {
  movePinnedRow?: SortablePinsProps['movePinnedRow']
  enableRowPinning: boolean
  maxPinnedRows: number
  rowPinVisibility: 'hide' | 'keep'
  onRowPinningChange?: (updater: Updater<PinnedRowsState>) => void
}

export interface PinTable {
  options: PinOptions & {
    getRowSource?: (table: unknown) => RowSource
    pagedRows?: boolean
  }
  atoms: {
    rowPinning: {
      get: () => PinnedRowsState
      set: (value: PinnedRowsState) => void
    }
    pagination?: { get: () => { pageIndex: number; pageSize: number } }
    sorting?: { get: () => readonly unknown[] }
  }
}
