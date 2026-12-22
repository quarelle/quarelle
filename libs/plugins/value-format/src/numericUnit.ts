import type { ResolvedDataType } from '../../../grid/engine/src/values/dataTypes'
import { measureForms } from '../../../runtime/numbers/src/measure'
import {
  parseLocaleDecimal,
  separatorsOf,
} from '../../../runtime/numbers/src/parseNumber'
import { plain, shiftPercent } from '../../../runtime/numbers/src/percent'

export type PercentScale = 'ratio' | 'points'

export interface NumericColumn {
  columnDef?: { lookup?: unknown; parseValue?: unknown }
  getDataType?: () => ResolvedDataType | undefined
}

export function percentScale(
  format?: Intl.NumberFormatOptions,
): PercentScale | undefined {
  if (format?.style === 'percent') return 'ratio'
  if (format?.style === 'unit' && format.unit === 'percent') return 'points'
}

type Measure = { measure: string; narrow: boolean }
export type NumericUnit = PercentScale | { currency: string } | Measure

export function measureOf(
  format?: Intl.NumberFormatOptions,
): Measure | undefined {
  if (format?.style === 'unit' && format.unit && format.unit !== 'percent')
    return { measure: format.unit, narrow: format.unitDisplay === 'narrow' }
}

function remember<T>(cache: Map<string, T>, key: string, value: T) {
  if (cache.size >= 64) cache.delete(cache.keys().next().value!)
  cache.set(key, value)
}

const labels = new Map<
  string,
  {
    label: string
    tokens: string[]
    short: NonNullable<ReturnType<typeof measureForms>>
  }
>()
function measureLabels(unit: Measure, locale = 'en-US') {
  const key = [locale, unit.measure, unit.narrow].join(':')
  let found = labels.get(key)
  if (!found) {
    const short = measureForms(locale, unit.measure)
    if (!short) return
    const tokens = new Set([
      ...short.tokens,
      ...(measureForms(locale, unit.measure, 'long')?.tokens ?? []),
    ])
    // Русский допускает обе счётные формы. Intl может выдавать только «5 килограмм».
    if (/^ru(?:-|$)/i.test(locale) && unit.measure.endsWith('gram')) {
      for (const token of tokens)
        if (token.endsWith('грамм')) tokens.add(token + 'ов')
    }
    if (unit.narrow)
      for (const token of measureForms(locale, unit.measure, 'narrow')
        ?.tokens ?? [])
        tokens.add(token)
    found = {
      label: short.forms[0]!.trim(),
      short,
      tokens: [...tokens].sort((a, b) => b.length - a.length),
    }
    remember(labels, key, found)
  }
  return found
}

function measureToken(text: string, unit: Measure, locale?: string) {
  return measureLabels(unit, locale)?.tokens.find(token => text.endsWith(token))
}

function measureValue(text: string, unit: Measure, locale?: string) {
  const token = measureToken(text, unit, locale)
  return token ? text.slice(0, -token.length).trimEnd() : text
}

export function currencyCode(format?: Intl.NumberFormatOptions) {
  if (
    format?.style === 'currency' &&
    format.currency &&
    /^[a-z]{3}$/i.test(format.currency)
  )
    return format.currency.toUpperCase()
}

export function numericUnit(
  column?: NumericColumn,
  editing = false,
): NumericUnit | undefined {
  if (!column || column.columnDef?.lookup) return
  const type = column.getDataType?.()
  if (type?.base !== 'number' && type?.base !== 'numberString') return
  if (editing && (type.definition?.parseValue || column.columnDef?.parseValue))
    return
  const format = type.definition?.format
  const currency = currencyCode(format)
  return currency ? { currency } : (percentScale(format) ?? measureOf(format))
}

const symbols = new Map<string, string>()
function symbolOf(currency: string, locale = 'en-US') {
  const key = locale + ':' + currency
  let symbol = symbols.get(key)
  if (!symbol) {
    symbol =
      new Intl.NumberFormat(locale, { style: 'currency', currency })
        .formatToParts(1)
        .find(p => p.type === 'currency')?.value ?? currency
    remember(symbols, key, symbol)
  }
  return symbol
}

function amountOf(input: string, currency: string, locale?: string) {
  let text = input.trim()
  const accounting = text.startsWith('(') && text.endsWith(')')
  if (accounting) text = text.slice(1, -1).trim()
  const sign = /^[+-]/.test(text) ? text[0]! : ''
  const body = text.slice(sign.length).trimStart()
  for (const token of [currency, symbolOf(currency, locale)]) {
    if (body.startsWith(token)) {
      text = sign + body.slice(token.length).trimStart()
      break
    }
    if (body.endsWith(token)) {
      text = sign + body.slice(0, -token.length).trimEnd()
      break
    }
  }
  return accounting ? '-' + text : text
}

export function unitLabel(unit: NumericUnit, locale?: string) {
  if (typeof unit === 'string') return '%'
  return 'currency' in unit
    ? unit.currency
    : (measureLabels(unit, locale)?.label ?? unit.measure)
}

export function unitSuffix(
  unit: NumericUnit | undefined,
  text: string,
  locale?: string,
) {
  if (!unit) return
  if (typeof unit === 'string')
    return text.trimEnd().endsWith('%') ? undefined : '%'
  if ('measure' in unit) {
    if (measureToken(text.trimEnd(), unit, locale)) return
    const names = measureLabels(unit, locale)
    if (!names || names.short.forms.length === 1) return unitLabel(unit, locale)
    const value = parseLocaleDecimal(text, locale)
    if (!value) return names.label
    const [whole, fraction] = value.split('.')
    return names.short
      .suffix(fraction && /[1-9]/.test(fraction) ? 1.5 : BigInt(whole!))
      .trim()
  }
  if (
    !text.includes(unit.currency) &&
    !text.includes(symbolOf(unit.currency, locale))
  )
    return unit.currency
}

export function unitText(value: unknown, unit: NumericUnit, locale = 'en-US') {
  if (typeof value !== 'number' && typeof value !== 'string') return ''
  const text = plain(value)
  return (unit === 'ratio' ? shiftPercent(text, 'display') : text).replace(
    '.',
    separatorsOf(locale).decimal,
  )
}

export function parseUnit(
  input: string,
  locale: string | undefined,
  decimal: boolean,
  unit: NumericUnit,
) {
  const text = input.trim()
  if (!text) return null
  const entered = parseLocaleDecimal(
    typeof unit === 'string'
      ? text.replace(/%$/, '').trim()
      : 'measure' in unit
        ? measureValue(text, unit, locale)
        : amountOf(text, unit.currency, locale),
    locale,
  )
  if (!entered) return Number.NaN
  const stored = unit === 'ratio' ? shiftPercent(entered, 'store') : entered
  if (decimal) return stored
  const number = Number(stored)
  return Number.isFinite(number) && !(number === 0 && /[1-9]/.test(stored))
    ? number
    : Number.NaN
}

export function unitSummary(table: unknown, column: unknown) {
  const unit = numericUnit(column as NumericColumn)
  const locale = (table as { options: { locale?: string } }).options.locale
  if (!unit) return
  return (value: unknown) => {
    const text = unitText(value, unit, locale)
    return (
      text +
      (typeof unit === 'string' ? '%' : ' ' + unitSuffix(unit, text, locale))
    )
  }
}
