/* global document, localStorage */
import React, { useEffect, useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  cellEditing,
  cellSelection,
  columnDragging,
  columnSizing,
  columnVisibility,
  pagination,
  quickSearch,
  rowDragging,
  rowSelection,
  serverRowModel,
} from '@quarelle/plugins'
import { Button, Form, TextField } from '@quarelle/ui'

const empty = []
const rows = ['Alpha', 'Bravo', 'Charlie', 'Delta'].map((name, i) => ({
  id: String(i),
  name,
  units: i + 1,
  code: 'SKU-' + i,
}))
const columns = [
  { id: 'name', accessorKey: 'name', header: 'Order', size: 180 },
  {
    id: 'units',
    accessorKey: 'units',
    header: 'Units',
    dataType: 'number',
    size: 140,
  },
  { id: 'code', accessorKey: 'code', header: 'Code', size: 160 },
]
const base = {
  columns,
  getRowId: row => row.id,
  enableKeyboardNavigation: true,
}

function useSaved(key, initial) {
  const [value, set] = useState(() => {
    const saved = localStorage.getItem(key)
    return saved === null ? initial : JSON.parse(saved)
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, set]
}

function Editor({ clipboard }) {
  const [data, setData] = useSaved('edits', rows)
  const [writes, setWrites] = useState([])
  function save(cells) {
    const changes = cells.map(({ rowId, columnId, value }) => ({
      rowId,
      columnId,
      value,
    }))
    setWrites(previous => [...previous, changes])
    setData(previous =>
      previous.map(row => {
        const next = { ...row }
        for (const change of changes)
          if (row.id === change.rowId) next[change.columnId] = change.value
        return next
      }),
    )
  }
  const table = useCreateTable({
    ...base,
    data,
    enableKeyboardNavigation: !clipboard,
    plugins: [
      cellEditing({
        validate: value => (value === 'Invalid' ? 'Reserved name' : null),
        onCellEdit: change => save([change]),
        onCommitEdits: batch => save(batch.cells),
      }),
      ...(clipboard ? [cellSelection()] : []),
    ],
  })
  return (
    <>
      <DataGrid table={table} height={300} />
      <output data-testid="writes">{JSON.stringify(writes)}</output>
    </>
  )
}

function RemoteGrid() {
  const table = useCreateTable({
    ...base,
    data: empty,
    plugins: [
      quickSearch({ debounceMs: 0 }),
      serverRowModel({
        blockSize: 50,
        // The transport deliberately delivers obsolete responses.
        async getRows({ globalFilter, start, end }) {
          const response = await fetch(
            '/api/rows?q=' +
              encodeURIComponent(globalFilter) +
              '&start=' +
              start +
              '&end=' +
              end,
          )
          if (!response.ok) {
            await response.text()
            throw new Error('Rows unavailable')
          }
          const result = await response.json()
          document.documentElement.dataset.settled = result.request
          return { rows: result.rows, rowCount: result.rows.length }
        },
      }),
    ],
  })
  return <DataGrid table={table} height={300} />
}

function RemoteScreen() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button onClick={() => setOpen(!open)}>
        {open ? 'Leave orders' : 'Open orders'}
      </button>
      {open && <RemoteGrid />}
    </>
  )
}

function Selection() {
  const [selected, setSelected] = useState({})
  const [processed, setProcessed] = useState([])
  const table = useCreateTable({
    ...base,
    data: rows,
    plugins: [
      rowSelection({
        rowSelection: selected,
        onRowSelectionChange: setSelected,
      }),
      quickSearch({ debounceMs: 0 }),
      pagination({ initialPageSize: 2 }),
    ],
  })
  return (
    <>
      <DataGrid table={table} height={300} />
      <button
        onClick={() =>
          setProcessed(rows.filter(row => selected[row.id]).map(row => row.id))
        }
      >
        Process selected
      </button>
      <output data-testid="processed">{processed.join(',')}</output>
    </>
  )
}

function Reorder() {
  const [data, setData] = useSaved('order', rows)
  const table = useCreateTable({
    ...base,
    data,
    plugins: [rowDragging({ onRowOrderChange: setData })],
  })
  return <DataGrid table={table} height={300} />
}

function Layout() {
  const [columnOrder, onColumnOrderChange] = useSaved('columns', [])
  const [sizes, onColumnSizingChange] = useSaved('sizes', {})
  const [visibility, onColumnVisibilityChange] = useSaved(
    'visibility',
    {},
  )
  const table = useCreateTable({
    ...base,
    data: rows,
    state: { columnOrder, columnSizing: sizes, columnVisibility: visibility },
    handlers: {
      onColumnOrderChange,
      onColumnSizingChange,
      onColumnVisibilityChange,
    },
    plugins: [columnSizing(), columnDragging(), columnVisibility()],
  })
  return (
    <>
      <button
        onClick={() => {
          table.setColumnSizing({ name: 280 })
          table.setColumnOrder(['units', 'name', 'code'])
          table.setColumnVisibility({ code: false })
        }}
      >
        Apply compact view
      </button>
      <DataGrid table={table} height={300} />
    </>
  )
}

function LocalGrid({ lang, color }) {
  const ru = lang === 'ru'
  const table = useCreateTable({
    ...base,
    locale: ru ? 'ru-RU' : 'en-US',
    data: rows,
  })
  return (
    <section lang={lang}>
      <DataGrid
        table={table}
        height={240}
        style={{ '--qrl-comp-popup-bg': color }}
        colorMode={ru ? 'dark' : 'light'}
        themeClassName={'shop-' + lang}
        localization={{
          shortcutsSearch: ru ? 'Найти действие' : 'Find command',
        }}
      />
    </section>
  )
}

function Invite() {
  const [state, setState] = useState('idle')
  return (
    <Form
      onSubmit={async event => {
        event.preventDefault()
        const email = new FormData(event.currentTarget).get('email')
        setState('sending')
        const response = await fetch('/api/invite', {
          method: 'POST',
          body: JSON.stringify({ email }),
        })
        await response.text()
        setState(response.ok ? 'sent' : 'error')
      }}
    >
      <TextField name="email" label="Email" type="email" required />
      <Button type="submit" pending={state === 'sending'}>
        Invite
      </Button>
      <output data-testid="result">{state}</output>
    </Form>
  )
}

export function Flows({ name }) {
  switch (name) {
    case 'editor':
      return <Editor />
    case 'clipboard':
      return <Editor clipboard />
    case 'server':
      return <RemoteScreen />
    case 'selection':
      return <Selection />
    case 'drag':
      return <Reorder />
    case 'layout':
      return <Layout />
    case 'locales':
      return (
        <>
          <LocalGrid lang="en" color="gold" />
          <LocalGrid lang="ru" color="teal" />
        </>
      )
    case 'invite':
      return <Invite />
    default:
      throw new Error('Unknown screen ' + name)
  }
}
