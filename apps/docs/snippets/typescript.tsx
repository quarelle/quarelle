import { useCreateTable, type GridFeatures } from '@quarelle/core'
import { columnPinning, columnSorting } from '@quarelle/plugins'
import type { ColumnDef } from '@tanstack/react-table'

interface Person {
  id: string
  name: string
}

// Keep the plugin list outside the component: it also defines the feature type.
const plugins = [columnPinning(), columnSorting()] as const
type Features = GridFeatures<typeof plugins>

const columns: ColumnDef<Features, Person, unknown>[] = [
  { accessorKey: 'name', header: 'Name', enableSorting: true },
]

export const usePeopleTable = (data: Person[]) =>
  useCreateTable({ columns, data, plugins: [...plugins] })
