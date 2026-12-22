/**
 * getCellExpandingStyles: отступ вложенности на первой колонке данных в порядке отображения —
 * закреплённые слева, центр, закреплённые справа, без скрытых и служебных (ADR 0059, RE80);
 * шаг — токен темы. Там же линии дерева (ADR 0058).
 */
import type { ServiceColumnInfo } from '../../../engine/src/assembly/createColumns'
import { getDisplayColumns } from '../../../engine/src/columns/displayColumns'
import { ROW_NESTING_INDENT_TOKEN } from '../../../engine/src/rows/rowNesting'

type ExpandingColumn = {
  id: string
  getServiceColumn: () => ServiceColumnInfo | undefined
}
type ExpandingTable = {
  getVisibleLeafColumns: () => ExpandingColumn[]
  getStartVisibleLeafColumns?: () => ExpandingColumn[]
  getCenterVisibleLeafColumns?: () => ExpandingColumn[]
  getEndVisibleLeafColumns?: () => ExpandingColumn[]
}

export interface CellExpandingStylesParams {
  column: ExpandingColumn
  rowDepth: number
  table: ExpandingTable
}

/** Колонка отступа вложенности — первая колонка данных на экране. */
export const isIndentColumn = (
  column: ExpandingColumn,
  table: ExpandingTable,
) =>
  getDisplayColumns(table).columns.find(leaf => !leaf.getServiceColumn())
    ?.id === column.id

export const getCellExpandingStyles = ({
  column,
  rowDepth,
  table,
}: CellExpandingStylesParams): { paddingLeft: string | undefined } => {
  // Шаг — из темы (ADR 0059): JS передаёт только глубину.
  if (rowDepth > 0 && isIndentColumn(column, table)) {
    return {
      paddingLeft: `calc(var(${ROW_NESTING_INDENT_TOKEN}) * ${rowDepth})`,
    }
  }

  return { paddingLeft: undefined }
}
