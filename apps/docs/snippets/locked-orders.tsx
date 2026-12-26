import { DataGrid, useCreateTable } from '@quarelle/core'
import { rowSelection } from '@quarelle/plugins'

interface Order {
  id: string
  status: 'new' | 'archived'
}

const columns = [
  { accessorKey: 'id', header: 'Order', size: 120 },
  { accessorKey: 'status', header: 'Status', size: 160 },
]

const plugins = [
  rowSelection({
    canSelectRow: row => (row.original as Order).status !== 'archived',
  }),
]

export function LockedOrders({ orders }: { orders: Order[] }) {
  const table = useCreateTable({
    columns,
    data: orders,
    getRowId: order => order.id,
    plugins,
  })
  return <DataGrid table={table} />
}
