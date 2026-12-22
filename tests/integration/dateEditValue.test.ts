/**
 * Значение редактора даты (ADR 0175, ED15): свой формат типа пишется через `formatDate`,
 * без него — формат базового типа.
 * Запуск: npx vitest run --config vitest.node.config.ts dateEditValue
 */
import { instantOf } from '../../libs/plugins/value-format/src/wallTime'
import { describe, expect, it } from 'vitest'

import { dateValueOf } from '../../libs/plugins/features/cell-editing/src/DateEditor'
import {
  dateOfDay,
  dayOfDate,
  extendDayRange,
} from '../../libs/ui/calendar/src/calendarDates'

const pad = (n: number) => String(n).padStart(2, '0')
/** Свой формат дня `DD.MM.YYYY` — по UTC, как читается `dateString`. */
const ruDay = (date: Date) =>
  `${pad(date.getUTCDate())}.${pad(date.getUTCMonth() + 1)}.${date.getUTCFullYear()}`

describe('значение редактора даты (ADR 0175)', () => {
  it('DAYI2: calendar keeps the local day while the editor returns a native instant', () => {
    for (const zone of [
      'Pacific/Kiritimati',
      'America/Los_Angeles',
      'Asia/Kathmandu',
      undefined,
    ]) {
      for (const day of [
        '1900-01-01',
        '2024-02-29',
        '2026-03-08',
        '2026-11-01',
        '2100-12-31',
      ]) {
        const calendar = dateOfDay(day, zone)
        const instant = instantOf(day, '', zone)
        expect(dayOfDate(calendar)).toBe(day)
        expect(instant.getTime()).toBe(calendar?.getTime())
        expect(Object.getPrototypeOf(instant)).toBe(Date.prototype)
      }
    }
    expect(instantOf('2026-03-08', '14:30')).toEqual(
      new Date(2026, 2, 8, 14, 30),
    )
    expect(
      instantOf('2026-03-08', '02:30', 'America/New_York').toISOString(),
    ).toBe('2026-03-08T07:30:00.000Z')
    const zone = 'America/New_York'
    expect(instantOf('2026-11-01', '01:30', zone).toISOString()).toBe(
      '2026-11-01T05:30:00.000Z',
    )
    for (const hour of ['05', '06']) {
      const original = new Date('2026-11-01T' + hour + ':30:42.123Z')
      const wall = { day: '2026-11-01', time: '01:30' }
      expect(dateValueOf('dateTime', wall, original, zone)).toEqual(original)
      expect(
        dateValueOf('dateTime', { ...wall, time: '01:45' }, original, zone),
      ).toEqual(new Date('2026-11-01T' + hour + ':45:00Z'))
      expect(
        dateValueOf(
          'dateTimeString',
          { ...wall, time: '01:45' },
          original.toISOString(),
          zone,
        ),
      ).toBe('2026-11-01T' + hour + ':45:00.000Z')
    }
  })

  it('DAYI3: wall strings, offset instants and calendar days keep their storage format', () => {
    const zone = 'Pacific/Kiritimati'
    const wall = { day: '2026-01-01', time: '00:15' }
    expect(dateValueOf('dateTimeString', wall, '2025-12-20T11:00', zone)).toBe(
      '2026-01-01T00:15',
    )
    expect(
      dateValueOf('dateTimeString', wall, '2025-12-20T11:00:00+14:00', zone),
    ).toBe('2025-12-31T10:15:00.000Z')
    expect(dateValueOf('dateString', wall, null, zone)).toBe(wall.day)
  })

  it('ED15: тип даты задаёт formatDate(date) — редактор пишет значение через него: момент у дат со временем, полночь дня по UTC у dateString, полночь в поясе таблицы у date; без поля — формат базового типа', () => {
    const day = { day: '2026-03-20', time: '14:30' }

    expect(dateValueOf('dateString', day, '15.03.2026', undefined, ruDay)).toBe(
      '20.03.2026',
    )
    const atUtc: Date[] = []
    dateValueOf('dateString', day, null, 'Asia/Tokyo', date => {
      atUtc.push(date)
      return 'x'
    })
    expect(atUtc[0]!.toISOString()).toBe('2026-03-20T00:00:00.000Z')

    const moments: Date[] = []
    dateValueOf('dateTimeString', day, null, 'Asia/Tokyo', date => {
      moments.push(date)
      return date.getTime()
    })
    expect(moments[0]!.toISOString()).toBe('2026-03-20T05:30:00.000Z')

    const midnights: Date[] = []
    dateValueOf('date', day, null, 'Asia/Tokyo', date => {
      midnights.push(date)
      return date
    })
    expect(midnights[0]!.toISOString()).toBe('2026-03-19T15:00:00.000Z')

    // Без поля — формат базового типа.
    expect(dateValueOf('dateString', day, '2026-03-15', undefined)).toBe(
      '2026-03-20',
    )
    expect(
      dateValueOf('dateString', { day: null, time: '' }, 'x', undefined, ruDay),
    ).toBe(null)
  })
})

it('DCR5: range selection keeps civil days ordered and extends an existing period', () => {
  const a = '2026-03-07'
  const b = '2026-03-08'
  const c = '2026-03-09'
  expect(extendDayRange(null, null, a)).toEqual({ from: a, to: a })
  expect(extendDayRange(a, a, a)).toEqual({ from: null, to: null })
  expect(extendDayRange(a, c, b)).toEqual({ from: a, to: b })
  expect(extendDayRange(b, c, a)).toEqual({ from: a, to: c })
  expect(extendDayRange(a, b, c)).toEqual({ from: a, to: c })
  expect(extendDayRange(b, null, a)).toEqual({ from: a, to: b })
  expect(extendDayRange(null, b, c)).toEqual({ from: b, to: c })
  expect(extendDayRange(null, b, a)).toEqual({ from: a, to: b })
})
