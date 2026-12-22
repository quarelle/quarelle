import type { Row, Table } from '../../../../grid/types/src'
import {
  cancelMenuAction,
  runMenuAction,
} from '../../../../grid/engine/src/actions/headerActions/actionStatus'
import { setActionOwner } from '../../../../grid/engine/src/actions/actionOwners'
import { rowPinningLabels } from '../../../row-pinning/src/labels'
import { changePin } from './changePin'

type PinRow = Row<any, any>

const moveAction = {
  id: 'move',
  label: (labels: object) => rowPinningLabels(labels).move,
  icon: () => null,
  target: ({ row }: { row: PinRow }) => ({ row: row.id }),
  onSelect: (
    ctx: {
      table: Table<any, any>
      row: PinRow
      side: 'top' | 'bottom'
      index: number
    },
    _event?: unknown,
    context?: { signal?: AbortSignal },
  ) =>
    changePin(ctx.table, ctx.row, ctx.side, ctx.index, context?.signal, () =>
      cancelMenuAction({ id: 'move' }, ctx, 'api'),
    ),
}
setActionOwner(moveAction, 'rowPinning')

export const movePinnedRow = (
  table: Table<any, any>,
  row: PinRow,
  side: 'top' | 'bottom',
  target: string,
) => {
  const order = table.atoms.rowPinning.get()[side]
  if (!order.includes(row.id) || table.atoms.sorting?.get()?.length) return
  const index = order.indexOf(target)
  if (index >= 0) runMenuAction(moveAction, { table, row, side, index })
}
