import { DataGrid, type DataGridProps, type UiComponents } from '@quarelle/core'

interface ProductGridProps {
  table: DataGridProps['table']
  ProductCheckbox: NonNullable<UiComponents['Checkbox']>
  ProductIconButton: NonNullable<UiComponents['IconButton']>
}

export function ProductGrid({
  table,
  ProductCheckbox,
  ProductIconButton,
}: ProductGridProps) {
  const components = {
    Checkbox: ProductCheckbox,
    IconButton: ProductIconButton,
  } satisfies UiComponents
  return <DataGrid table={table} components={components} />
}
