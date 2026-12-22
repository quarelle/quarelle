import { componentTableHeight, directory } from './componentDirectory'
import { forwardRef, useState, type Ref } from 'react'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { DataGrid, useCreateTable, type UiRoleProps } from '@quarelle/core'
import {
  cellEditing,
  pagination,
  type CellEditorProps,
} from '@quarelle/plugins'
import { Button as KitButton, type ButtonProps } from '@quarelle/ui'
import { MaterialActionButton } from './MaterialActionComponents'
import { materialIcons } from './appearanceIcons'

const rows = directory
const columns = [{ accessorKey: 'name', header: 'Name', size: 240 }]
const getRowId = (row: (typeof rows)[number]) => row.id

const PageButton = forwardRef<HTMLElement, Omit<UiRoleProps['Button'], 'ref'>>(
  function PageButton(bindingsFromGrid, ref) {
    const props = bindingsFromGrid as ButtonProps
    if (props.href !== undefined)
      return <KitButton {...props} ref={ref as Ref<HTMLAnchorElement>} />
    if (!('data-page-number' in props))
      return <KitButton {...props} ref={ref as Ref<HTMLButtonElement>} />
    const { variant: _variant, start, end, ...bindings } = props
    return (
      <Button
        {...bindings}
        startIcon={start}
        endIcon={end}
        color="primary"
        size="small"
        variant={props['aria-current'] === 'page' ? 'contained' : 'outlined'}
        ref={ref as Ref<HTMLButtonElement>}
        sx={{ minWidth: 28 }}
      />
    )
  },
)
const buttons = { Button: PageButton, IconButton: MaterialActionButton }

export function PageButtonsTable() {
  const table = useCreateTable({
    columns,
    data: rows,
    getRowId,
    enableStatusBar: true,
    plugins: [pagination({ initialPageSize: 12, pageSizes: false })],
  })
  return (
    <DataGrid
      table={table}
      height={componentTableHeight}
      components={buttons}
      icons={materialIcons}
    />
  )
}

function NameEditor({
  text,
  label,
  error,
  setText,
  commitText,
  cancel,
}: CellEditorProps) {
  const [draft, setDraft] = useState(text)
  return (
    <TextField
      autoFocus
      fullWidth
      size="small"
      variant="standard"
      value={draft}
      error={!!error}
      helperText={error}
      slotProps={{ htmlInput: { 'aria-label': label } }}
      onBlur={event => commitText(event.target.value)}
      onChange={event => {
        setDraft(event.target.value)
        setText(event.target.value)
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return
        if (event.key !== 'Enter' && event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        if (event.key === 'Enter') commitText(draft)
        else cancel()
      }}
    />
  )
}
export function CellEditorTable() {
  const [data, setData] = useState(rows)
  const table = useCreateTable({
    columns,
    data,
    getRowId,
    plugins: [
      cellEditing({
        editor: props => <NameEditor {...props} />,
        onCellEdit: ({ rowId, value }) =>
          setData(current =>
            current.map(row =>
              row.id === rowId ? { ...row, name: String(value) } : row,
            ),
          ),
      }),
    ],
  })
  return <DataGrid table={table} height={componentTableHeight} />
}
