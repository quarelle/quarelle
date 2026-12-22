/** Подписи `rowActions` (ADR 0182, §8): ключи словаря таблицы `rowActions.<ключ>`. */
import { defineLabels } from '../../../../grid/engine/src/localization'

export interface RowActionsLabels {
  /** Hidden header labels of service columns (`label` of a `ServiceColumn` entry) */
  rowActionsColumn: string
}

export const rowActionsLabels = defineLabels<RowActionsLabels>()(
  'rowActions',
  {
    rowActionsColumn: 'Actions',
  },
  {},
)

declare module '../../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    rowActions: typeof rowActionsLabels
  }
}
