import React from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  columnSorting,
  dataExport,
  exportFormats,
  quickSearch,
} from '@quarelle/plugins'

const data = [
  { id: 'a', name: 'Batch A', units: 12, rate: 0.15, day: '2026-03-01' },
  { id: 'b', name: 'Other', units: 7, rate: 0, day: '2026-03-02' },
  {
    id: 'c',
    name: 'Batch C, "Москва"',
    units: 23,
    rate: 0.25,
    day: '2026-03-03',
  },
]
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Order', size: 260 },
  { id: 'units', accessorKey: 'units', header: 'Units', dataType: 'number' },
  {
    id: 'rate',
    accessorKey: 'rate',
    header: 'Rate',
    dataType: 'number',
    format: { style: 'percent', maximumFractionDigits: 2 },
  },
  { id: 'day', accessorKey: 'day', header: 'Day', dataType: 'dateString' },
]
const formats = [
  exportFormats.csv(),
  exportFormats.xlsx({ sheetName: 'Orders', worker: true }),
]

export function ExportGrid() {
  const table = useCreateTable({
    data,
    columns,
    getRowId: row => row.id,
    timeZone: 'UTC',
    plugins: [
      columnSorting(),
      quickSearch({ debounceMs: 0 }),
      dataExport({ filename: 'orders', formats }),
    ],
  })
  return <DataGrid table={table} height={300} />
}
