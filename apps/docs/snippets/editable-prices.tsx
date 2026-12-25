import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import { cellEditing, type CellEditCommit } from '@quarelle/plugins'

export interface Product {
  sku: string
  name: string
  price: number
}

const columns = [
  { accessorKey: 'sku', header: 'SKU', size: 110 },
  { accessorKey: 'name', header: 'Product', size: 220 },
  { accessorKey: 'price', header: 'Price', dataType: 'number' },
]

interface EditablePricesProps {
  initialProducts: Product[]
  /** Rejects with an Error whose message can be shown to the user. */
  saveProduct: (
    sku: string,
    change: Partial<Product>,
    signal: AbortSignal,
  ) => Promise<Product>
}

export function EditablePrices({
  initialProducts,
  saveProduct,
}: EditablePricesProps) {
  const [products, setProducts] = useState(initialProducts)

  const save = async (
    { rowId, columnId, value }: CellEditCommit,
    { signal }: { signal: AbortSignal },
  ) => {
    const saved = await saveProduct(rowId, { [columnId]: value }, signal)
    setProducts(items =>
      items.map(item => (item.sku === saved.sku ? saved : item)),
    )
  }

  const table = useCreateTable({
    columns,
    data: products,
    getRowId: product => product.sku,
    plugins: [
      cellEditing({
        onCellEdit: save,
        canEditCell: ({ column }) => column.id !== 'sku',
        validate: (value, { column }) =>
          column.id === 'price' && !(typeof value === 'number' && value > 0)
            ? 'Enter a price above zero'
            : null,
      }),
    ],
  })

  return <DataGrid table={table} height={320} />
}
