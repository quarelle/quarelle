import { defineLabels } from '../../../grid/engine/src/localization'

export interface ObjectTargetLabels {
  cell: (column: string, row: number) => string
  row: (row: number) => string
  table: string
}

export const objectTargetLabels = defineLabels<ObjectTargetLabels>()(
  'objectTarget',
  {
    cell: '{column} · row {row}',
    row: 'Row {row}',
    table: 'Table',
  },
  {
    cell: ['column', 'row'],
    row: ['row'],
  },
)

declare module '../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    objectTarget: typeof objectTargetLabels
  }
}
