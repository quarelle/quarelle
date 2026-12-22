/**
 * Дескриптор кнопки фильтра в заголовке (ADR 0045, §4): действие с панелью —
 * инлайн-кнопка и пункт кебаба открывают поповер фильтра колонки. Активный фильтр
 * виден по иконке, признаку `active` и доступному имени.
 */

import { Funnel } from 'lucide-react'
import type { HeaderAction } from '../../../../grid/engine/src/actions/headerActions'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import { hasColumnFilterDraft } from './filterDraft'
import { hasCustomCalendar } from '../../../../grid/rendering/src/controls/components'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import {
  columnFilterDefOf,
  DEFAULT_FILTER_DEBOUNCE_MS,
  filterTypeOf,
} from '../../column-filtering-model/src/conditions'

import '../../../../grid/rendering/src/controls/cellControls/buttonVisibility.css'
import { columnFilteringLabels } from './labels'

const loadFilterPanelModule = () => import('./FilterPanel')

const FilterPanel = preloadable(() =>
  loadFilterPanelModule().then(m => m.FilterPanel),
)

const FilterIcon = ({ active }: { active: boolean }) => {
  const { filter = Funnel, filterActive = Funnel } = useIconOverrides()
  const Icon = active ? filterActive : filter
  return <Icon width={16} height={16} />
}

interface FilteringOptions {
  enableColumnFilters?: boolean
  columnFilteringDebounceMs?: number
}

const filterDefOf = (column: unknown) => columnFilterDefOf(column as never)

export const filterHeaderAction: HeaderAction = {
  id: 'columnFiltering',
  slot: 'rightHeaderSlot',
  order: 2,
  visible: ({ column, table }) =>
    (table.options as FilteringOptions).enableColumnFilters !== false &&
    !!filterTypeOf(filterDefOf(column)),
  icon: ({ column }) => <FilterIcon active={column.getIsFiltered()} />,
  label: labels => columnFilteringLabels(labels).filter,
  ariaLabel: ({ column }, labels) =>
    column.getIsFiltered()
      ? columnFilteringLabels(labels).filterActive
      : columnFilteringLabels(labels).filter,
  active: ({ column }) => column.getIsFiltered(),
  // Неприменённое условие колонки (ADR 0178, §3).
  draft: ({ column, table }) => hasColumnFilterDraft(table, column.id),
  className: () => 'column-filter__button',
  // Действие с панелью: выбор открывает поповер, а не вызывает обработчик.
  onSelect: () => {},
  panelInMenu: true,
  // Поповер открывается сразу с содержимым: панель и модуль её типа грузятся заранее.
  preload: context =>
    Promise.all([
      FilterPanel.reload(),
      loadFilterPanelModule().then(m =>
        m.preloadFilterTypePanel(
          filterTypeOf(filterDefOf(context.column)),
          hasCustomCalendar(context)
            ? undefined
            : { table: context.table, column: context.column as never },
        ),
      ),
    ]),
  panel: ({ column, table }, controls) => (
    <FilterPanel.Component
      fallback={null}
      table={table}
      column={column as never}
      debounceMs={
        (table.options as FilteringOptions).columnFilteringDebounceMs ??
        DEFAULT_FILTER_DEBOUNCE_MS
      }
      controls={controls}
    />
  ),
}
