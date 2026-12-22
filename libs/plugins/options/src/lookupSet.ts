import { objectKeyOf } from '../../../grid/engine/src/values/dataTypeFormat'
import type { ResolvedDataType } from '../../../grid/engine/src/values/dataTypes'

interface LookupColumn {
  id: string
  table: unknown
  getDataType?: () => ResolvedDataType | undefined
}

export const uniqueLookupItems = (
  column: LookupColumn,
  items: readonly unknown[],
) => {
  const records = column.getDataType?.()?.base === 'object'
  const byKey = new Map<unknown, unknown>()
  for (const item of items) {
    const key = records
      ? objectKeyOf(column.table as never, column as never, item)
      : item
    if (!byKey.has(key)) byKey.set(key, item)
  }
  return byKey
}

export const lookupGroupKey = (column: LookupColumn, value: unknown) => {
  const items = Array.isArray(value)
    ? value
    : value == null || value === ''
      ? []
      : [value]
  // Тип ключа и границы элементов сохраняются даже при запятых внутри строки.
  const keys = Array.from(uniqueLookupItems(column, items).keys(), key =>
    JSON.stringify(key),
  )
  return encodeURIComponent(JSON.stringify(keys.sort()))
}
