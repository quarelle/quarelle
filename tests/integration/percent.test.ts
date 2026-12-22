import { expect, it } from 'vitest'
import { hostTable } from './tableHost'
import {
  editTextOf,
  parseEditText,
} from '../../libs/plugins/features/cell-editing/src/editValue'
import {
  unitSummary,
  numericUnit,
  parseUnit,
} from '../../libs/plugins/value-format/src/numericUnit'
import { ENGLISH_LABELS } from '../../libs/grid/engine/src/localization'
import { describeFilter } from '../../libs/plugins/features/column-filtering/src/describeFilter'
import { collectExportData } from '../../libs/plugins/features/data-export-model/src/exportData'
import { csvFormat } from '../../libs/plugins/features/data-export-model/src/csv'

const ratio = { style: 'percent', maximumFractionDigits: 1 } as const
const points = { style: 'unit', unit: 'percent' } as const
const row = { id: 'a', ratio: 0.1559, points: 15, exact: '0.123400', custom: 1 }
const tableFor = (locale: string) =>
  hostTable({
    locale,
    data: [row],
    columns: [
      { accessorKey: 'ratio', dataType: 'number', format: ratio },
      { accessorKey: 'points', dataType: 'number', format: points },
      { accessorKey: 'exact', dataType: 'numberString', format: ratio },
      {
        accessorKey: 'custom',
        dataType: 'number',
        format: ratio,
        parseValue: () => 42,
      },
    ],
  }) as any

it('GPC1: percent input is in displayed units, never guessed by magnitude', () => {
  const t = tableFor('ru-RU')
  const input = (s: string, id = 'ratio') =>
    parseEditText(t, id, s, { original: row, current: 0 })
  for (const value of ['15', '15%', '15 %']) {
    expect(input(value)).toEqual({ value: 0.15 })
    expect(input(value, 'points')).toEqual({ value: 15 })
  }
  expect(input('0,15')).toEqual({ value: 0.0015 })
  expect(input('-150 %')).toEqual({ value: -1.5 })
  expect(input('0%')).toEqual({ value: 0 })
  expect(input('')).toEqual({ value: null })
  for (const bad of ['%', '15%%', '2 kg', '15%1'])
    expect(input(bad)).toBeUndefined()
  expect(input('15', 'custom')).toEqual({ value: 42 })
})

it('GPC2: full edit precision survives rounded display, exponents and decimal zeros', () => {
  for (const locale of ['ru-RU', 'en-US']) {
    const table = tableFor(locale)
    for (const [id, value] of [
      ['ratio', 0.1559],
      ['ratio', 1e-8],
      ['exact', '0.123400'],
      ['exact', '123456789012345678.12345600'],
    ] as const) {
      const text = editTextOf(table, id, value)
      expect(
        parseEditText(table, id, text, { current: value, original: row }),
      ).toEqual({ value })
    }
    expect(editTextOf(table, 'exact', row.exact)).toBe(
      locale === 'ru-RU' ? '12,3400' : '12.3400',
    )
  }
})

it('GPC3: decimal percentage ranges retain the correct scale in summaries', () => {
  const table = tableFor('ru-RU')
  const column = table.getColumn('exact')
  const scale = numericUnit(column)!
  expect(parseUnit('12,50 %', 'ru-RU', true, scale)).toBe('0.1250')
  const summary = describeFilter(
    { operator: 'between', value: ['0.1250', '0.25'] },
    ENGLISH_LABELS,
    { unitText: unitSummary(table, column) },
  )
  expect(summary).toContain('12,50%–25%')
})

it('CSV keeps source percentages, including decimal zeros, while exporters receive formats', () => {
  const data = collectExportData(tableFor('en-US'))
  expect(data.columns[0]?.dataType?.format).toEqual(ratio)
  expect(data.columns[1]?.dataType?.format).toEqual(points)
  expect(csvFormat().serialize(data)).toContain('0.1559,15,0.123400,1')
})
