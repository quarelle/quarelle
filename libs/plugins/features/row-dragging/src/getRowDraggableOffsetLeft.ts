import type { ServiceColumnInfo } from '../../../../grid/engine/src/assembly/createColumns'
import type { Table } from '../../../../grid/types/src'
import { getDisplayColumns } from '../../../../grid/engine/src/columns/displayColumns'
import { readRowNestingIndent } from '../../../../grid/engine/src/rows/rowNesting'

export interface RowDraggableRowOffsetLeftParams {
  table: Table<any, any>
}

/**
 * Пиксельный «шаг» одного уровня вложенности при перетаскивании строки — на него
 * `offsetLeft` смещает строку-оверлей по X (`translate3d`, `BodyRow`) за каждый
 * уровень depth. Складывается из:
 *  - реальной суммарной ширины лидирующих служебных колонок (чекбокс, drag-ручка,
 *    раскрытие…) — до первой пользовательской колонки. Ширины берём по факту
 *    (`getSize()`), а не по предполагаемым константам: набор и ширина служебных
 *    колонок различны (drag-колонка 24px ≠ колонка действий 40px);
 *  - шага отступа вложенности — токена темы, общего с отступом первой колонки
 *    (ADR 0059), чтобы индикатор совпадал с раскладкой.
 */
export const getRowDraggableOffsetLeft = ({
  table,
}: RowDraggableRowOffsetLeftParams) => {
  // Порядок отображения: до колонки отступа — то, что стоит слева на экране (RE80).
  const visibleColumns = getDisplayColumns<{
    id: string
    getServiceColumn: () => ServiceColumnInfo | undefined
    getSize: () => number
  }>(table as never).columns

  const firstUserColumnIndex = visibleColumns.findIndex(
    visibleColumn => !visibleColumn.getServiceColumn(),
  )

  // -1 (пользовательских колонок нет) трактуем как «все колонки — служебные».
  const leadingServiceCount =
    firstUserColumnIndex === -1 ? visibleColumns.length : firstUserColumnIndex

  const leadingServiceWidth = visibleColumns
    .slice(0, leadingServiceCount)
    .reduce((sum, column) => sum + column.getSize(), 0)

  return leadingServiceWidth + readRowNestingIndent(table)
}
