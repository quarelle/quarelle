// @vitest-environment happy-dom
/**
 * Закрепление строк на таблице (ADR 0241): стадия движка и паритет со стоковой фичей (RPN2),
 * `canPinRow` (RPN19), строки с детьми и ушедшие строки (RPN20, RPN22), серверная модель
 * (RPN26, RPN28–RPN29, RPN31), подписи и действия (RPN32).
 * Запуск: npx vitest run --config vitest.node.config.ts rowPinning.dom
 */
import {
  constructTable,
  createSortedRowModel,
  rowPinningFeature,
  sortFn_alphanumeric,
} from '@tanstack/react-table'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { storeReactivityBindings } from '../../node_modules/@tanstack/table-core/dist/store-reactivity-bindings.js'
import { registerAnnouncer } from '../../libs/grid/engine/src/accessibility/announcer'
import type { ContextMenuAction } from '../../libs/grid/engine/src/actions/headerActions'
import {
  resolveAvailability,
  runMenuAction,
  startAvailabilityChecks,
  type AvailabilityChecks,
} from '../../libs/grid/engine/src/actions/headerActions/actionStatus'
import { buildGridFeatures } from '../../libs/grid/engine/src/assembly/features'
import { useCreateTable } from '../../libs/grid/engine/src/assembly/useCreateTable'
import type { DebugAction } from '../../libs/grid/engine/src/diagnostics/debugActions'
import {
  ENGLISH_LABELS,
  resolveLabels,
} from '../../libs/grid/engine/src/localization'
import { rowsOf } from '../../libs/grid/engine/src/rows/rowEngine/rows'
import { pinnedEdges } from '../../libs/plugins/features/row-pinning-model/src/pinnedStage'
import {
  saveEdit,
  startEditSession,
} from '../../libs/plugins/features/cell-editing/src/session'
import { movePinnedRow } from '../../libs/plugins/features/row-pinning/src/movePinnedRow'
import {
  cellEditing,
  columnFilteringModel,
  columnSortingModel,
  paginationModel,
  rowExpanding,
  rowGrouping,
  rowPinning,
  rowPinningModel,
  serverRowModel,
  type RowPinningOptions,
  type ServerRowsRequest,
  type ServerRowsResponse,
} from '../../packages/plugins/src/features'
import { __resetLogger } from '../../libs/runtime/diagnostics/src/logger'
import { captureInertWarnings } from './inertWarnings'
;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

interface Item {
  id: string
  name: string
  city: string
  hasChildren?: boolean
  subRows?: Item[]
}

const DATA: Item[] = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, i) => ({
  id,
  name: `Name ${'fbdaec'[i]}`,
  city: ['Paris', 'Rome', 'Oslo'][i % 3]!,
}))
const COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'city', accessorKey: 'city', header: 'City' },
]
const RU = resolveLabels(
  {
    'rowPinning.pinTop': 'Закрепить сверху',
    'rowPinning.pinBottom': 'Закрепить снизу',
    'rowPinning.unpin': 'Открепить строку',
    'rowPinning.move': 'Переместить закреплённую строку',
    'rowPinning.hasChildren': 'У строки есть вложенные строки',
    'rowPinning.removed': 'Строка {id} удалена и откреплена',
  },
  'ru',
)

let table: any
let root: Root
let said: string[]
let actions: DebugAction[]

interface HostProps {
  plugins: readonly unknown[]
  data?: Item[]
  options?: object
}

const Host = ({ plugins, data = DATA, options }: HostProps) => {
  table = useCreateTable({
    columns: COLUMNS as never,
    data,
    getRowId: (row: Item) => row.id,
    getSubRows: (row: Item) => row.subRows,
    onDebugAction: (action: DebugAction) => actions.push(action),
    plugins: plugins as never,
    ...options,
  } as never)
  return null
}

const mount = (props: HostProps, labels = ENGLISH_LABELS) => {
  act(() => root.render(<Host {...props} />))
  registerAnnouncer(table, {
    say: message => said.push(message),
    labels,
  })
}
const update = (props: HostProps) =>
  act(async () => root.render(<Host {...props} />))
const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 0)))

const pins = () => table.atoms.rowPinning.get()
const rowOf = (id: string) => table.getRowSource().byId(id)
const idsOf = (rows: readonly { id: string }[]) => rows.map(row => row.id)
const center = () => {
  const source = table.getRowSource()
  return Array.from(
    { length: source.count() },
    (_, index) => source.at(index)?.id,
  )
}
const action = (name: 'pinTop' | 'pinBottom') =>
  table
    .getContextMenuActions()
    .find((item: ContextMenuAction) => item.id.endsWith(name))
