import { describe, expect, it } from 'vitest'
import { calendarLocale, regionalWeekStart } from '../src/calendarLocale'

describe('calendar locale', () => {
  it.each([
    ['US', 0],
    ['GB', 1],
    ['DE', 1],
    ['BR', 0],
    ['MV', 5],
    ['EG', 6],
  ] as const)(
    'uses the regional week start in %s with or without Intl week info',
    (region, start) => {
      expect(regionalWeekStart(region)).toBe(start)
      expect(calendarLocale('en-' + region).weekStartsOn).toBe(start)
    },
  )

  it('distinguishes standalone and inflected month names', () => {
    const dates = calendarLocale('ru-RU', 'UTC')
    const day = new Date('2026-03-01T12:00Z')
    expect(dates.formatters.formatMonthDropdown(day)).toBe('март')
    expect(dates.full(day)).toContain('1 марта 2026')
  })

  it('keeps the Gregorian year and calendar time zone', () => {
    const dates = calendarLocale('th-TH', 'America/New_York')
    const day = new Date('2026-01-01T01:00Z')
    expect(dates.full(day)).toContain('2025')
    expect(dates.caption(day)).toContain('2025')
  })

  it('falls back to English for a malformed tag', () => {
    expect(calendarLocale('not_a_locale').lang).toBe('en-US')
  })
})
