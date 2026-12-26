/**
 * Промис из колбэка нового значения среза ядро не ждёт. Когда операцию выполняет сервер, это
 * почти всегда ошибка: отказ не виден человеку, а новый срез остаётся. На клиенте промис
 * допустим — например, приложение сохраняет настройки.
 */
import { isThenable } from '../../../../runtime/async/src/thenable'
import { logWarn } from '../../../../runtime/diagnostics/src/logger'
import { type DataOperation, dataModeOf } from '../rows/dataMode'

type Listener = (next: unknown) => void

/** Срезы, у колбэка которых есть ждущая пара. */
const WAITING: Record<
  string,
  { operation: DataOperation; callback: string; waiting: string }
> = {
  sorting: {
    operation: 'sorting',
    callback: 'onSortingChange',
    waiting: 'onToggleColumnSort of columnSorting',
  },
  columnFilters: {
    operation: 'filtering',
    callback: 'onColumnFiltersChange',
    waiting: 'onFilterChange of columnFiltering',
  },
  globalFilter: {
    operation: 'search',
    callback: 'onGlobalFilterChange',
    waiting: 'onSearchChange of quickSearch',
  },
  pagination: {
    operation: 'pagination',
    callback: 'onPaginationChange',
    waiting: 'onPageChange of pagination',
  },
}

export const warnIgnoredPromises = (
  listeners: Record<string, Listener>,
  tableOf: () => unknown,
): Record<string, Listener> =>
  Object.fromEntries(
    Object.entries(listeners).map(([key, listener]) => {
      const pair = WAITING[key]
      if (!pair) return [key, listener]
      return [
        key,
        (next: unknown) => {
          const result: unknown = listener(next)
          const table = tableOf()
          if (
            !table ||
            !isThenable(result) ||
            dataModeOf(table, pair.operation) !== 'server'
          )
            return
          logWarn(
            table as never,
            `${pair.callback} returned a promise, but the table doesn't wait for it: a refusal stays hidden. Load the data in ${pair.waiting}`,
            `ignored-promise:${pair.callback}`,
          )
        },
      ]
    }),
  )
