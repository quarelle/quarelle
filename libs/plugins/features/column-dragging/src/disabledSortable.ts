import type { Header } from '../../../../grid/types/src'
import { zoneOf } from '../../../../grid/engine/src/columns/columnNodes'

/** Узел шапки не перетаскивается: закреплён, колонка служебная или перенос запрещён. */
export const getDisabledSortable = (
  header: Header<any, any, unknown>,
): boolean =>
  // Зона узла по его листьям: сегмент разрезанной группы в центре перемещаем.
  zoneOf(header as never) !== false ||
  !!header.column.getServiceColumn() ||
  !(header.column.getCanDrag?.() ?? false)
