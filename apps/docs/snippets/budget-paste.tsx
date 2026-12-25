import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  cellEditing,
  type CellEditBatch,
  type CellEditCommit,
  cellSelection,
  type ParseClipboard,
} from '@quarelle/plugins'

export interface BudgetLine {
  id: string
  team: string
  january: number
  february: number
}

const columns = [
  { accessorKey: 'team', header: 'Team', size: 180 },
  { accessorKey: 'january', header: 'January', dataType: 'number' },
  { accessorKey: 'february', header: 'February', dataType: 'number' },
]

/** Reads text with semicolons and asks before pasting. */
const parseClipboard: ParseClipboard = async ({ text }, { confirm }) => {
  const separator = text.includes('\t') ? '\t' : ';'
  const rows = text
    .trimEnd()
    .split(/\r?\n/)
    .map(line => line.split(separator))
  return (await confirm()) ? rows : null
}

interface BudgetProps {
  lines: BudgetLine[]
  saveCell: (edit: CellEditCommit) => Promise<void>
  saveCells: (batch: CellEditBatch) => Promise<void>
}

export function Budget({ lines, saveCell, saveCells }: BudgetProps) {
  const table = useCreateTable({
    columns,
    data: lines,
    getRowId: line => line.id,
    plugins: [
      cellSelection({
        canSelectCell: ({ column }) => column.id !== 'team',
        parseClipboard,
      }),
      cellEditing({
        canEditCell: ({ column }) => column.id !== 'team',
        onCellEdit: saveCell,
        onCommitEdits: saveCells,
      }),
    ],
  })

  return <DataGrid table={table} height={320} />
}
