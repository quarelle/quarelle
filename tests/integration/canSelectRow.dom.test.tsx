// @vitest-environment happy-dom
/** Rows that `rowSelection({ canSelectRow })` locks: groups, trees, the app's own selection, server data. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useCreateTable } from '../../libs/grid/engine/src/assembly/useCreateTable'
import { setAllRowsSelected } from '../../libs/grid/engine/src/rows/rowSelectionAll'
import {
  getCanToggleRow,
  toggleRowSelection,
} from '../../libs/plugins/features/row-selection/src/keyboardActions'
import {
  scopeRowsOf,
  scopeStateOf,
  setScopeSelected,
} from '../../libs/plugins/features/row-selection/src/selectAllScope'
import {
  pagination,
  rowExpanding,
  rowGrouping,
  rowSelection,
  rowSelectionModel,
  serverRowModel,
} from '../../packages/plugins/src/features'
import {
  serverPageSelectionOf,
  toggleServerPage,
} from '../../libs/plugins/features/row-selection/src/serverPageSelection'
;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

interface Item {
  id: string
  team?: string
  locked?: boolean
  children?: Item[]
}

const FLAT: Item[] = [
  { id: 'a', team: 'x' },
  { id: 'b', team: 'x', locked: true },
  { id: 'c', team: 'y', locked: true },
]
const TREE: Item[] = [
  {
    id: 'p',
    children: [{ id: 'p1' }, { id: 'p2', locked: true }],
  },
  { id: 'q', locked: true, children: [{ id: 'q1' }] },
]
const COLUMNS = [
  { id: 'id', accessorKey: 'id' },
  { id: 'team', accessorKey: 'team' },
]
const canSelectRow = (row: { original: unknown }) =>
  !(row.original as Item).locked

let root: Root
let table: any

const Grid = ({
  plugins,
  data,
}: {
  plugins: readonly unknown[]
  data: Item[]
}) => {
  table = useCreateTable({
    columns: COLUMNS as never,
    data,
    getRowId: (item: Item) => item.id,
    getSubRows: (item: Item) => item.children,
    plugins: plugins as never,
  })
  return null
}

const NO_ROWS: Item[] = []
const mount = (plugins: readonly unknown[], data = FLAT) =>
  act(async () => root.render(<Grid plugins={plugins} data={data} />))
const mountServer = async (plugins: readonly unknown[]) => {
  await mount(plugins, NO_ROWS)
  await act(async () => {
    table.getRowSource().observe({ first: 0, last: 9, fast: false })
    await new Promise(resolve => setTimeout(resolve, 20))
  })
}

const row = (id: string) => table.getRowSource().byId(id) ?? table.getRow(id)
const press = (target: unknown) =>
  act(() => {
    if (getCanToggleRow(target as never))
      toggleRowSelection(target as never, {}, { target: { checked: true } })
  })
const uncheck = (target: unknown) =>
  act(() =>
    toggleRowSelection(target as never, {}, { target: { checked: false } }),
  )
const selected = () => ({ ...table.atoms.rowSelection.get() })
const header = () => scopeStateOf(table, 'filtered', selected())
const pressHeader = (value: boolean) =>
  act(() => setScopeSelected(table, scopeRowsOf(table, 'filtered'), value))

beforeEach(() => {
  root = createRoot(document.createElement('div'))
})
afterEach(() => act(() => root.unmount()))

describe('canSelectRow', () => {
  it('locks single rows, and "select all" takes the others', async () => {
    await mount([rowSelection({ canSelectRow })])
    press(row('b'))
    expect(selected()).toEqual({})
    pressHeader(true)
    expect(selected()).toEqual({ a: true })
    expect(header()).toMatchObject({ all: true, empty: false })
  })

  it('works for the model without checkboxes', async () => {
    await mount([rowSelectionModel({ canSelectRow })])
    expect(row('a').getCanSelect()).toBe(true)
    expect(row('b').getCanSelect()).toBe(false)
  })

  it('leaves nothing for the header when every row is locked', async () => {
    await mount([rowSelection({ canSelectRow: () => false })])
    expect(header()).toMatchObject({ all: false, some: false, empty: true })
  })

  it('selects only the allowed rows of a group, and never asks about the group itself', async () => {
    const rule = vi.fn(canSelectRow)
    await mount([
      rowExpanding({ initialExpanded: true }),
      rowGrouping({ initialGrouping: ['team'] }),
      rowSelection({ canSelectRow: rule }),
    ])
    const [x, y] = table
      .getRowModel()
      .rows.filter((each: any) => each.getIsGrouped())
    press(x)
    expect(selected()).toEqual({ a: true })
    expect(x.getIsSelected()).toBe(true)
    expect(y.getCanSelect()).toBe(false)
    expect(rule.mock.calls.every(([each]) => !!each.original)).toBe(true)
    expect(
      rule.mock.calls.some(([each]) => (each as any).getIsGrouped?.()),
    ).toBe(false)
  })

  it('checks a group again when the rule changes', async () => {
    const plugins = (rule: typeof canSelectRow) => [
      rowGrouping({ initialGrouping: ['team'] }),
      rowSelection({ canSelectRow: rule }),
    ]
    await mount(plugins(canSelectRow))
    const group = () => table.getRowModel().rows[0]
    press(group())
    expect(group().getIsSelected()).toBe(true)
    await mount(plugins(() => true))
    expect(selected()).toEqual({ a: true })
    expect(group().getIsSelected()).toBe(false)
    expect(group().getIsSomeSelected()).toBe(true)
  })

  it('cascades through a tree past the locked rows', async () => {
    await mount([rowSelection({ subRows: true, canSelectRow })], TREE)
    press(row('p'))
    expect(selected()).toEqual({ p: true, p1: true })
    press(row('q'))
    expect(selected()).toEqual({ p: true, p1: true })
    press(row('q1'))
    expect(selected()).toEqual({ p: true, p1: true, q1: true })
  })

  it('keeps a locked row that the application selected', async () => {
    await mount([
      rowSelection({ canSelectRow, initialRowSelection: { b: true } }),
    ])
    expect(row('b').getIsSelected()).toBe(true)
    pressHeader(true)
    expect(selected()).toEqual({ a: true, b: true })
    pressHeader(false)
    expect(selected()).toEqual({ b: true })
  })

  it('keeps it when the parent is cleared, and reports one change', async () => {
    const onRowSelectionChange = vi.fn()
    await mount(
      [
        rowSelection({
          subRows: true,
          canSelectRow,
          initialRowSelection: { p: true, p1: true, p2: true },
          onRowSelectionChange,
        }),
      ],
      TREE,
    )
    uncheck(row('p'))
    expect(selected()).toEqual({ p2: true })
    expect(onRowSelectionChange).toHaveBeenCalledTimes(1)
  })
})

describe('canSelectRow with server rows', () => {
  const server = (rows: Item[] = FLAT) =>
    serverRowModel({
      getRows: async () => ({ rows, rowCount: rows.length }),
    } as never)

  it('"all except" stays the same, and a loaded locked row looks unselected', async () => {
    await mountServer([server(), rowSelection({ canSelectRow })])
    act(() => setAllRowsSelected(table, true))
    const value = table.atoms.rowSelection.get()
    expect(row('a').getIsSelected()).toBe(true)
    expect(row('b').getIsSelected()).toBe(false)
    expect(value.a).toBe(true)
    expect(value.b).toBeUndefined()
    press(row('b'))
    expect(row('a').getIsSelected()).toBe(true)
    // Not loaded: the table can't know, the server applies the rule.
    expect(value.unknown).toBe(true)
  })

  it('sends the application the value without the locked rows as exceptions', async () => {
    const onRowSelectionChange = vi.fn()
    await mountServer([
      server(),
      rowSelection({ canSelectRow, onRowSelectionChange }),
    ])
    act(() => setAllRowsSelected(table, true))
    expect(onRowSelectionChange).toHaveBeenLastCalledWith({
      all: true,
      except: [],
    })
  })

  it('selects the allowed rows of a page, and turns the header off when all are locked', async () => {
    const page = (rows: Item[]) =>
      mountServer([
        server(rows),
        pagination(),
        rowSelection({ canSelectRow, selectAll: 'currentPage' }),
      ])
    await page(FLAT)
    act(() => toggleServerPage(table, {}, 'api'))
    expect(selected()).toEqual({ a: true })
    expect(serverPageSelectionOf(table)).toMatchObject({
      all: true,
      disabled: false,
    })
    act(() => root.unmount())
    root = createRoot(document.createElement('div'))
    await page([{ id: 'z', locked: true }])
    expect(serverPageSelectionOf(table).disabled).toBe(true)
  })
})
