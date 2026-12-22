// Содержимое ячейки тела: свой `cell` колонки или ячейка ядра по типу; булево в ячейке
// ядра — значок кита (ADR 0172, DT6).
import { flexRender } from '@tanstack/react-table'

import { defaultCell } from '../../../engine/src/assembly/commonFeature'
import {
  alignOf,
  isNumericBase,
} from '../../../engine/src/values/dataTypeFormat'
import type { GridLabels } from '../../../engine/src/localization'
import type { Cell, Column } from '../../../types/src'
import { CheckboxView } from '../../../../ui/checkbox/src/CheckboxView'
import { SearchMatch } from '../../../../ui/field/src/search/SearchMatch'

export const renderCellContent = (
  cell: Cell<any, any, unknown>,
  labels: GridLabels,
  value: unknown = cell.getValue(),
  /** `value` — не значение строки: его же видит рендерер ячейки (ADR 0186, §3). */
  overridden = false,
  search?: string,
) => {
  const { column } = cell
  if (
    column.columnDef.cell === defaultCell &&
    !column.columnDef.lookup &&
    column.getDataType()?.base === 'boolean'
  ) {
    if (typeof value === 'boolean') {
      return (
        <CheckboxView
          checked={value}
          label={value ? labels.booleanTrue : labels.booleanFalse}
        />
      )
    }
  }
  const base = cell.getContext()
  const context = overridden
    ? {
        ...base,
        getValue: () => value as never,
        renderValue: () =>
          (value ?? base.table.options.renderFallbackValue) as never,
      }
    : base
  // Ячейка ядра — функция форматирования без хуков: вызов, а не компонент на ячейку (ADR 0208).
  if (column.columnDef.cell === defaultCell) {
    const text = defaultCell(context as never)
    return search && text && column.getCanGlobalFilter?.() ? (
      <SearchMatch text={text} query={search} />
    ) : (
      text
    )
  }
  return flexRender(column.columnDef.cell, context)
}

/** Атрибуты выравнивания ячейки и заголовка колонки (ADR 0172, DT9). */
export const alignAttrs = (column: Column<any, any, unknown>) => ({
  'data-align': alignOf(column.table as never, column),
  'data-numeric': isNumericBase(column.getDataType()?.base) || undefined,
})
