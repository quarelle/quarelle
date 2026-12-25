/* global document */
import React, { useEffect, useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  cellEditing,
  columnSorting,
  failureLog,
  pagination,
  quickSearch,
} from '@quarelle/plugins'

const columns = [
  { id: 'name', accessorKey: 'name', header: 'Order', size: 220 },
  {
    id: 'owner',
    accessorKey: 'owner',
    header: 'Owner',
    size: 220,
    dataType: 'object',
    lookup: {
      loadOptions: async query => {
        const response = await fetch(
          '/api/owners?q=' + encodeURIComponent(query),
        )
        if (!response.ok) throw new Error('Lookup failed')
        const options = await response.json()
        document.documentElement.dataset.settled = 'owner:' + query
        return options
      },
    },
  },
]
export function Orders() {
  const [data, setData] = useState([])
  useEffect(() => {
    fetch('/api/orders')
      .then(response => response.json())
      .then(setData)
  }, [])
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.id,
    enableKeyboardNavigation: true,
    plugins: [
      columnSorting(),
      quickSearch({ debounceMs: 0 }),
      pagination({ initialPageSize: 2 }),
      failureLog(),
      cellEditing({
        searchDebounceMs: 0,
        async onCellEdit({ rowId, value }) {
          const response = await fetch('/api/owner', {
            method: 'PUT',
            body: JSON.stringify({ rowId, ownerId: value.id }),
          })
          if (!response.ok) {
            await response.text()
            throw new Error('Save refused')
          }
          setData(await response.json())
        },
      }),
    ],
  })
  return <DataGrid table={table} height={300} />
}
