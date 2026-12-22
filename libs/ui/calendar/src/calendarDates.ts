import { addToRange, TZDate } from '@daypicker/react'
import { dateOfParts, dateParts } from './dateSegments'

const pad = (n: number) => String(n).padStart(2, '0')

/** Read the day of the calendar, without converting the instant to UTC. */
export function dayOfDate(date: Date | undefined) {
  return date
    ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    : null
}

/** External ISO strings are complete. Date segments may still be partial. */
export function validDay(day: string | null) {
  return day &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    dateOfParts(dateParts(day)) === day
    ? day
    : null
}

function localDate(day: string, timeZone?: string) {
  const [year, month, date] = day.split('-').map(Number)
  return timeZone
    ? new TZDate(year!, month! - 1, date!, 0, 0, timeZone)
    : new Date(year!, month! - 1, date!)
}

/** Calendar getters must keep reading the chosen day in its own zone. */
export function dateOfDay(
  day: string | null,
  timeZone?: string,
): Date | undefined {
  return day ? localDate(day, timeZone) : undefined
}

/** Extend a range of civil days, independent of the browser and grid time zones. */
export function extendDayRange(
  from: string | null,
  to: string | null,
  day: string,
) {
  // DayPicker expects a single known endpoint in the start slot.
  const range = addToRange(localDate(day, 'UTC'), {
    from: dateOfDay(from ?? to, 'UTC'),
    to: from ? dateOfDay(to, 'UTC') : undefined,
  })
  return { from: dayOfDate(range?.from), to: dayOfDate(range?.to) }
}

// The callback accepts civil dates. Build one prefix per month and stop
// on the first match, without adding zoned 24-hour durations across DST.
export function firstDisabledDay(
  from: string,
  to: string,
  disabled: (day: string) => boolean,
) {
  const cursor = new Date(from.slice(0, 7) + '-01T00:00:00Z')
  const end = Date.parse(to + 'T00:00:00Z')
  let first = Number(from.slice(8))
  while (cursor.getTime() <= end) {
    const prefix = cursor.toISOString().slice(0, 8)
    // Day zero of the next month is the last day of the current one.
    cursor.setUTCMonth(cursor.getUTCMonth() + 1, 0)
    const last = to.startsWith(prefix)
      ? Number(to.slice(8))
      : cursor.getUTCDate()
    for (let day = first; day <= last; day++) {
      const key = prefix + pad(day)
      if (disabled(key)) return key
    }
    cursor.setUTCDate(last + 1)
    first = 1
  }
}