const disabled = (name: 'pinTop' | 'pinBottom', id: string) =>
  action(name).disabled({ table, row: rowOf(id) })
const pinReports = () =>
  actions
    .filter(entry => entry.plugin.startsWith('rowPinning'))
    .map(({ plugin, action: name, source, detail }) => ({
      plugin,
      action: name,
      source,
      detail,
    }))

beforeEach(() => {
  said = []
  actions = []
  root = createRoot(document.createElement('div'))
})
afterEach(() => act(() => root.unmount()))

describe('закрепление строк: движок (ADR 0241, §1–§3)', () => {
  it.each(['hide', 'keep'] as const)(
    'RPN2: with visibility %s the edges and the centre match the stock pinning feature, and a new pin does not rebuild the earlier stages',
    visibility => {
      const rowPinningState = { top: ['c', 'a'], bottom: ['e'] }
      const sorting = [{ id: 'name', desc: false }]
      mount({
        plugins: [
          rowPinningModel({ visibility, initialRowPinning: rowPinningState }),
          columnFilteringModel(),
          columnSortingModel({ initialSorting: sorting }),
          paginationModel(),
        ],
      })
      const stock = constructTable({
        features: {
          coreReactivityFeature: storeReactivityBindings(),
          ...buildGridFeatures([columnSortingModel()] as never),
          rowPinningFeature,
          sortedRowModel: createSortedRowModel(),
          sortFns: { alphanumeric: sortFn_alphanumeric },
        },
        columns: COLUMNS,
        data: DATA,
        getRowId: (row: Item) => row.id,
        keepPinnedRows: visibility === 'keep',
        initialState: { rowPinning: rowPinningState, sorting },
        logLevel: 'error',
      } as never) as any
      const sortedIds = (rows: { id: string }[]) => idsOf(rows).sort()
      const edges = pinnedEdges(table)
      expect(center()).toEqual(idsOf(stock.getCenterRows()))
      // Порядок области — по сортировке (RPN7), состав — как у стоковой фичи.
      expect(sortedIds(edges.top)).toEqual(sortedIds(stock.getTopRows()))
      expect(sortedIds(edges.bottom)).toEqual(sortedIds(stock.getBottomRows()))
      expect(center()).toHaveLength(3)

      const core = rowsOf(table, 'core').rows
      const sorted = rowsOf(table, 'sorted').rows
      act(() => table.pinRow('b', 'bottom'))
      expect(center()).not.toContain('b')
      expect(rowsOf(table, 'core').rows).toBe(core)
      expect(rowsOf(table, 'sorted').rows).toBe(sorted)
    },
  )

  it('without pins the plugin leaves the row model of the earlier stages untouched', () => {
    mount({ plugins: [rowPinningModel()] })
    expect(table.getRowSource().rows()).toBe(rowsOf(table, 'sorted').rows)
    act(() => table.pinRow('b', 'top'))
    expect(center()).toEqual(['a', 'c', 'd', 'e', 'f'])
    act(() => table.pinRow('b', false))
    expect(table.getRowSource().rows()).toBe(rowsOf(table, 'sorted').rows)
  })
})

