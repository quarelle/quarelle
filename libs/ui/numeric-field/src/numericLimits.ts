import { plain } from '../../../runtime/numbers/src/percent'
import {
  compareDecimal,
  parseDecimal,
} from '../../../runtime/numbers/src/decimal'

export { plain, shiftPercent } from '../../../runtime/numbers/src/percent'
/** Regional number formats with matching input and output rules. */
export type NumericLocale = 'ru-RU' | 'en-US'
/** @inline */
export interface NumericLimits<T> {
  /** Inclusive lower bound. Use a ratio for percentages. */
  min?: T
  /** Inclusive upper bound. Use a ratio for percentages. */
  max?: T
  /** Positive amount added or subtracted by each step. */
  step: T
  /** Maximum decimal places including trailing zeros. */
  maxFractionDigits?: number
}

const compare = (a: string, b: string) =>
  compareDecimal(parseDecimal(a)!, parseDecimal(b)!)
// Сравниваем десятичную запись до и после преобразования, включая малые дроби.
export function parseSafeNumber(text: string) {
  const value = Number(text)
  if (
    !Number.isFinite(value) ||
    (Number.isInteger(value) && !Number.isSafeInteger(value))
  )
    return undefined
  return compare(text, plain(value)) === 0 ? value : undefined
}

const places = (text: string) => text.split('.')[1]?.length ?? 0

export function numericLimits<T extends number | string>({
  min,
  max,
  step,
  maxFractionDigits: limit,
}: NumericLimits<T>) {
  const low = min === undefined ? undefined : plain(min)
  const high = max === undefined ? undefined : plain(max)
  const by = plain(step)
  const valid = (s: string) =>
    /^[+-]?\d+(?:\.\d+)?$/.test(s) &&
    (limit === undefined || places(s) <= limit) &&
    (typeof step !== 'number' || parseSafeNumber(s) !== undefined)
  const configured =
    (limit === undefined || (Number.isSafeInteger(limit) && limit >= 0)) &&
    valid(by) &&
    compare(by, '0') > 0 &&
    (low === undefined || valid(low)) &&
    (high === undefined || valid(high)) &&
    (low === undefined || high === undefined || compare(low, high) <= 0)
  function check(text: string) {
    if (!configured) return 'config'
    if (limit === 0 && /[.,]/.test(text)) return 'integer'
    if (!text) return
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return 'syntax'
    if (limit !== undefined && places(text) > limit) return 'precision'
    if (low !== undefined && compare(text, low) < 0) return 'min'
    if (high !== undefined && compare(text, high) > 0) return 'max'
  }
  function shift(text: string, direction: 1 | -1) {
    const result = decimalStep(text || '0', by, direction)
    if (low !== undefined && compare(result, low) < 0) return low
    if (high !== undefined && compare(result, high) > 0) return high
    return result
  }
  function atEnd(text: string, direction: 1 | -1) {
    const bound = direction === 1 ? high : low
    return (
      !!text &&
      bound !== undefined &&
      !check(text) &&
      compare(text, bound) === 0
    )
  }
  return { check, shift, atEnd, configured }
}
// Сохраняем масштаб обоих операндов, включая конечные нули.
function decimalStep(value: string, step: string, direction: 1 | -1) {
  const [whole, fraction = ''] = value.split('.')
  const [units, part = ''] = step.split('.')
  const scale = Math.max(fraction.length, part.length)
  const current = BigInt(whole + fraction.padEnd(scale, '0'))
  const increment = BigInt(units + part.padEnd(scale, '0'))
  const result = current + BigInt(direction) * increment
  if (scale === 0) return String(result)
  const sign = result < 0n ? '-' : ''
  const digits = String(result < 0n ? -result : result).padStart(scale + 1, '0')
  return sign + digits.slice(0, -scale) + '.' + digits.slice(-scale)
}
