import { DataGrid, useCreateTable } from '@quarelle/core'
import { valueChangeFlash } from '@quarelle/plugins'

export interface Quote {
  symbol: string
  price: number
  volume: number
  updatedAt: string
}

const plugins = [valueChangeFlash()]

const columns = [
  { accessorKey: 'symbol', header: 'Symbol' },
  {
    accessorKey: 'price',
    header: 'Price',
    dataType: 'number',
    changeFlash: 'direction' as const,
  },
  { accessorKey: 'volume', header: 'Volume', dataType: 'number' },
  { accessorKey: 'updatedAt', header: 'Updated', changeFlash: false },
]

export function LivePrices({ quotes }: { quotes: Quote[] }) {
  const table = useCreateTable({
    columns,
    data: quotes,
    getRowId: quote => quote.symbol,
    plugins,
  })

  return <DataGrid table={table} height={320} />
}
