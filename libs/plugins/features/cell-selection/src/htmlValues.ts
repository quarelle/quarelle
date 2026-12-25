import { formatterOf } from '../../../../grid/engine/src/values/dataTypeFormat'
import {
  canCopyDate,
  dateFormat,
  dateReader,
  isDateKind,
  type DateFormat,
  type HtmlDate,
} from './htmlDates'
import { DEFAULT_LOCALE } from '../../../../grid/engine/src/localization'

import {
  currencyCode,
  measureOf,
  percentScale,
  type NumericColumn,
  type NumericUnit,
} from '../../../value-format/src/numericUnit'
import { cellRangesToTsv } from './clipboard'

type NumberFormat = Intl.ResolvedNumberFormatOptions | null
type Format = NumberFormat | DateFormat
export type HtmlValues = {
  formats: Map<NumericColumn, Format>
  cells: Map<number, Map<number, NumericColumn>>
}

const decimal = /^[+-]?[0-9]+(?:[.][0-9]+)?$/
const maxDigits = 1024
const maxFormats = 256

// Only built-in numeric and temporal displays can disclose extra precision. Never serialize
// lookup keys, records, custom formatter output or arbitrary column options.
export function rememberValue(
  metadata: HtmlValues,
  column: NumericColumn | undefined,
  value: unknown,
  row: number,
  col: number,
  locale = DEFAULT_LOCALE,
  timeZone?: string,
  dateLocale = locale,
) {
  if (!column || column.columnDef?.lookup) return
  const type = column.getDataType?.()
  if (!type || type.definition.formatValue) return
  if (isDateKind(type.base)) {
    if (type.definition.parseDate || !canCopyDate(type.base, value)) return
  } else if (type.base === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return
  } else if (
    type.base !== 'numberString' ||
    typeof value !== 'string' ||
    value.length > maxDigits ||
    value !== value.trim() ||
    !decimal.test(value)
  )
    return
  if (!metadata.formats.has(column)) {
    if (metadata.formats.size >= maxFormats) return
    const format = type.definition.format
    metadata.formats.set(
      column,
      isDateKind(type.base)
        ? dateFormat(type.base, type, dateLocale, timeZone)
        : format
          ? formatterOf('number', format, locale, undefined).resolvedOptions()
          : null,
    )
  }
  let line = metadata.cells.get(row)
  if (!line) metadata.cells.set(row, (line = new Map()))
  line.set(col, column)
}

export function valueAttributes(metadata: HtmlValues, values: unknown[][]) {
  const keys = new Map(
    [...metadata.formats.keys()].map((column, i) => [column, i]),
  )
  return {
    temporal: [...metadata.formats.values()].some(
      format => format && 'kind' in format,
    ),
    formats: JSON.stringify([...metadata.formats.values()]),
    cell(row: number, col: number) {
      const column = metadata.cells.get(row)?.get(col)
      if (!column) return ''
      const value = values[row]![col]
      const format = metadata.formats.get(column)
      const type =
        format && 'kind' in format
          ? format.kind
          : typeof value === 'string'
            ? 'numberString'
            : 'number'
      const raw =
        value instanceof Date
          ? value.toISOString()
          : Object.is(value, -0)
            ? '-0'
            : String(value)
      return ` data-qrl-type="${type}" data-qrl-value="${raw}" data-qrl-format="${keys.get(column)}"`
    },
  }
}

interface HtmlNumber {
  kind: 'numeric'
  value: string | number
  unit?: NumericUnit
}

function reader(format: Format) {
  if (format && typeof format === 'object' && 'kind' in format)
    return dateReader(format)
  if (
    format !== null &&
    (typeof format !== 'object' || typeof format.locale !== 'string')
  )
    throw new Error('Invalid number format')
  const intl = format && new Intl.NumberFormat(format.locale, format)
  const options = intl?.resolvedOptions()
  const currency = currencyCode(options)
  const unit = currency
    ? { currency }
    : (percentScale(options) ?? measureOf(options))
  return (td: Element, text: string): HtmlNumber | undefined => {
    const raw = td.getAttribute('data-qrl-value')
    if (!raw || raw.length > maxDigits) return
    let value: string | number
    switch (td.getAttribute('data-qrl-type')) {
      case 'number':
        value = Number(raw)
        if (!Number.isFinite(value) || (String(value) !== raw && raw !== '-0'))
          return
        break
      case 'numberString':
        if (raw !== raw.trim() || !decimal.test(raw)) return
        value = raw
        break
      default:
        return
    }
    // Intl accepts decimal strings without converting them to binary floats.
    if ((intl ? intl.format(value as number) : String(value)) !== text) return
    return { kind: 'numeric', value, unit }
  }
}

export type HtmlRow = {
  texts: string[]
  metadata: (HtmlNumber | HtmlDate | undefined)[]
}

// Parse in an inert template. Never insert clipboard markup in the live document.
// Compare the whole displayed selection, including TSV quoting and disjoint regions.
export function readHtmlValues(
  html: string,
  text: string,
): HtmlRow[] | undefined {
  if (
    (!html.includes('data-qrl-formats') &&
      !html.includes('data-qrl-numbers')) ||
    html.length > 8 * 1024 * 1024 ||
    typeof document === 'undefined'
  )
    return
  try {
    const template = document.createElement('template')
    template.innerHTML = html
    const rows: HtmlRow[] = []
    const regions: string[][][] = []
    let count = 0
    for (const table of template.content.querySelectorAll('table')) {
      if (table.parentElement?.closest('table')) return
      const encoded =
        table.getAttribute('data-qrl-formats') ??
        table.getAttribute('data-qrl-numbers')
      if (!encoded || encoded.length > 256 * 1024) return
      const formats = JSON.parse(encoded)
      if (!Array.isArray(formats) || (count += formats.length) > maxFormats)
        return
      const readers = formats.map(reader)
      const region: string[][] = []
      for (const tr of table.querySelectorAll('tr')) {
        const row: HtmlRow = { texts: [], metadata: [] }
        for (const td of tr.children) {
          if (
            td.tagName !== 'TD' ||
            td.childElementCount ||
            td.hasAttribute('colspan') ||
            td.hasAttribute('rowspan')
          )
            return
          const shown = td.textContent ?? ''
          row.texts.push(shown)
          const index = td.getAttribute('data-qrl-format')
          row.metadata.push(
            index !== null && /^(0|[1-9][0-9]{0,2})$/.test(index)
              ? readers[Number(index)]?.(td, shown)
              : undefined,
          )
        }
        region.push(row.texts)
        rows.push(row)
      }
      regions.push(region)
    }
    if (!rows.some(row => row.metadata.some(Boolean))) return
    if (cellRangesToTsv(regions) !== text.replace(/\r\n?/g, '\n')) return
    return rows
  } catch {
    // Invalid metadata, unsupported Intl options or a Trusted Types policy.
    return
  }
}
