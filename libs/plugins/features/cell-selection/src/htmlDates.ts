import {
  dateText,
  formatterOf,
} from '../../../../grid/engine/src/values/dataTypeFormat'
import type { ResolvedDataType } from '../../../../grid/engine/src/values/dataTypes'
import {
  DATE_ONLY,
  WALL_TIME,
  WITH_OFFSET,
} from '../../../../grid/engine/src/values/isoTime'

type DateKind = 'date' | 'dateTime' | 'dateString' | 'dateTimeString'
export interface DateFormat {
  kind: DateKind
  locale: string
  timeZone: string
  options?: Intl.ResolvedDateTimeFormatOptions
}

export function isDateKind(kind: unknown): kind is DateKind {
  return (
    kind === 'date' ||
    kind === 'dateTime' ||
    kind === 'dateString' ||
    kind === 'dateTimeString'
  )
}

// Date.parse normalizes some invalid days. Validate the calendar part before
// accepting an ISO representation, without passing a wall clock to the host zone.
function validIso(kind: DateKind, text: string) {
  if (text.length > 128) return false
  if (kind === 'dateString') {
    if (!DATE_ONLY.test(text)) return false
  } else {
    if (!WALL_TIME.test(text) && !WITH_OFFSET.test(text)) return false
    if (
      text.slice(11, 13) === '24' ||
      !Number.isFinite(
        Date.parse(WALL_TIME.test(text) ? text.replace(' ', 'T') + 'Z' : text),
      )
    )
      return false
  }
  const day = text.slice(0, 10)
  const date = new Date(day + 'T00:00:00Z')
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day
  )
}

export function canCopyDate(kind: DateKind, value: unknown) {
  return kind === 'date' || kind === 'dateTime'
    ? value instanceof Date && Number.isFinite(value.getTime())
    : typeof value === 'string' && validIso(kind, value)
}

export function dateFormat(
  kind: DateKind,
  type: ResolvedDataType,
  locale: string,
  zone?: string,
): DateFormat {
  const format = type.definition.format
  const timeZone = kind === 'dateString' ? 'UTC' : (format?.timeZone ?? zone)
  // Keep the source zone even when it was implicit on the copying machine.
  const resolved = formatterOf(
    'date',
    format,
    locale,
    timeZone,
  ).resolvedOptions()
  return {
    kind,
    locale: resolved.locale,
    timeZone: resolved.timeZone,
    options: format ? resolved : undefined,
  }
}

export interface HtmlDate {
  kind: DateKind
  value: Date | string
}

export function dateReader(format: DateFormat) {
  const { kind, locale, timeZone, options } = format
  if (
    !isDateKind(kind) ||
    typeof locale !== 'string' ||
    typeof timeZone !== 'string' ||
    (options !== undefined &&
      (!options ||
        typeof options !== 'object' ||
        options.timeZone !== timeZone))
  ) {
    throw new Error('Invalid date format')
  }
  const type: ResolvedDataType = {
    name: kind,
    base: kind,
    definition: { format: options as Intl.DateTimeFormatOptions | undefined },
  }
  return (td: Element, text: string): HtmlDate | undefined => {
    const raw = td.getAttribute('data-qrl-value')
    if (!raw || raw.length > 128 || td.getAttribute('data-qrl-type') !== kind)
      return
    const value = kind === 'date' || kind === 'dateTime' ? new Date(raw) : raw
    if (!canCopyDate(kind, value)) return
    if (value instanceof Date && value.toISOString() !== raw) return
    if (dateText(value, type, locale, timeZone) !== text) return
    return { kind, value }
  }
}