describe('закрепление строк: разрешение и дети (ADR 0241, §4, §6)', () => {
  it('RPN19: canPinRow blocks pinning and moving with its reason; a promise keeps the item waiting for the answer', async () => {
    let answer: ReturnType<NonNullable<RowPinningOptions['canPinRow']>> = false
    mount({
      plugins: [
        rowPinning({
          initialRowPinning: { top: ['a'], bottom: [] },
          canPinRow: () => answer,
        }),
      ],
    })
    const unavailable = 'Pinning is unavailable for this row'
    for (const [name, id] of [
      ['pinTop', 'b'],
      ['pinBottom', 'b'],
      ['pinBottom', 'a'],
    ] as const) {
      answer = false
      expect(disabled(name, id)).toEqual({
        kind: 'forbidden',
        reason: unavailable,
      })
      answer = 'Locked by Bob'
      expect(disabled(name, id)).toEqual({
        kind: 'forbidden',
        reason: 'Locked by Bob',
      })
      answer = true
      expect(disabled(name, id)).toBe(false)
    }

    const check = async (result: boolean | string | Error) => {
      let resolve!: (value: boolean | string) => void
      let reject!: (error: Error) => void
      answer = new Promise((done, fail) => {
        resolve = done
        reject = fail
      })
      const item = action('pinTop')
      const ctx = { table, row: rowOf('b') }
      let checks: AvailabilityChecks = {}
      checks = startAvailabilityChecks(
        [item],
        ctx,
        new AbortController().signal,
        (id, settled) => (checks = { ...checks, [id]: settled }),
      )
      expect(resolveAvailability(item, ctx, checks)).toMatchObject({
        disabled: true,
        checking: true,
      })
      if (result instanceof Error) reject(result)
      else resolve(result)
      await settle()
      return resolveAvailability(item, ctx, checks)
    }
    expect(await check('Archived')).toMatchObject({
      disabled: true,
      checking: false,
      block: { kind: 'forbidden', reason: 'Archived' },
    })
    expect(await check(true)).toMatchObject({
      disabled: false,
      checking: false,
    })
    expect(await check(new Error('offline'))).toMatchObject({
      disabled: false,
      checkFailed: true,
    })
  })

  it('RPN20: group rows, tree parents and rows with hasChildren cannot be pinned; a pinned row that gets children is unpinned and announced', async () => {
    const reason = 'This row has children'
    const forbidden = { kind: 'forbidden', reason }
    const tree: Item[] = [
      { ...DATA[0]!, subRows: [{ id: 'a1', name: 'Child', city: 'Rome' }] },
      { ...DATA[1]!, hasChildren: true },
      DATA[2]!,
    ]
    const treePlugins = [
      rowPinning(),
      rowExpanding({
        initialExpanded: true,
        hasChildren: row => !!(row.original as Item).hasChildren,
        loadChildren: async () => [],
      }),
    ]
    mount({ plugins: treePlugins, data: tree })
    for (const name of ['pinTop', 'pinBottom'] as const) {
      expect(disabled(name, 'a'), 'tree parent').toEqual(forbidden)
      expect(disabled(name, 'b'), 'lazy parent').toEqual(forbidden)
      expect(disabled(name, 'a1'), 'tree leaf').toBe(false)
      expect(disabled(name, 'c'), 'plain row').toBe(false)
    }
    // Вызов из кода подчиняется тому же правилу.
    act(() => {
      table.pinRow('a', 'top')
      table.pinRow('b', 'top')
    })
    expect(pins()).toEqual({ top: [], bottom: [] })

    act(() => {
      table.pinRow('c', 'top')
      table.pinRow('a1', 'bottom')
    })
    await update({
      plugins: treePlugins,
      data: [
        tree[0]!,
        tree[1]!,
        { ...DATA[2]!, subRows: [{ id: 'c1', name: 'New', city: 'Oslo' }] },
      ],
    })
    expect(pins()).toEqual({ top: [], bottom: ['a1'] })
    expect(said).toEqual(['Row c has children and was unpinned'])
    expect(pinReports()).toContainEqual({
      plugin: 'rowPinningModel',
      action: 'unpin',
      source: 'auto',
      detail: { rowId: 'c', reason: 'hasChildren' },
    })

    act(() => root.unmount())
    root = createRoot(document.createElement('div'))
    mount({
      plugins: [
        rowPinning(),
        rowGrouping({ initialGrouping: ['city'] }),
        rowExpanding({ initialExpanded: true }),
      ],
    })
    const group = table.getRowSource().at(0)
    expect(group.getIsGrouped()).toBe(true)
    expect(disabled('pinTop', group.id)).toEqual(forbidden)
    expect(disabled('pinTop', 'a')).toBe(false)
  })

  it('RPN22: a row that leaves the data or is removed by a transaction is unpinned, announced and reported as removed', async () => {
    let applied: Item[] = []
    const plugins = [
      rowPinning({ initialRowPinning: { top: ['b', 'c'], bottom: ['e'] } }),
    ]
    const options = {
      onDataChange: (next: Item[]) => {
        applied = next
      },
    }
    mount({ plugins, options })
    await update({
      plugins,
      options,
      data: DATA.filter(row => row.id !== 'b'),
    })
    expect(pins()).toEqual({ top: ['c'], bottom: ['e'] })

    act(() => table.applyRowTransaction({ remove: ['e'] }))
    await update({ plugins, options, data: applied })
    expect(idsOf(applied)).toEqual(['a', 'c', 'd', 'f'])
    expect(pins()).toEqual({ top: ['c'], bottom: [] })
    expect(said).toContain('Row b was removed and unpinned')
    expect(said).toContain('Row e was removed and unpinned')
    expect(pinReports().filter(entry => entry.action === 'unpin')).toEqual(
      ['b', 'e'].map(rowId => ({
        plugin: 'rowPinningModel',
        action: 'unpin',
        source: 'auto',
        detail: { rowId, reason: 'removed' },
      })),
    )
  })

  it('RPN32: labels, reasons and announcements follow the dictionary, and every action is in the action list and the action channel', async () => {
    const plugins = [
      rowPinning({ initialRowPinning: { top: ['a', 'b'], bottom: [] } }),
    ]
    mount({ plugins }, RU)
    expect(action('pinTop').id).toBe('pinTop')
    for (const [name, label] of [
      ['pinTop', 'Закрепить сверху'],
      ['pinBottom', 'Закрепить снизу'],
      ['unpin', 'Открепить строку'],
      ['move', 'Переместить закреплённую строку'],
    ]) {
      expect(table.getActionLabel({ plugin: 'rowPinning', action: name })).toBe(
        label,
      )
    }
    const parent = { ...rowOf('c'), subRows: [{}], getIsPinned: () => false }
    expect(action('pinTop').disabled({ table, row: parent })).toEqual({
      kind: 'forbidden',
      reason: 'У строки есть вложенные строки',
    })

    act(() => {
      runMenuAction(action('pinTop'), { table, row: rowOf('c') })
      runMenuAction(action('pinBottom'), { table, row: rowOf('d') })
      movePinnedRow(table, rowOf('a'), 'top', 'b')
    })
    expect(pins()).toEqual({ top: ['b', 'a', 'c'], bottom: ['d'] })
    expect(
      pinReports().map(entry => `${entry.plugin}.${entry.action}`),
    ).toEqual(['rowPinning.pinTop', 'rowPinning.pinBottom', 'rowPinning.move'])

    await update({ plugins, data: DATA.filter(row => row.id !== 'd') })
    expect(said).toContain('Строка d удалена и откреплена')
  })
})

