import { expect, it } from 'vitest'
import { hostTable } from './tableHost'
import {
  editTextOf,
  parseEditText,
} from '../../libs/plugins/features/cell-editing/src/editValue'
import {
  numericUnit,
  unitSummary,
  unitSuffix,
} from '../../libs/plugins/value-format/src/numericUnit'
import { describeFilter } from '../../libs/plugins/features/column-filtering/src/describeFilter'
import { ENGLISH_LABELS } from '../../libs/grid/engine/src/localization'
import {
  collectExportData,
  collectExportDataInChunks,
} from '../../libs/plugins/features/data-export-model/src/exportData'
import { csvFormat } from '../../libs/plugins/features/data-export-model/src/csv'

const row = {
  id: 'a',
  mass: '123456789012345.6700',
  speed: 12.3456,
  minutes: 1,
}
const tableFor = (locale: string) =>
  hostTable({
    locale,
    data: [row],
    columns: [
      {
        accessorKey: 'mass',
        dataType: 'numberString',
        format: { style: 'unit', unit: 'kilogram', maximumFractionDigits: 1 },
      },
      {
        accessorKey: 'speed',
        dataType: 'number',
        format: { style: 'unit', unit: 'kilometer-per-hour' },
      },
      {
        accessorKey: 'minutes',
        dataType: 'number',
        format: { style: 'unit', unit: 'minute', unitDisplay: 'narrow' },
      },
    ],
  }) as any
it('GMU1: edits exact localized digits with a single suffix', () => {
  const table = tableFor('ru-RU')
  const text = editTextOf(table, 'mass', row.mass)
  expect(text).toBe('123456789012345,6700')
  const unit = numericUnit(table.getColumn('mass'))
  expect(unitSuffix(unit, text, 'ru-RU')).toBe('кг')
  expect(unitSuffix(unit, '1 килограмм', 'ru-RU')).toBeUndefined()
  expect(
    parseEditText(table, 'mass', text, { original: row, current: row.mass }),
  ).toEqual({ value: row.mass })
})
it('GMU2: accepts matching localized units, including compound and plural forms', () => {
  const ru = tableFor('ru-RU'),
    en = tableFor('en-US')
  const read = (text: string, id = 'mass', table = ru) =>
    parseEditText(table, id, text, { original: row, current: null })
  for (const text of ['-1 234,50 кг', '-1234,50 килограмма', '-1234,50'])
    expect(read(text)).toEqual({ value: '-1234.50' })
  for (const text of [
    '1 килограмм',
    '2 килограмма',
    '5 килограмм',
    '5 килограммов',
  ])
    expect(read(text)).toEqual({ value: text[0] })
  expect(read('2 kilometers per hour', 'speed', en)).toEqual({ value: 2 })
  expect(read('1.50km/h', 'speed', en)).toEqual({ value: 1.5 })
  expect(read('60 км/ч', 'speed')).toEqual({ value: 60 })
  expect(read('2m', 'minutes', en)).toEqual({ value: 2 })
  expect(read('')).toEqual({ value: null })
  expect(read('0 кг')).toEqual({ value: '0' })
  for (const bad of ['12 г', '12 кг кг', 'кг', '2 см', '15%', '500 USD'])
    expect(read(bad)).toBeUndefined()
  expect(read('5 m/s', 'speed', en)).toBeUndefined()
})
it('GMU3: filter summary keeps the unit and decimal zeros', () => {
  const t = tableFor('ru-RU')
  expect(
    describeFilter(
      { operator: 'between', value: ['-1.00', '15.125'] },
      ENGLISH_LABELS,
      { unitText: unitSummary(t, t.getColumn('mass')) },
    ),
  ).toContain('-1,00 кг–15,125 кг')
})
it('CSV preserves the exact stored measurement for both collection paths', async () => {
  const t = tableFor('ru-RU')
  const data = collectExportData(t)
  expect(data.locale).toBe('ru-RU')
  expect(csvFormat().serialize(data)).toContain(row.mass)
  expect(
    await collectExportDataInChunks(
      t,
      {},
      undefined,
      new AbortController().signal,
    ),
  ).toEqual(data)
})
