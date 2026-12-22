import type { RowBuild } from '../rows/rowChanges'
import type { RowSource } from '../rows/rowSource'

export const rowBuildOf = (
  table: { getRowSource: () => RowSource; options: { data: unknown } },
  list?: object,
): RowBuild => {
  const source = table.getRowSource()
  return {
    list: list ?? source.rows?.(),
    data: table.options.data,
    count: source.count(),
    keyByIndex: !!source.keyByIndex,
  }
}