describe('закрепление строк: серверная модель (ADR 0241, §10)', () => {
  const warnings = captureInertWarnings()
  const NO_DATA: Item[] = []
  const serverItem = (id: string, name = `Name ${id}`): Item => ({
    id,
    name,
    city: 'Rome',
  })
  interface PinCall {
    ids: string[]
    resolve: (answer: { rows: Item[]; filteredOut?: string[] }) => void
  }
  let blocks: {
    request: ServerRowsRequest
    resolve: (response: ServerRowsResponse<Item>) => void
  }[]
  let pinCalls: PinCall[]

  const server = (
    options: RowPinningOptions,
    { maxBlocks = 10, loader = true } = {},
  ): HostProps => ({
    data: NO_DATA,
    options: { rowCount: 100 },
    plugins: [
      serverRowModel({
        getRows: request =>
          new Promise<ServerRowsResponse<Item>>(resolve =>
            blocks.push({ request, resolve }),
          ),
        blockSize: 10,
        maxBlocks,
      }),
      rowPinning({
        ...options,
        ...(loader && {
          getPinnedRows: ({ ids }) =>
            new Promise(resolve => pinCalls.push({ ids, resolve })),
        }),
      }),
      cellEditing({ onCellEdit: () => {} }),
    ],
  })
  const show = (first: number, last: number) =>
    act(() => table.getRowSource().observe({ first, last, fast: false }))
  const answerBlock = (rename?: (id: string) => string) =>
    act(async () => {
      const { request, resolve } = blocks.at(-1)!
      resolve({
        rows: Array.from({ length: request.end - request.start }, (_, i) => {
          const id = `r${request.start + i}`
          return serverItem(id, rename?.(id))
        }),
      })
    })
  const answerPins = (answer: Parameters<PinCall['resolve']>[0]) =>
    act(async () => pinCalls.at(-1)!.resolve(answer))
  const shownPins = () =>
    pinnedEdges(table).top.map((row: any) => [row.id, row.original.name])

  beforeEach(() => {
    blocks = []
    pinCalls = []
  })

  it('RPN26: without getPinnedRows the plugin and its model are inert on the server model, offer no items and warn the developer', async () => {
    const inertEntry = (id: string) =>
      table
        .getPluginDiagnostics()
        .find((entry: { id: string }) => entry.id === id)
    const inert = { status: 'inert', reason: 'serverRowModel' }
    const props = server({}, { loader: false })
    mount({ ...props, plugins: [props.plugins[0], rowPinningModel()] })
    expect(inertEntry('rowPinningModel')).toMatchObject(inert)
    act(() => root.unmount())
    __resetLogger()
    vi.mocked(console.warn).mockClear()

    root = createRoot(document.createElement('div'))
    mount(props)
    await settle()
    expect(inertEntry('rowPinning')).toMatchObject(inert)
    show(0, 9)
    await answerBlock()
    const ctx = { table, row: rowOf('r1') }
    expect(ctx.row).toBeTruthy()
    expect(action('pinTop').visible(ctx)).toBe(false)
    expect(action('pinBottom').visible(ctx)).toBe(false)
    act(() => table.pinRow('r1', 'top'))
    expect(pins()).toEqual({ top: [], bottom: [] })
    expect(
      warnings().filter(text => text.includes('requires getPinnedRows')),
    ).toHaveLength(1)
  })

  it('RPN28: the answer refreshes values, a filtered row stays pinned but hidden, and pinned data survives eviction and a new query', async () => {
    mount(
      server(
        { initialRowPinning: { top: ['r2', 'r50'], bottom: [] } },
        { maxBlocks: 1 },
      ),
    )
    await settle()
    expect(pinCalls.at(-1)!.ids).toEqual(['r2', 'r50'])
    show(0, 9)
    await answerBlock()
    await answerPins({
      rows: [serverItem('r2', 'Fresh')],
      filteredOut: ['r50'],
    })
    expect(shownPins()).toEqual([['r2', 'Fresh']])
    expect(pins().top).toEqual(['r2', 'r50'])

    // Блок со строкой r2 вытеснен: в кэше один блок.
    show(30, 39)
    await answerBlock()
    expect(rowOf('r3')).toBeUndefined()
    expect(shownPins()).toEqual([['r2', 'Fresh']])

    const before = pinCalls.length
    await act(async () => table.refreshRows())
    await settle()
    expect(pinCalls.length).toBe(before + 1)
    await answerPins({
      rows: [serverItem('r2', 'Newer'), serverItem('r50')],
    })
    expect(shownPins()).toEqual([
      ['r2', 'Newer'],
      ['r50', 'Name r50'],
    ])
  })

  it('RPN29: an ID missing from both lists of the answer is unpinned, announced and reported as removed', async () => {
    mount(server({ initialRowPinning: { top: ['r1', 'r2'], bottom: ['r3'] } }))
    await settle()
    await answerPins({ rows: [serverItem('r1')], filteredOut: ['r3'] })
    expect(pins()).toEqual({ top: ['r1'], bottom: ['r3'] })
    expect(said).toEqual(['Row r2 was removed and unpinned'])
    expect(pinReports()).toEqual([
      {
        plugin: 'rowPinningModel',
        action: 'unpin',
        source: 'auto',
        detail: { rowId: 'r2', reason: 'removed' },
      },
    ])
  })

  it('RPN31: setRowData, transactions, a saved edit and an arriving block update a pinned row between requests', async () => {
    mount(server({ initialRowPinning: { top: ['r2', 'r50'], bottom: [] } }))
    await settle()
    await answerPins({ rows: [serverItem('r2'), serverItem('r50')] })
    // Строка вне кэша блоков: обновляется только её копия в области.
    act(() => table.setRowData('r50', (row: Item) => ({ ...row, name: 'Set' })))
    expect(shownPins()[1]).toEqual(['r50', 'Set'])

    show(0, 9)
    await answerBlock(id => `Block ${id}`)
    expect(shownPins()[0]).toEqual(['r2', 'Block r2'])
    act(() =>
      table.setRowData('r2', (row: Item) => ({ ...row, name: 'Loaded' })),
    )
    expect(shownPins()[0]).toEqual(['r2', 'Loaded'])

    act(() =>
      table.applyRowTransaction({ update: [serverItem('r2', 'Updated')] }),
    )
    expect(shownPins()[0]).toEqual(['r2', 'Updated'])

    act(() => startEditSession(table, rowOf('r2'), { id: 'name' }))
    await act(async () => {
      saveEdit(
        table,
        { rowId: 'r2', columnId: 'name' },
        { text: 'typed' },
        { onCellEdit: async () => serverItem('r2', 'Saved') },
      )
    })
    expect(shownPins()[0]).toEqual(['r2', 'Saved'])

    act(() => table.applyRowTransaction({ remove: ['r2'] }))
    await vi.waitFor(() => expect(pins().top).toEqual(['r50']))
    expect(said).toContain('Row r2 was removed and unpinned')
  })
})
