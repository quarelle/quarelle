import {
  DataGrid,
  type GridTableInstance,
  Toolbar,
  ViewSettingsButton,
} from '@quarelle/core'
import { ExportButton, QuickSearch } from '@quarelle/plugins'

export function DirectoryToolbar() {
  return (
    <Toolbar>
      <Toolbar.Group>
        <ViewSettingsButton />
        <ExportButton />
      </Toolbar.Group>
      <Toolbar.Separator />
      <QuickSearch />
    </Toolbar>
  )
}

export function GridWithToolbar({ table }: { table: GridTableInstance }) {
  return <DataGrid table={table} toolbar={DirectoryToolbar} />
}
