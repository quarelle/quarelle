import { useEffect, useState } from 'react'
import { DataGrid, type Draft, useCreateTable } from '@quarelle/core'
import {
  cellEditing,
  type CellEditBatch,
  editHistory,
  unsavedChanges,
} from '@quarelle/plugins'

export interface StockItem {
  sku: string
  product: string
  counted: number
}

export interface StockChange {
  sku: string
  field: string
  value: unknown
}

export interface StockAnswer {
  /** Every item as it is on the server after the request. */
  items: StockItem[]
  refused: { sku: string; field: string; reason: string }[]
}

const columns = [
  { accessorKey: 'sku', header: 'SKU', size: 110 },
  { accessorKey: 'product', header: 'Product', size: 220 },
  { accessorKey: 'counted', header: 'Counted', dataType: 'number' },
]

interface StockCountProps {
  initialItems: StockItem[]
  saveChanges: (
    changes: StockChange[],
    signal: AbortSignal,
  ) => Promise<StockAnswer>
}

export function StockCount({ initialItems, saveChanges }: StockCountProps) {
  const [items, setItems] = useState(initialItems)
  const [drafts, setDrafts] = useState<readonly Draft[]>([])
  const unsaved = drafts.length > 0

  useEffect(() => {
    if (!unsaved) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const saveBatch = async (
    { cells }: CellEditBatch,
    { signal }: { signal: AbortSignal },
  ) => {
    const answer = await saveChanges(
      cells.map(cell => ({
        sku: cell.rowId,
        field: cell.columnId,
        value: cell.value,
      })),
      signal,
    )
    setItems(answer.items)
    return {
      refused: answer.refused.map(({ sku, field, reason }) => ({
        rowId: sku,
        columnId: field,
        reason,
      })),
    }
  }

  const table = useCreateTable({
    columns,
    data: items,
    getRowId: item => item.sku,
    enableToolbar: true,
    drafts,
    onDraftsChange: setDrafts,
    plugins: [
      cellEditing({
        saveMode: 'manual',
        onCommitEdits: saveBatch,
        canEditCell: ({ column }) => column.id === 'counted',
      }),
      unsavedChanges(),
      editHistory(),
    ],
  })

  return <DataGrid table={table} height={320} />
}
