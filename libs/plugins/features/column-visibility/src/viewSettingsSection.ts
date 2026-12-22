/**
 * Раздел «Колонки» «Настроек вида» (ADR 0215, §1): короткое значение — видно / всего; своя панель —
 * меню колонок в ленивом модуле. Открывается всегда, даже когда ничего не скрыто.
 */
import { Columns3 } from 'lucide-react'
import { type ViewSettingsSection } from '../../../../grid/engine/src/panels/viewSettings'
import { dataColumnsOf } from '../../../../grid/engine/src/stubs'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import { getShowAll, type VisibilityTable } from './columnTree'
import { columnVisibilityLabels } from './labels'

const hiddenCount = (table: unknown) =>
  getShowAll(table as VisibilityTable).length

export const columnsSection: ViewSettingsSection = {
  id: 'columns',
  order: 40,
  plugin: 'columnVisibility',
  icon: { key: 'columns', fallback: Columns3 },
  slices: ['columnVisibility', 'columnFilters', 'sorting', 'grouping'],
  label: labels => columnVisibilityLabels(labels).columns,
  active: table => hiddenCount(table) > 0,
  value: table => {
    const columns = dataColumnsOf(table)
    return `${columns.filter(column => column.getIsVisible()).length} / ${columns.length}`
  },
  description: (table, labels) => {
    const hidden = dataColumnsOf(table).filter(
      column => !column.getIsVisible(),
    ).length
    return hidden === 0
      ? columnVisibilityLabels(labels).columnsAllVisible
      : columnVisibilityLabels(labels).columnsHiddenShort(hidden)
  },
  panel: preloadable(() =>
    import('./ColumnVisibilitySection').then(
      module => module.ColumnVisibilitySection,
    ),
  ),
}
