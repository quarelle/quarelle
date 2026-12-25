import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  columnSorting,
  pagination,
  type ServerActionContext,
} from '@quarelle/plugins'

export interface Customer {
  id: string
  name: string
  city: string
}

export interface CustomerQuery {
  sorting: { id: string; desc: boolean }[]
  pageIndex: number
  pageSize: number
}

export interface CustomerPage {
  customers: Customer[]
  total: number
}

const columns = [
  { accessorKey: 'name', header: 'Name', size: 220, enableSorting: true },
  { accessorKey: 'city', header: 'City', size: 180, enableSorting: true },
]

const serverData = { sorting: 'server', pagination: 'server' } as const

interface CustomersProps {
  firstPage: CustomerPage
  loadCustomers: (
    query: CustomerQuery,
    signal: AbortSignal,
  ) => Promise<CustomerPage>
}

export function Customers({ firstPage, loadCustomers }: CustomersProps) {
  const [result, setResult] = useState(firstPage)

  const load = async ({ signal }: ServerActionContext): Promise<void> => {
    const { sorting, pagination: page } = table.store.get()
    const next = await loadCustomers({ sorting, ...page }, signal)
    if (!signal.aborted) setResult(next)
  }

  const table = useCreateTable({
    columns,
    data: result.customers,
    getRowId: customer => customer.id,
    dataMode: serverData,
    rowCount: result.total,
    plugins: [
      columnSorting({
        onToggleColumnSort: (_id, _direction, context) => {
          table.setPageIndex(0)
          return load(context)
        },
      }),
      pagination({
        initialPageSize: 20,
        onPageChange: (_pageIndex, _pageSize, context) => load(context),
      }),
    ],
  })

  return <DataGrid table={table} height={400} />
}
