/**
 * Служебная колонка раскрытия. `cell` — компонент с хуками плагина от `definePlugin`.
 */
import { getActionColumnId } from '../../../../grid/engine/src/assembly/createColumns/actionColumnParams'
import type { ServiceColumnParts } from '../../../../grid/engine/src/extensions/definePlugin'
import type { ColumnDef } from '../../../../grid/types/src'

/** Stable id of the row expansion column. */
export const ROW_EXPANDING_COLUMN_ID = getActionColumnId('rowExpanding')

export const getRowExpandingColumn = ({
  cell,
  header,
}: ServiceColumnParts): ColumnDef<any, any, any> =>
  ({
    id: ROW_EXPANDING_COLUMN_ID,
    skeletonCell: 'toggle',
    accessorKey: 'id',
    minSize: 0,
    header,
    enableSorting: false,
    enableResizing: false,
    cell,
  }) as unknown as ColumnDef<any, any, any>
