import { it, expect } from 'vitest'
import { hostTable } from './tableHost'
import {
  columnSorting,
  rowGroupingModel,
} from '../../packages/plugins/src/features'
import { parseEditText } from '../../libs/plugins/features/cell-editing/src/editValue'
import { shownTextOf } from '../../libs/plugins/features/cell-selection/src/shownText'
import { collectExportData } from '../../libs/plugins/features/data-export-model/src/exportData'
import {
  cellRangesToTsv,
  parseClipboardText,
  serializeClipboardValues,
  parseClipboardValues,
} from '../../libs/plugins/features/cell-selection/src/clipboard'

const fixture = (
  values: unknown[],
  objects = false,
  grouped = false,
  labels: string[] = [],
) =>
  hostTable({
    data: values.map((tags, i) => ({ id: String(i), tags })),
    columns: [
      {
        accessorKey: 'tags',
        dataType: objects ? 'object' : 'text',
        lookup: {
          multiple: true,
          options: labels.map((label, i) => ({ value: String(i), label })),
        },
      },
    ],
    plugins: [
      columnSorting(),
      rowGroupingModel({ initialGrouping: grouped ? ['tags'] : [] }),
    ],
  }) as any

it('LKS1: compares labels of unique keys independently of source order', () => {
  const first = Object.freeze(['1', '0', '1'])
  const table = fixture([first, ['0'], ['0', '1'], [], ['1']], false, false, [
    'A',
    'B',
  ])
  const ids = (desc: boolean) => {
    table.setSorting([{ id: 'tags', desc }])
    return table.getRowModel().rows.map((r: { id: string }) => r.id)
  }
  expect(ids(false)).toEqual(['1', '0', '2', '4', '3'])
  expect(ids(true)).toEqual(['4', '0', '2', '1', '3'])
  expect(first).toEqual(['1', '0', '1'])
})

it('LKS2: groups by typed sets, not delimited strings, object references or labels', () => {
  const roles = ['2', '1']
  const first = fixture([roles], false, true).getRowModel().rows[0]
  expect(first.groupingValue).toBe(roles)
  const groups = (values: unknown[], objects = false) =>
    fixture(values, objects, true)
      .getRowModel()
      .rows.map((r: { subRows: { id: string }[] }) => r.subRows.map(s => s.id))
  expect(
    groups([
      ['a,b', 'c'],
      ['a', 'b,c'],
      ['c', 'a,b', 'c'],
      [1],
      ['1'],
      [],
      null,
    ]),
  ).toEqual([['0', '2'], ['1'], ['3'], ['4'], ['5', '6']])
  const a = { id: 'a', name: 'Same' },
    b = { id: 'b', name: 'Same' }
  expect(groups([[a, b], [{ ...b }, { ...a }, a], [a], [b]], true)).toEqual([
    ['0', '1'],
    ['2'],
    ['3'],
  ])
})

const labels = [
  'A',
  'B',
  'A, B',
  'Say "hi"',
  'Same',
  'Same',
  '  spaced  ',
  'x\ny',
]
const parse = (table: unknown, text: string) =>
  parseEditText(table, 'tags', text, { original: {}, current: [] })?.value

it('LKS3: rejects ambiguous lists, malformed quoting and duplicate labels', () => {
  const table = fixture([[]], false, false, labels)
  for (const text of ['A, B', 'Same', '"A, B', '"A"junk', '"A",'])
    expect(parse(table, text)).toBeUndefined()
  expect(parse(table, '"A, B"')).toEqual(['2'])
  expect(parse(table, '"A", "B", "A"')).toEqual(['0', '1'])
  expect(parse(fixture([[]], false, false, ['A, B']), 'A, B')).toEqual(['0'])
})

it('LKS4: TSV and export share quoting, raw channels preserve all items', () => {
  const tags = ['2', '3', '6', '7', '2']
  const table = fixture([tags], false, false, labels)
  const text = shownTextOf(table)('tags', tags, {})
  expect(collectExportData(table).rows).toEqual([[text]])
  expect(text).toContain('"Say ""hi"""')
  const cell = parseClipboardText(cellRangesToTsv([[[text]]]))[0]![0]!
  expect(parse(table, cell)).toEqual(tags.slice(0, 4))
  expect(
    collectExportData(table, { formatValue: ({ value }) => value }).rows[0]![0],
  ).toBe(tags)
  expect(
    parseClipboardValues(serializeClipboardValues([[tags]]))?.rows,
  ).toEqual([[tags]])
})
