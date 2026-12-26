import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnTotals, rowExpanding } from '@quarelle/plugins'

export interface Department {
  id: string
  name: string
  /** Everyone in the department, with its teams. */
  people: number
  /** Only what the department spends itself, without its teams. */
  ownCosts: number
  subRows?: Department[]
}

const plugins = [rowExpanding(), columnTotals()]

const columns = [
  { accessorKey: 'name', header: 'Department' },
  {
    accessorKey: 'people',
    header: 'People',
    dataType: 'number',
    aggregationFn: 'sum' as const,
  },
  {
    accessorKey: 'ownCosts',
    header: 'Own costs',
    dataType: 'number',
    aggregationFn: 'sum' as const,
    aggregationScope: 'all' as const,
  },
]

export function DepartmentBudget({
  departments,
}: {
  departments: Department[]
}) {
  const table = useCreateTable({
    columns,
    data: departments,
    getRowId: department => department.id,
    getSubRows: department => department.subRows,
    plugins,
    enableFooter: true,
  })

  return <DataGrid table={table} height={320} />
}
