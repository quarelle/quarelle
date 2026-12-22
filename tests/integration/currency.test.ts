import { expect, it } from 'vitest'
import { hostTable } from './tableHost'
import {
  editTextOf,
  parseEditText,
} from '../../libs/plugins/features/cell-editing/src/editValue'
import { unitSummary } from '../../libs/plugins/value-format/src/numericUnit'
import { describeFilter } from '../../libs/plugins/features/column-filtering/src/describeFilter'
import { ENGLISH_LABELS } from '../../libs/grid/engine/src/localization'
import { collectExportData } from '../../libs/plugins/features/data-export-model/src/exportData'
import { csvFormat } from '../../libs/plugins/features/data-export-model/src/csv'

const row = { id: 'a', amount: '123456789012345.6700', price: 12.345 }
const tableFor = (locale: string) =>
  hostTable({
    locale,
    data: [row],
    columns: [
      {
        accessorKey: 'amount',
        dataType: 'numberString',
        format: { style: 'currency', currency: 'RUB' },
      },
      {
        accessorKey: 'price',
        dataType: 'number',
        format: { style: 'currency', currency: 'USD' },
      },
    ],
  }) as any
it('GMC1: opens the exact localized amount and preserves decimal zeros', () => {
  const t = tableFor('ru-RU')
  const text = editTextOf(t, 'amount', row.amount)
  expect(text).toBe('123456789012345,6700')
  expect(
    parseEditText(t, 'amount', text, { original: row, current: row.amount }),
  ).toEqual({ value: row.amount })
  expect(csvFormat().serialize(collectExportData(t))).toContain(row.amount)
})
it('GMC2: accepts local money and rejects foreign or repeated designators', () => {
  const ru = tableFor('ru-RU'),
    en = tableFor('en-US')
  const read = (text: string, us = false) =>
    parseEditText(us ? en : ru, us ? 'price' : 'amount', text, {
      original: row,
      current: null,
    })
  for (const text of ['-1 234,50 ₽', '-1234,50 RUB', '-1234,50'])
    expect(read(text)).toEqual({ value: '-1234.50' })
  for (const text of ['-$1,234.50', 'USD -1234.5', '($1,234.50)'])
    expect(read(text, true)).toEqual({ value: -1234.5 })
  expect(read('')).toEqual({ value: null })
  expect(read('0 ₽')).toEqual({ value: '0' })
  for (const bad of ['12 USD', '€12', '12 ₽ ₽', 'RUB 12 ₽', '₽'])
    expect(read(bad)).toBeUndefined()
})
it('GMC3: preserves exact monetary bounds in the filter summary', () => {
  const t = tableFor('ru-RU')
  expect(
    describeFilter(
      { operator: 'between', value: ['-1.00', '15.125'] },
      ENGLISH_LABELS,
      { unitText: unitSummary(t, t.getColumn('amount')) },
    ),
  ).toContain('-1,00 RUB–15,125 RUB')
})
