export type Part = 'day' | 'month' | 'year'
export type Parts = Record<Part, string>

export function dateParts(value: string | null): Parts {
  const [year = '', month = '', day = ''] = (value ?? '').split('-')
  return { day, month, year }
}

export function dateOrder(locale?: string) {
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    numberingSystem: 'latn',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .formatToParts(new Date(2026, 8, 24))
    .filter(
      p =>
        p.type === 'literal' ||
        p.type === 'day' ||
        p.type === 'month' ||
        p.type === 'year',
    )
}

export const daysInMonth = ({ year, month }: Parts) =>
  new Date(Date.UTC(Number(year) || 2000, Number(month) || 1, 0)).getUTCDate()

/** Undefined means an unfinished or impossible date. Only a full clear is null. */
export function dateOfParts(parts: Parts) {
  const { year, month, day } = parts
  if (!day && !month && !year) return null
  if (
    +year < 1900 ||
    +year > 2100 ||
    +month < 1 ||
    +month > 12 ||
    +day < 1 ||
    +day > daysInMonth(parts)
  )
    return undefined
  return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-')
}

export const limits = (key: Part, parts: Parts) =>
  key === 'year'
    ? ([1900, 2100] as const)
    : ([1, key === 'month' ? 12 : daysInMonth(parts)] as const)

export function stepPart(
  key: Part,
  parts: Parts,
  action: 'Home' | 'End' | 'ArrowUp' | 'ArrowDown',
) {
  const [min, max] = limits(key, parts)
  if (action === 'Home') return min
  if (action === 'End') return max
  const current = Number(parts[key])
  if (!current && key === 'year') return new Date().getFullYear()
  const up = action === 'ArrowUp'
  if (current < min || current > max) return up ? min : max
  if (up) return current === max ? min : current + 1
  return current === min ? max : current - 1
}
