import { DataGrid, type GridTableInstance } from '@quarelle/core'
import { DirectoryToolbar } from './directory-toolbar'
import {
  FilteredRowsCount,
  Pagination,
  SelectedRowsCount,
} from '@quarelle/plugins'

function DirectoryStatus() {
  return (
    <div className="status">
      <SelectedRowsCount />
      <FilteredRowsCount />
      <Pagination />
    </div>
  )
}

export function DirectoryGrid({ table }: { table: GridTableInstance }) {
  return (
    <DataGrid
      table={table}
      toolbar={DirectoryToolbar}
      statusBar={DirectoryStatus}
    />
  )
}
