import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import { cellEditing, columnFiltering, columnSorting } from '@quarelle/plugins'

export interface Ticket {
  id: string
  title: string
  status: number
  tags: string[]
  assigneeId: string
}

export interface TicketsProps {
  tickets: Ticket[]
  /** Names of the people in `tickets`. */
  names: ReadonlyMap<string, string>
  findPeople: (
    text: string,
    signal: AbortSignal,
  ) => Promise<{ value: string; label: string }[]>
}

const statuses = [
  { value: 1, label: 'New' },
  { value: 2, label: 'In progress' },
  { value: 3, label: 'On hold', disabled: true },
]

const tags = [
  { value: 'bug', label: 'Bug' },
  { value: 'docs', label: 'Documentation' },
]

export function Tickets({ tickets, names, findPeople }: TicketsProps) {
  const [data, setData] = useState(tickets)
  const [columns] = useState(() => [
    { accessorKey: 'title', header: 'Title' },
    {
      accessorKey: 'status',
      header: 'Status',
      dataType: 'number',
      lookup: { options: statuses },
    },
    {
      accessorKey: 'tags',
      header: 'Tags',
      lookup: { options: tags, multiple: true as const },
    },
    {
      accessorKey: 'assigneeId',
      header: 'Assignee',
      lookup: {
        getOptionLabel: (id: string) => names.get(id),
        loadOptions: (text: string, context: { signal: AbortSignal }) =>
          findPeople(text, context.signal),
      },
    },
  ])
  const table = useCreateTable({
    columns,
    data,
    getRowId: ticket => ticket.id,
    plugins: [
      columnSorting(),
      columnFiltering(),
      cellEditing({
        onCellEdit: ({ rowId, columnId, value }) =>
          setData(rows =>
            rows.map(row =>
              row.id === rowId ? { ...row, [columnId]: value } : row,
            ),
          ),
      }),
    ],
  })

  return <DataGrid table={table} height={320} />
}
