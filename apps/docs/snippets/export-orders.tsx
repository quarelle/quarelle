import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  columnFiltering,
  columnSorting,
  dataExport,
  exportFormats,
} from '@quarelle/plugins'

export interface Order {
  id: string
  customer: string
  total: number
  tags: string[]
}

const columns = [
  { accessorKey: 'id', header: 'Order' },
  { accessorKey: 'customer', header: 'Customer' },
  { accessorKey: 'total', header: 'Total', dataType: 'number' },
  { accessorKey: 'tags', header: 'Tags' },
]

const plugins = [
  columnSorting(),
  columnFiltering(),
  dataExport({
    formats: [exportFormats.xlsx({ sheetName: 'Orders' }), exportFormats.csv()],
    presets: [
      {
        id: 'accounting',
        label: 'For accounting',
        rows: 'all',
        columns: 'all',
        format: 'csv',
      },
    ],
    filename: settings => `orders-${settings.rows}`,
    formatValue: ({ value, column }) =>
      column.id === 'tags' ? (value as string[]).join('; ') : value,
  }),
]

export function ExportOrders({ orders }: { orders: Order[] }) {
  const table = useCreateTable({
    columns,
    data: orders,
    getRowId: order => order.id,
    enableToolbar: true,
    plugins,
  })

  return <DataGrid table={table} height={320} />
}
