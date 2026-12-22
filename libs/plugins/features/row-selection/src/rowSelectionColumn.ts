/**
 * Служебная колонка выбора. `header`/`cell` — компоненты с хуками плагина от
 * `definePlugin` (нативный FlexRender рендерит обёртку).
 */
import { getActionColumnId } from '../../../../grid/engine/src/assembly/createColumns/actionColumnParams'
import type { ServiceColumnParts } from '../../../../grid/engine/src/extensions/definePlugin'
import type { ColumnDef } from '../../../../grid/types/src'

/** Stable id of the row selection column. */
export const ROW_SELECTION_COLUMN_ID = getActionColumnId('rowSelection')

export const getRowSelectionColumn = ({
  cell,
  header,
}: ServiceColumnParts): ColumnDef<any, any, any> =>
  ({
    id: ROW_SELECTION_COLUMN_ID,
    accessorKey: ROW_SELECTION_COLUMN_ID,
    skeletonCell: 'control',
    minSize: 0,
    enableSorting: false,
    enableResizing: false,
    header,
    cell,
  }) as unknown as ColumnDef<any, any, any>
