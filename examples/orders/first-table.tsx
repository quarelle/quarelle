import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnSizing, columnSorting, rowSelection } from '@quarelle/plugins'
import { orders, orderColumns } from './first-orders'

const columns = orderColumns()

export function OrdersTable() {
  const table = useCreateTable({
    columns,
    data: orders,
    enableToolbar: false,
    enableFooter: false,
    plugins: [columnSorting(), columnSizing(), rowSelection()],
  })
  return <DataGrid table={table} height={306} />
}
