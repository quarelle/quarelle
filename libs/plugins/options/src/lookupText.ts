import {
  lookupOptions,
  optionLabelOf,
  type ColumnOptionsDef,
  type ColumnOption,
} from '../../../grid/engine/src/columns/columnOptions'
import { objectLabelOf } from '../../../grid/engine/src/values/dataTypeFormat'
import type { ResolvedDataType } from '../../../grid/engine/src/values/dataTypes'

interface TextColumn {
  id: string
  columnDef: ColumnOptionsDef
  getDataType?: () => ResolvedDataType | undefined
}

const withCommas = new WeakMap<readonly ColumnOption[], boolean>()
function needsQuotes(options: readonly ColumnOption[]) {
  let result = withCommas.get(options)
  if (result === undefined) {
    result = options.some(option => option.label.includes(','))
    withCommas.set(options, result)
  }
  return result
}

export function lookupListText(
  table: object,
  column: TextColumn,
  items: readonly unknown[],
) {
  const type = column.getDataType?.()
  const options = lookupOptions(column.columnDef)
  const quoteAll = items.length > 1 && options && needsQuotes(options)
  return items
    .map(item => {
      const label =
        type?.base === 'object'
          ? objectLabelOf(type.definition, item)
          : optionLabelOf(table, column, item)
      return quoteAll ||
        /[,"\r\n\t]/.test(label) ||
        !label ||
        label.trim() !== label
        ? '"' + label.replaceAll('"', '""') + '"'
        : label
    })
    .join(', ')
}

export function parseLookupList(
  text: string,
  options: readonly ColumnOption[],
) {
  const source = text.trim()
  if (!source.includes('"')) {
    const parts = source.split(',').map(part => part.trim())
    if (parts.length === 1 || !needsQuotes(options)) return parts
    const lower = source.toLowerCase()
    const whole = options.some(o => o.label.toLowerCase() === lower)
    const allParts = parts.every(part =>
      options.some(
        o =>
          o.label.toLowerCase() === part.toLowerCase() ||
          String(o.value) === part,
      ),
    )
    if (whole) return allParts ? undefined : [source]
    // A bare sequence may also contain an unescaped compound label.
    if (
      options.some(
        o => o.label.includes(',') && lower.includes(o.label.toLowerCase()),
      )
    )
      return undefined
    return parts
  }
  const parts: string[] = []
  const token = /\s*(?:"((?:[^"]|"")*)"|([^",]+?))\s*(,|$)/y
  while (token.lastIndex < source.length) {
    const match = token.exec(source)
    if (!match || (match[3] && token.lastIndex === source.length))
      return undefined
    const label =
      match[1] === undefined ? match[2]!.trim() : match[1].replaceAll('""', '"')
    if (match[1] === undefined && !label) return undefined
    parts.push(label)
  }
  return parts
}
