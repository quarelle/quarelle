/**
 * Служебная колонка-ручка перетаскивания строки. `cell` — компонент напрямую
 * (нативный FlexRender).
 */
import {
  ACTION_COLUMN_CONTENT_PADDING,
  getActionColumnId,
} from '../../../../grid/engine/src/assembly/createColumns/actionColumnParams'
import type { ColumnDef } from '../../../../grid/types/src'
import { RowDraggingComponent } from './RowDraggingComponent'

/** Stable id of the row drag handle column. */
export const ROW_DRAGGING_COLUMN_ID = getActionColumnId('rowDragging')
/** Компактная кнопка кита — `--qrl-comp-button-size-compact` (ADR 0114). */
const DRAG_HANDLE_SIZE = 24

export const COLUMN_DRAGGING_SIZE =
  DRAG_HANDLE_SIZE + ACTION_COLUMN_CONTENT_PADDING * 2

const leafColumn = {
  id: ROW_DRAGGING_COLUMN_ID,
  accessorKey: 'id',
  minSize: COLUMN_DRAGGING_SIZE,
  size: COLUMN_DRAGGING_SIZE,
  header: undefined,
  enableSorting: false,
  enableResizing: false,
  cell: RowDraggingComponent,
} as unknown as ColumnDef<any, any, any>

export const getRowDraggingColumn = (): ColumnDef<any, any, any> => leafColumn
