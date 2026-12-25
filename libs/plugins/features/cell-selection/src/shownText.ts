/**
 * Показанный текст ячеек для буфера (ADR 0219, WR4): формат по типу колонки, подписи
 * вариантов, булево — подписью словаря. Excel того же языка понимает «1 234,5» и «2026-11-12».
 */
import { lookupListText } from '../../../options/src/lookupText'
import type { ResolvedDataType } from '../../../../grid/engine/src/values/dataTypes'
import { announcerLabels } from '../../../../grid/engine/src/accessibility/announcer'
import {
  columnFormatter,
  type FormatColumn,
} from '../../../../grid/engine/src/values/dataTypeFormat'
import { ENGLISH_LABELS } from '../../../../grid/engine/src/localization'

interface ShownColumn extends FormatColumn {
  getDataType?: () => ResolvedDataType | undefined
}

type ShownTable = {
  getColumn: (id: string) => ShownColumn | undefined
  options: Parameters<typeof columnFormatter>[0]['options']
}

/** Текст значения колонки: форматтеры — раз на колонку в пределах одного копирования. */
export const shownTextOf = (table: unknown) => {
  const t = table as ShownTable
  const labels = announcerLabels(table) ?? ENGLISH_LABELS
  const formatters = new Map<
    string,
    ((value: unknown, row: unknown) => string) | null
  >()
  const shown = (columnId: string, value: unknown, row: unknown): string => {
    if (value === null || value === undefined) return ''
    let format = formatters.get(columnId)
    if (format === undefined) {
      const column = t.getColumn(columnId)
      format = column
        ? column.getDataType?.()?.base === 'boolean' && !column.columnDef.lookup
          ? (item: unknown) =>
              item === true
                ? labels.booleanTrue
                : item === false
                  ? labels.booleanFalse
                  : String(item)
          : columnFormatter(t, column)
        : null
      if (
        column?.columnDef.lookup?.multiple &&
        !column.getDataType?.()?.definition.formatValue
      ) {
        const fallback = format
        format = (item, original) =>
          Array.isArray(item)
            ? lookupListText(t, column, item)
            : (fallback?.(item, original) ?? String(item))
      }
      formatters.set(columnId, format)
    }
    return format ? format(value, row) : String(value)
  }
  return Object.assign(shown, {
    locale: t.options.locale,
    dateLocale: t.options.dateLocale,
    timeZone: t.options.timeZone,
  })
}
