import { useMemo, useState } from 'react'
import { Archive, Copy } from 'lucide-react'
import {
  type CellComponentProps,
  type ContextMenuAction,
  DataGrid,
  definePlugin,
  type RowAction,
  useCreateTable,
} from '@quarelle/core'
import { contextMenu, rowActionMenu, rowActions } from '@quarelle/plugins'

export interface ShopOrder {
  id: string
  customer: string
  status: 'open' | 'paid' | 'archived'
}

type ArchiveOrder = (id: string, signal?: AbortSignal) => Promise<void>

const orderOf = (context: CellComponentProps) =>
  context.row.original as ShopOrder

const orderActions = (archiveOrder: ArchiveOrder) => {
  const archive: RowAction = {
    id: 'archive',
    slot: 'actionRowSlot',
    label: () => 'Archive',
    icon: () => <Archive size={16} />,
    disabled: context =>
      orderOf(context).status === 'open' && {
        kind: 'forbidden',
        reason: 'The order is not paid yet',
      },
    visible: context => orderOf(context).status !== 'archived',
    onSelect: (context, _event, request) =>
      archiveOrder(context.row.id, request?.signal),
    target: context => ({ row: context.row.id }),
  }
  const copyId: ContextMenuAction = {
    id: 'copyId',
    label: () => 'Copy order number',
    icon: () => <Copy size={16} />,
    onSelect: context => navigator.clipboard.writeText(context.row.id),
  }
  return definePlugin()({
    id: 'orderActions',
    slotActions: [archive],
    contextMenuActions: [copyId],
  })()
}

const columns = [
  { accessorKey: 'id', header: 'Order' },
  { accessorKey: 'customer', header: 'Customer' },
  { accessorKey: 'status', header: 'Status' },
]

interface ShopOrdersProps {
  initialOrders: ShopOrder[]
  archiveOrder: ArchiveOrder
}

export function ShopOrders({ initialOrders, archiveOrder }: ShopOrdersProps) {
  const [orders, setOrders] = useState(initialOrders)

  const plugins = useMemo(() => {
    const archive: ArchiveOrder = async (id, signal) => {
      await archiveOrder(id, signal)
      setOrders(current =>
        current.map(order =>
          order.id === id ? { ...order, status: 'archived' } : order,
        ),
      )
    }
    return [
      orderActions(archive),
      rowActions(),
      rowActionMenu({ mode: 'always' }),
      contextMenu(),
    ]
  }, [archiveOrder])

  const table = useCreateTable({
    columns,
    data: orders,
    getRowId: order => order.id,
    plugins,
  })

  return <DataGrid table={table} height={320} />
}
