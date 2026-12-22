import { defineLabels } from '../../../../grid/engine/src/localization'

export interface StatusSummaryLabels {
  page: string
  pages: string
  table: string
  columns: string
  pinnedColumns: string
  left: string
  right: string
  title: string
}

export const statusSummaryLabels = defineLabels<StatusSummaryLabels>()(
  'statusSummary',
  {
    page: 'Records on page',
    pages: 'Records across pages',
    table: 'Records in table',
    columns: 'Columns in table',
    pinnedColumns: 'Pinned columns',
    left: 'Left',
    right: 'Right',
    title: 'Table status',
  },
  {},
)

declare module '../../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    statusSummary: typeof statusSummaryLabels
  }
}
