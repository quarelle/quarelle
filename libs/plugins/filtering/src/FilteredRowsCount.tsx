import { openStatusSource } from '../../action-feedback/src/openStatusSource'
/**
 * «Показано N из M» в нижней панели (ADR 0045, §7, FL16): слот общий для
 * `columnFiltering` и `quickSearch` (дедупликация по `id`). Есть, пока активен фильтр
 * колонки или поиск; N — строки верхнего уровня после фильтрации, M — до неё. С сервером
 * числа — из итогов таблицы `rowCount` и `totalRowCount` (FL30, ADR 0169), а N серверной
 * модели строк — из её ответов (ADR 0138, SD52); без них элемента нет.
 */
import type { StatusBarComponentProps } from '../../../grid/engine/src/assembly/createSlots'
import { pluginStateKey } from '../../../grid/engine/src/extensions/definePlugin'
import {
  dataModeOf,
  hasCompleteFeed,
  knownCount,
  partialRowsReason,
  rowCountOf,
  totalRowCountOf,
} from '../../../grid/engine/src/rows/dataMode'
import { isFilteringActive } from './filtering'
import { useLocalization } from '../../../grid/engine/src/localization'
import { useTableState } from '../../../grid/engine/src/state/reactivity'
import { dataRowSourceOf } from '../../../grid/engine/src/rows/rowSource'
import { StatusBarCount } from '../../status-indicators/src/controls/StatusBarCount'
import { filteringLabels } from './labels'
import {
  hasRowsView,
  rowsOf,
} from '../../../grid/engine/src/rows/rowEngine/rows'

export const FILTERED_ROWS_COUNT_SLOT_ID = 'filteredRowsCount'

interface CountTable {
  store: { get: () => { columnFilters?: unknown[]; globalFilter?: unknown } }
}

/** Клиент сужает строки сам: операция на клиенте и её срез не пуст. */
const narrowsOnClient = (table: CountTable) => {
  const { columnFilters, globalFilter } = table.store.get()
  return (
    (!!columnFilters?.length && dataModeOf(table, 'filtering') === 'client') ||
    (!!globalFilter && dataModeOf(table, 'search') === 'client')
  )
}

/**
 * Строк выборки с сервера: у серверной модели строк — по её ответам (строк данных при
 * группировке, иначе — строк верхнего уровня), иначе — итог `rowCount`; неизвестен — `undefined`.
 */
const serverRowCount = (table: CountTable) => {
  const source = dataRowSourceOf(table)
  if (!source.total) return knownCount(rowCountOf(table))
  const leaves = source.leafCount?.()
  if (leaves !== undefined) return leaves
  if (source.rootCount && source.rootCountKnown?.() !== false) {
    return source.rootCount()
  }
  return knownCount(source.total())
}

/**
 * Всё на клиенте — N и M по строкам `data`. С сервером M — итог `totalRowCount`, а N —
 * `rowCount`, если клиент ответ не сужает, иначе строки после клиентской операции
 * (ADR 0169, §4).
 */
const countsOf = (table: CountTable, includeChildren = false) => {
  const onServer =
    dataModeOf(table, 'filtering') === 'server' ||
    dataModeOf(table, 'search') === 'server'
  const clientRows = () =>
    hasRowsView(table, 'filtered')
      ? {
          filtered: rowsOf(table, 'filtered')[
            includeChildren ? 'flatRows' : 'rows'
          ].length,
          total: rowsOf(table, 'core')[includeChildren ? 'flatRows' : 'rows']
            .length,
        }
      : undefined
  if (!onServer) return clientRows()
  const total = knownCount(totalRowCountOf(table))
  const filtered = narrowsOnClient(table)
    ? clientRows()?.filtered
    : serverRowCount(table)
  return filtered === undefined || total === undefined
    ? undefined
    : { filtered, total }
}

export const matchedIndicator: import('../../../grid/engine/src/panels/statusIndicators').StatusIndicator =
  {
    id: 'matched',
    slices: [
      'columnFilters',
      'globalFilter',
      'grouping',
      pluginStateKey('serverRowModel'),
    ],
    read(table, labels) {
      const own = filteringLabels(labels)
      const { columnFilters, globalFilter } = table.store.get()
      const hasFilters = isFilteringActive({ columnFilters })
      const hasSearch = isFilteringActive({ globalFilter })
      if (!hasFilters && !hasSearch) return undefined
      const partial = partialRowsReason(table)
      if (
        partial &&
        narrowsOnClient(table) &&
        !(partial === 'feed' && hasCompleteFeed(table))
      )
        return undefined
      const source = dataRowSourceOf(table)
      if (
        source.leafCount &&
        table.store.get().grouping?.length &&
        source.leafCount() === undefined
      )
        return undefined
      const counts = countsOf(table as unknown as CountTable, true)
      return counts && counts.total > counts.filtered
        ? {
            settingsSection: hasFilters ? 'filter' : 'search',
            openSource:
              !hasFilters && table.navigation.canOpen({ widget: 'quickSearch' })
                ? origin => {
                    openStatusSource(
                      table.navigation,
                      { widget: 'quickSearch' },
                      origin,
                    )
                  }
                : undefined,
            icon: 'search',
            label: own.summaryFiltered,
            detail:
              hasFilters && hasSearch
                ? own.summaryBoth
                : hasFilters
                  ? own.summaryFilters
                  : own.summarySearch,
            value: counts.total - counts.filtered,
          }
        : undefined
    },
  }

export const FilteredRowsCount = ({ table }: StatusBarComponentProps) => {
  const labels = useLocalization()
  const filtering = useTableState(table, isFilteringActive)
  // Итог серверной модели строк меняется с приходом блоков (ADR 0138, SD52).
  useTableState(
    table,
    state =>
      (state as unknown as Record<string, unknown>)[
        pluginStateKey('serverRowModel')
      ],
  )
  const counts = filtering
    ? countsOf(table as unknown as CountTable)
    : undefined
  if (!counts) return null

  return (
    <StatusBarCount
      data-testid="filtered-rows-count"
      full={filteringLabels(labels).filteredRows(counts.filtered, counts.total)}
      short={filteringLabels(labels).filteredRowsShort(
        counts.filtered,
        counts.total,
      )}
    />
  )
}

export const filteredRowsCountSlot = {
  id: FILTERED_ROWS_COUNT_SLOT_ID,
  slot: 'statusBarSlot' as const,
  align: 'start' as const,
  order: 0,
  component: FilteredRowsCount,
}
