import { measureForms } from '../../../runtime/numbers/src/measure'
import type { NumericLocale } from './numericLimits'

export function currencySettings(
  style?: 'currency',
  currency?: string,
  currencyDisplay: 'symbol' | 'code' = 'symbol',
) {
  if (style === undefined && currency === undefined) return
  if (
    style !== 'currency' ||
    typeof currency !== 'string' ||
    !/^[a-z]{3}$/i.test(currency) ||
    !['symbol', 'code'].includes(currencyDisplay)
  )
    return null
  const code = currency.toUpperCase()
  const digits =
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    }).resolvedOptions().maximumFractionDigits ?? 2
  return { code, currencyDisplay, digits }
}

// Intl sees only a sample. The actual amount never passes through a float.
export function currencyLayout(
  locale: NumericLocale,
  code: string,
  display: 'symbol' | 'code',
) {
  const parts = (currencyDisplay: 'symbol' | 'code') =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      currencyDisplay,
    }).formatToParts(1)
  const sample = parts(display)
  const symbol = (display === 'symbol' ? sample : parts('symbol')).find(
    p => p.type === 'currency',
  )!.value
  const affix = sample
    .filter(p => p.type === 'literal' || p.type === 'currency')
    .map(p => p.value)
    .join('')
  const prefix = sample[0]?.type === 'currency' ? affix : ''
  const suffix = prefix ? '' : affix
  return numericAffix(prefix, suffix, [code, symbol], 'currency')
}

export function percentLayout(locale: NumericLocale) {
  return numericAffix(
    '',
    locale === 'ru-RU' ? '\u00a0%' : '%',
    ['%'],
    'percent',
  )
}

export function unitLayout(
  locale: NumericLocale,
  unit?: string,
  label?: string,
) {
  if (unit === undefined && label === undefined) return
  if (label !== undefined) {
    if (
      unit !== undefined ||
      typeof label !== 'string' ||
      !label.trim() ||
      /[\r\n\t]/.test(label) ||
      /^[\d.,+\s-]+$/.test(label)
    )
      return null
    const text = label.trim()
    return numericAffix('', '\u00a0' + text, [text], 'unit')
  }
  if (typeof unit !== 'string') return null
  const measure = measureForms(locale, unit)
  if (!measure) return null
  const { forms, tokens, suffix } = measure
  if (forms.length === 1) return numericAffix('', forms[0]!, tokens, 'unit')
  function forText(text: string) {
    const raw =
      locale === 'ru-RU'
        ? text.replace(/[ \u00a0\u202f]/g, '').replace(',', '.')
        : text.replaceAll(',', '')
    const [whole, fraction] = raw.replace(/^[+-]/, '').split('.')
    if (!whole || !/^\d+$/.test(whole)) return forms[0]!
    // Both locales use a single plural category for non-integers.
    return fraction && /[1-9]/.test(fraction)
      ? suffix(1.5)
      : suffix(BigInt(whole))
  }
  return numericAffix('', forText, tokens, 'unit')
}

function numericAffix(
  prefix: string,
  suffix: string | ((text: string) => string),
  tokens: string[],
  kind: 'currency' | 'percent' | 'unit',
) {
  const signLength = (text: string) => (/^[+-]/.test(text) ? 1 : 0)
  function wrap(text: string) {
    const sign = signLength(text)
    return text.length <= sign
      ? text
      : text.slice(0, sign) +
          prefix +
          text.slice(sign) +
          (typeof suffix === 'string' ? suffix : suffix(text))
  }
  function strip(text: string) {
    const sign = signLength(text)
    if (prefix && text.startsWith(prefix, sign))
      return text.slice(0, sign) + text.slice(sign + prefix.length)
    if (typeof suffix === 'function') {
      const token = tokens.find(t => text.endsWith(t))
      return token ? text.slice(0, -token.length).trimEnd() : text
    }
    return suffix && text.endsWith(suffix)
      ? text.slice(0, -suffix.length)
      : text
  }
  function pasted(text: string) {
    const trimmed = text.trim()
    const sign = signLength(trimmed)
    const body = trimmed.slice(sign)
    for (const token of tokens) {
      if (kind === 'currency' && body.startsWith(token))
        return trimmed.slice(0, sign) + body.slice(token.length).trimStart()
      if (body.endsWith(token)) return trimmed.slice(0, -token.length).trimEnd()
    }
    return trimmed
  }
  function offset(text: string, index: number) {
    const sign = signLength(text)
    if (prefix && text.startsWith(prefix, sign))
      return index <= sign ? index : Math.max(sign, index - prefix.length)
    return Math.min(index, strip(text).length)
  }
  return {
    kind,
    wrap,
    strip,
    pasted,
    offset,
    signLength,
    prefix,
  }
}
export type NumericLayout = ReturnType<typeof numericAffix>
