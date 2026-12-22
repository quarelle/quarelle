import type { SelectOption, ListBoxOption, ComboboxOption } from '@quarelle/ui'
import { expect, expectTypeOf, it } from 'vitest'
import {
  type ColumnOptionsDef,
  rememberOptionLabels,
  optionLabelOf,
} from '../../libs/grid/engine/src/columns/columnOptions'
import { hostTable } from './tableHost'
import {
  columnFiltering,
  columnSorting,
  quickSearch,
} from '../../packages/plugins/src/features'
import { formatDataTypeValue } from '../../libs/grid/engine/src/values/dataTypeFormat'
import { lookupLoader } from '../../libs/grid/engine/src/values/lookup'
import { columnFilterDefOf } from '../../libs/plugins/features/column-filtering-model/src/conditions'
import {
  optionCountsOf,
  optionKeyOf,
  matchesOption,
} from '../../libs/plugins/features/column-filtering-model/src/options'
import {
  parseEditText,
  sameEditValue,
} from '../../libs/plugins/features/cell-editing/src/editValue'
import { collectExportData } from '../../libs/plugins/features/data-export-model/src/exportData'

const cities = [
  { value: 0, label: 'Zurich' },
  { value: 1, label: 'Berlin' },
  { value: 2, label: 'Paris', disabled: true },
] as const
const people = [
  { id: 'p', name: 'Pia' },
  { id: 'a', name: 'Ali' },
]
const data = [
  { id: 'one', city: 0, people, roles: [1, 1, 2] },
  { id: 'two', city: 1, people: [], roles: [2] },
]

it('LKP1: keeps numeric keys and object arrays through display, paste, search and export', () => {
  const table = hostTable({
    data,
    columns: [
      { accessorKey: 'city', dataType: 'number', lookup: { options: cities } },
      {
        accessorKey: 'people',
        dataType: 'object',
        lookup: { multiple: true, options: people },
      },
    ],
    plugins: [columnSorting(), quickSearch()],
  }) as any
  const city = table.getColumn('city')
  const team = table.getColumn('people')
  expect(city.getDataType().base).toBe('number')
  expect(formatDataTypeValue(table, city, 0, data[0])).toBe('Zurich')
  expect(formatDataTypeValue(table, city, 42, data[0])).toBe('42')
  expect(formatDataTypeValue(table, team, people, data[0])).toBe('Pia, Ali')
  expect(optionKeyOf(table, team, people)).toEqual(['p', 'a'])
  const row = { original: data[0], current: 0 }
  expect(parseEditText(table, 'city', 'Zurich', row)).toEqual({ value: 0 })
  expect(parseEditText(table, 'city', 'Paris', row)).toBeUndefined()
  expect(parseEditText(table, 'people', 'Pia, Ali', row)).toEqual({
    value: people,
  })
  expect(sameEditValue(table, 'people', people, [...people].reverse())).toBe(
    true,
  )
  expect(collectExportData(table).rows[0]).toEqual(['Zurich', 'Pia, Ali'])
  table.setSorting([{ id: 'city', desc: false }])
  expect(table.getRowModel().rows[0].id).toBe('two')
  table.setGlobalFilter('zurich')
  expect(table.getRowModel().rows.map((r: { id: string }) => r.id)).toEqual([
    'one',
  ])
})

it('quick search uses the label for false', () => {
  const table = hostTable({
    data: [
      { id: 'one', active: false },
      { id: 'two', active: true },
    ],
    columns: [
      {
        accessorKey: 'active',
        dataType: 'boolean',
        lookup: {
          options: [
            { value: false, label: 'Paused' },
            { value: true, label: 'Running' },
          ],
        },
      },
    ],
    plugins: [quickSearch()],
  }) as any
  table.setGlobalFilter('paused')
  expect(table.getRowModel().rows.map((r: { id: string }) => r.id)).toEqual([
    'one',
  ])
})

it('LKP2: row-scoped loaders, multi-value operators and counts per row', async () => {
  const contexts: unknown[] = []
  const table = hostTable({
    data,
    columns: [
      {
        accessorKey: 'roles',
        dataType: 'number',
        lookup: {
          multiple: true,
          loadOptions: async (_: string, ctx: unknown) => {
            contexts.push(ctx)
            return cities
          },
        },
      },
    ],
    plugins: [columnFiltering()],
  }) as any
  const column = table.getColumn('roles')
  const def = columnFilterDefOf(column)
  if (!def || typeof def === 'string') throw Error('missing filter definition')
  expect(def.type).toBe('multiselect')
  const signal = new AbortController().signal
  await def.loadOptions!('', { signal })
  await lookupLoader(column.columnDef, data[0])!('', { signal })
  expect(contexts).toEqual([
    { kind: 'filter', signal },
    { kind: 'edit', row: data[0], signal },
  ])
  expect(
    matchesOption(data[0]!.roles, { operator: 'allOf', value: [1, 2] }),
  ).toBe(true)
  expect(optionCountsOf(table, column)?.get(1)).toBe(1)
})

it('isolates cached labels when replacing the lookup on the same column', () => {
  const column: { id: string; columnDef: ColumnOptionsDef } = {
    id: 'city',
    columnDef: { lookup: { loadOptions: async () => cities } },
  }
  const table = { store: {}, getColumn: () => column }
  rememberOptionLabels(table, 'city', cities)
  expect(optionLabelOf(table, column, 0)).toBe('Zurich')
  column.columnDef = { lookup: { loadOptions: async () => [] } }
  expect(optionLabelOf(table, column, 0)).toBe('0')
})

it('typed column definitions distinguish keys, records and arrays', () => {
  type Row = (typeof data)[number]
  type Local = { lookup: { options: typeof cities } }
  expectTypeOf<Local>().toMatchTypeOf<ColumnOptionsDef<Row, number>>()
  expectTypeOf<Local>().not.toMatchTypeOf<ColumnOptionsDef<Row, string>>()
  expectTypeOf<Local>().not.toMatchTypeOf<ColumnOptionsDef<Row, number[]>>()
  expectTypeOf<{
    lookup: { options: typeof people; multiple: true }
  }>().toMatchTypeOf<ColumnOptionsDef<Row, Row['people']>>()
})

it('exposes lookup as the single source and keeps presentation out of option data', () => {
  type LegacyFields = Extract<
    keyof ColumnOptionsDef,
    'options' | 'getOptionLabel' | 'loadOptions'
  >
  expectTypeOf<LegacyFields>().toBeNever()
  expectTypeOf<
    Extract<
      'end',
      keyof SelectOption | keyof ComboboxOption | keyof ListBoxOption
    >
  >().toBeNever()
  expectTypeOf<{
    lookup: {
      options: typeof cities
      loadOptions: () => Promise<typeof cities>
    }
  }>().not.toMatchTypeOf<ColumnOptionsDef>()
})
