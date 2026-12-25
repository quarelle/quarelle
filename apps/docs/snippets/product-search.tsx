import { type FormEvent, useEffect, useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnSorting, pagination } from '@quarelle/plugins'

export interface CatalogProduct {
  sku: string
  name: string
  stock: number
}

const columns = [
  { accessorKey: 'sku', header: 'SKU' },
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'stock', header: 'Stock', dataType: 'number' },
]

const plugins = [columnSorting(), pagination()]

interface ProductCatalogProps {
  products: CatalogProduct[]
  /** For example, from the address of the page. */
  openAt?: string
}

export function ProductCatalog({ products, openAt }: ProductCatalogProps) {
  const [message, setMessage] = useState('')
  const table = useCreateTable({
    columns,
    data: products,
    getRowId: product => product.sku,
    plugins,
  })

  const showProduct = async (sku: string) => {
    const found = await table.scrollToRow(sku, { align: 'center' })
    if (found) table.flashOutcome({ row: sku }, 'arrived')
    setMessage(found ? `Showing ${sku}` : `${sku} is not in this list`)
  }

  useEffect(() => {
    if (openAt) void table.scrollToRow(openAt, { align: 'center' })
  }, [openAt, table])

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const sku = new FormData(event.currentTarget).get('sku')
    void showProduct(String(sku))
  }

  return (
    <>
      <form onSubmit={search}>
        <input name="sku" aria-label="SKU" required />
        <button type="submit">Show</button>
        <span role="status">{message}</span>
      </form>
      <DataGrid table={table} height={320} />
    </>
  )
}
