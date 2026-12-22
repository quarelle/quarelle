import {
  DataGrid,
  type GridTableInstance,
  type GridThemeTokens,
} from '@quarelle/core'
import type { UiThemeTokens } from '@quarelle/ui'

const controls = {
  '--qrl-comp-disabled-opacity': 0.5,
  '--qrl-comp-tooltip-radius': '6px',
} satisfies UiThemeTokens

const compact = {
  ...controls,
  '--qrl-comp-row-height': '40px',
} satisfies GridThemeTokens

export function CompactGrid({ table }: { table: GridTableInstance }) {
  return (
    <DataGrid
      table={table}
      className="orders-layout"
      themeClassName="orders-theme"
      style={{ ...compact, width: '100%' }}
    />
  )
}
