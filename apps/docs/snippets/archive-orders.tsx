import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  pagination,
  rowSelection,
  type RowSelectionValue,
} from '@quarelle/plugins'
import {
  countSelected,
  type SelectionRequest,
  toSelectionRequest,
} from './selection-request'

export interface Order {
  id: string
  customer: string
}

const columns = [
  { accessorKey: 'id', header: 'Order', size: 120 },
  { accessorKey: 'customer', header: 'Customer', size: 220 },
]

interface ArchiveOrdersProps {
  /** One page of orders that match `status`. */
  orders: Order[]
  /** How many orders match `status` on the server. */
  total: number
  status: string
  page: { pageIndex: number; pageSize: number }
  onPageChange: (page: { pageIndex: number; pageSize: number }) => void
  archive: (status: string, selection: SelectionRequest) => Promise<void>
}

const serverPages = { pagination: 'server' } as const

export function ArchiveOrders({
  orders,
  total,
  status,
  page,
  onPageChange,
  archive,
}: ArchiveOrdersProps) {
  const [selected, setSelected] = useState<RowSelectionValue>({})
  const request = toSelectionRequest(selected)
  const count = countSelected(request, total)

  const table = useCreateTable({
    columns,
    data: orders,
    getRowId: order => order.id,
    dataMode: serverPages,
    rowCount: total,
    plugins: [
      rowSelection({
        rowSelection: selected,
        onRowSelectionChange: setSelected,
      }),
      pagination({ pagination: page, onPaginationChange: onPageChange }),
    ],
  })

  const archiveSelected = async () => {
    if (!window.confirm(`Archive ${count} orders?`)) return
    await archive(status, request)
    setSelected({})
  }

  return (
    <>
      <button
        type="button"
        disabled={count === 0}
        onClick={() => void archiveSelected()}
      >
        Archive {count}
      </button>
      <DataGrid table={table} height={360} />
    </>
  )
}
