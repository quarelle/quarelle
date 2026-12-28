import { commands, server, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest'

import '../../../../../libs/ui/theme/src/theme.css'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  columnSortingModel,
  contextMenu,
  failureLog,
  rowActionMenu,
  rowActions,
  rowDragging,
  rowExpanding,
  rowGrouping,
  rowPinning,
  rowSelection,
  serverRowModel,
  treeLines,
  type RowPinningOptions,
} from '@quarelle/plugins'
import { rowPinningLabels } from '../../../../../libs/plugins/row-pinning/src/labels'
import { rowDraggingLabels } from '../../../../../libs/plugins/features/row-dragging/src/labels'
import { toRgba } from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { watchFlash } from '../../__mocks__/catalogPlay'
import { HANDLE, dragRowOnto, nextFrame } from '../../rowDragging.dnd'
import { humanClick, pointTo, rowState } from '../helpers'
import { tableLabels } from '../labels'
import { waitForGrid } from './core-helpers'

// Закрепление строк на экране (ADR 0241): области у краёв (RPN1, RPN11, RPN13–RPN15), пункты
// меню и предел (RPN8–RPN10), движение (RPN16), ожидание и отказ `onRowPin` (RPN17–RPN18),
// лист группы и дерева (RPN21), перестановка (RPN23), отказ `getPinnedRows` (RPN30).

const LABELS = rowPinningLabels(tableLabels)
const media = commands as unknown as {
  reducedMotion: (reduce: boolean) => Promise<void>
}

interface Item {
  id: string
  name: string
  team: string
  subRows?: Item[]
}
const makeRows = (count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `r${i}`,
    name: `Name ${String(i).padStart(2, '0')}`,
    team: `Team ${Math.floor(i / 20)}`,
  }))
const DATA = makeRows(60)
const COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name', footer: 'Total' },
  { id: 'team', accessorKey: 'team', header: 'Team' },
]

interface GridProps {
  pin?: RowPinningOptions
  plugins?: readonly unknown[]
  data?: Item[]
  options?: object
  height?: number
}
let table: any

const Grid = ({
  pin,
  plugins = [],
  data = DATA,
  options,
  height = 400,
}: GridProps) => {
  table = useCreateTable({
    columns: COLUMNS as never,
    data,
    getRowId: (row: Item) => row.id,
    getSubRows: (row: Item) => row.subRows,
    plugins: [...(pin ? [rowPinning(pin)] : []), ...plugins] as never,
    ...options,
  } as never)
  return (
    <div style={{ width: 640, height }}>
      <DataGrid table={table as never} />
    </div>
  )
}

const mount = async (props: GridProps = {}) => {
  const screen = await render(<Grid {...props} />)
  await waitForGrid()
  return screen
}

const q = (selector: string) => document.querySelector<HTMLElement>(selector)
const rowEl = (id: string) =>
  q(`.data-grid__body-row[data-row-id="${id}"]:not([data-sticky-copy])`)!
const edge = (side: 'top' | 'bottom') => q(`[data-body-edge="${side}"]`)
const edgeIds = (side: 'top' | 'bottom') =>
  [...(edge(side)?.querySelectorAll('[data-row-id]') ?? [])].map(row =>
    row.getAttribute('data-row-id'),
  )
const scroller = () => q('.data-grid__container')!
const box = (element: Element) => element.getBoundingClientRect()
const pins = () => table.atoms.rowPinning.get()
const scrollBody = async (top: number) => {
  scroller().scrollTop = top
  await expect
    .poll(() => scroller().hasAttribute('data-fast-scrolling'))
    .toBe(false)
  await nextFrame()
}

/** Строка едет и внутри области, и в списке: движущуюся цель Playwright ищет прокруткой. */
const settleRows = async () => {
  await nextFrame()
  await nextFrame()
  await Promise.all(
    scroller()
      .getAnimations({ subtree: true })
      .filter(a => a.effect?.getTiming().iterations !== Infinity)
      .map(a => a.finished.catch(() => undefined)),
  )
}

const menu = () => q('[role="menu"]')
const item = (label: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(entry =>
    entry.textContent?.includes(label),
  )
const checked = (label: string) =>
  !!item(label)?.querySelector('[data-popup-item-mark="checked"]')
const blocked = (label: string) =>
  item(label)?.getAttribute('aria-disabled') === 'true'
const pinButton = (id: string) =>
  rowEl(id).querySelector<HTMLElement>(`button[aria-label^="${LABELS.group}"]`)!
const closeMenu = async () => {
  if (!menu()) return
  await userEvent.keyboard('{Escape}')
  await expect.poll(menu).toBeNull()
}
/** Открыть список команд закрепления кнопкой строки. */
const openPinMenu = async (id: string) => {
  await closeMenu()
  await settleRows()
  await pointTo(rowEl(id))
  await expect.poll(() => pinButton(id)).toBeTruthy()
  await humanClick(pinButton(id))
  await expect.poll(menu).toBeTruthy()
}
const choose = async (id: string, label: string) => {
  await openPinMenu(id)
  await humanClick(item(label)!)
}

interface Call {
  rowId: string
  position: 'top' | 'bottom' | false
  index: number
  previous: 'top' | 'bottom' | false
  signal: AbortSignal
  resolve: () => void
  reject: (error: Error) => void
}
const waitingPin = () => {
  const calls: Call[] = []
  const onRowPin: RowPinningOptions['onRowPin'] = event =>
    new Promise<void>((resolve, reject) =>
      calls.push({ ...event, resolve, reject }),
    )
  return { calls, onRowPin }
}

afterEach(closeMenu)

describe('закреплённые области (ADR 0241)', () => {
  test('RPN1: a pinned row leaves the list for its edge and stays visible at any scroll position; without pins the body is the same as without the plugin', async () => {
    const bodyIds = () =>
      [...document.querySelectorAll('.data-grid__body [data-row-id]')].map(
        row => [row.getAttribute('data-row-id'), Math.round(box(row).top)],
      )
    const plain = await mount()
    const without = bodyIds()
    await plain.unmount()
    await mount({ pin: {} })
    expect(edge('top')).toBeNull()
    expect(edge('bottom')).toBeNull()
    expect(bodyIds()).toEqual(without)

    table.pinRow('r3', 'top')
    table.pinRow('r40', 'bottom')
    await expect.poll(() => edgeIds('top')).toEqual(['r3'])
    expect(edgeIds('bottom')).toEqual(['r40'])
    await settleRows()
    const places = () => [box(rowEl('r3')).top, box(rowEl('r40')).bottom]
    const before = places()
    for (const top of [0, 500, scroller().scrollHeight]) {
      // eslint-disable-next-line no-await-in-loop -- прокрутка идёт по шагам
      await scrollBody(top)
      expect(places()[0]).toBeCloseTo(before[0]!, 0)
      expect(places()[1]).toBeCloseTo(before[1]!, 0)
      for (const id of ['r3', 'r40']) {
        expect(
          document.querySelectorAll(`[data-row-id="${id}"]`),
          id,
        ).toHaveLength(1)
        expect(rowEl(id).closest('.data-grid__body'), id).toBeNull()
      }
    }
  })

  // Playwright скрывает полосу прокрутки Firefox встроенным стилем.
  test.skipIf(server.browser === 'firefox').each([
    ['fits the window', 200],
    ['is wider than the window', 600],
  ])(
    'pinned rows add no scrolling of their own when the table %s',
    async (_name, size) => {
      const columns = COLUMNS.map(column => ({ ...column, size }))
      const area = () => {
        const { scrollWidth, clientWidth, clientHeight, offsetWidth } =
          scroller()
        return { scrollWidth, clientWidth, clientHeight, offsetWidth }
      }
      const plain = await mount({ options: { columns } })
      const without = area()
      // Полоса прокрутки занимает место: иначе лишней ширине неоткуда взяться.
      expect(without.offsetWidth).toBeGreaterThan(without.clientWidth)
      expect(without.scrollWidth > without.clientWidth).toBe(size === 600)
      await plain.unmount()

      await mount({
        pin: { initialRowPinning: { top: ['r0'], bottom: ['r59'] } },
        options: { columns },
      })
      expect(area()).toEqual(without)
      scroller().scrollLeft = 10_000
      await nextFrame()
      await nextFrame()
      expect(scroller().scrollLeft).toBe(
        without.scrollWidth - without.clientWidth,
      )
      const right = (id: string) =>
        box(rowEl(id).querySelector('[data-column-id="team"]')!).right
      expect(right('r0')).toBeCloseTo(right('r5'), 0)
      expect(right('r59')).toBeCloseTo(right('r5'), 0)
    },
  )

  test('RPN11: from top to bottom come the header, the top edge, sticky group rows, the list, the bottom edge and the pinned footer', async () => {
    await mount({
      pin: { initialRowPinning: { top: ['r1', 'r2'], bottom: ['r59'] } },
      plugins: [
        rowGrouping({ initialGrouping: ['team'], stickyRows: true }),
        rowExpanding({ initialExpanded: true }),
      ],
      options: { enableFooter: true },
    })
    await scrollBody(300)
    await expect.poll(() => q('[data-sticky-copy]')).toBeTruthy()
    const head = box(q('.data-grid__head')!)
    const top = box(edge('top')!)
    const bottom = box(edge('bottom')!)
    const footer = box(q('.data-grid__footer')!)
    expect(top.top).toBeCloseTo(head.bottom, 0)
    await expect
      .poll(() => Math.round(box(q('[data-sticky-copy]')!).top - top.bottom))
      .toBe(0)
    expect(bottom.top).toBeGreaterThan(box(q('[data-sticky-copy]')!).bottom)
    expect(bottom.bottom).toBeCloseTo(footer.top, 0)
    // Под областями строк списка не видно: точку на краю держит сама область.
    for (const side of ['top', 'bottom'] as const) {
      const { left, top: y, height } = box(edge(side)!)
      const hit = document.elementFromPoint(left + 20, y + height / 2)
      expect(hit?.closest('[data-body-edge]'), side).toBe(edge(side))
    }
  })

  test.each(['pinned', 'inline'] as const)(
    'RPN13: the bottom edge sits above a %s footer, and a short table leaves no gap between the list and the edges',
    async footerPosition => {
      await mount({
        data: makeRows(5),
        pin: { initialRowPinning: { top: ['r0'], bottom: ['r4'] } },
        options: { enableFooter: true, footerPosition },
      })
      const footer = box(q('.data-grid__footer')!)
      // Футер `pinned` стоит у низа окна и без закреплений, `inline` — сразу за строками.
      if (footerPosition === 'inline')
        expect(box(edge('bottom')!).bottom).toBeCloseTo(footer.top, 0)
      else expect(box(edge('bottom')!).bottom).toBeLessThanOrEqual(footer.top)
      expect(box(rowEl('r1')).top).toBeCloseTo(box(edge('top')!).bottom, 0)
      expect(box(rowEl('r3')).bottom).toBeCloseTo(box(edge('bottom')!).top, 0)
      // Таблица короче окна: иначе проверка пустоты ничего не значит.
      expect(box(edge('bottom')!).bottom).toBeLessThan(
        box(scroller()).bottom - 60,
      )
    },
  )

  test('RPN14: an edge takes at most a third of the scroll area and then scrolls inside itself; more than 20 pins warn the developer', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    onTestFinished(() => warn.mockRestore())
    const about = () =>
      warn.mock.calls.filter(call =>
        String(call[0]).includes('more than 20 pinned rows'),
      )
    const ids = DATA.slice(0, 20).map(row => row.id)
    const allowed = await mount({
      pin: { maxPinnedRows: 20, initialRowPinning: { top: ids, bottom: [] } },
    })
    const block = edge('top')!
    await expect.poll(() => block.hasAttribute('data-overflow')).toBe(true)
    expect(box(block).height).toBeLessThanOrEqual(scroller().clientHeight / 3)
    expect(box(block).height).toBeGreaterThan(scroller().clientHeight / 4)
    const listTop = scroller().scrollTop
    block.scrollTop = block.scrollHeight
    await nextFrame()
    expect(block.scrollTop).toBeGreaterThan(0)
    expect(box(rowEl('r19')).bottom).toBeLessThanOrEqual(box(block).bottom + 1)
    expect(scroller().scrollTop).toBe(listTop)
    expect(about()).toHaveLength(0)
    await allowed.unmount()

    await mount({ pin: { maxPinnedRows: 21 } })
    expect(about()).toHaveLength(1)
  })

  test('RPN15: pinned rows keep the divider, hover and selection of list rows; the edge line is transparent until the app colours it, and the shadow appears once rows pass under the edge', async () => {
    await mount({
      pin: { initialRowPinning: { top: ['r0', 'r1'], bottom: ['r59'] } },
      plugins: [rowSelection()],
    })
    const divider = (id: string) => {
      const style = getComputedStyle(rowEl(id), '::before')
      return [
        style.borderBlockEndWidth,
        style.borderBlockEndStyle,
        style.borderBlockEndColor,
      ]
    }
    expect(divider('r0')).toEqual(divider('r5'))
    expect(divider('r1')).toEqual(divider('r5'))
    const radius = (element: Element, pseudo?: string) =>
      getComputedStyle(element, pseudo).borderBottomLeftRadius
    expect(parseFloat(radius(edge('top')!))).toBeGreaterThan(0)
    expect(radius(rowEl('r1'), '::before')).toBe(radius(edge('top')!))

    const shadow = (side: 'top' | 'bottom') =>
      getComputedStyle(edge(side)!).boxShadow
    const lineOf = (side: 'top' | 'bottom') =>
      shadow(side).match(/rgba?\([^)]*\)|oklch\([^)]*\)|color\([^)]*\)/)![0]
    expect(edge('top')!.hasAttribute('data-stuck')).toBe(false)
    expect(edge('bottom')!.hasAttribute('data-stuck')).toBe(true)
    for (const side of ['top', 'bottom'] as const)
      expect(toRgba(lineOf(side))[3], side).toBe(0)
    const flat = shadow('top')
    await scrollBody(200)
    await expect.poll(() => edge('top')!.hasAttribute('data-stuck')).toBe(true)
    await expect.poll(() => shadow('top')).not.toBe(flat)

    q('.data-grid-theme')!.style.setProperty(
      '--qrl-comp-pinned-row-divider',
      'rgb(255, 0, 0)',
    )
    await expect
      .poll(() => toRgba(lineOf('top')).slice(0, 3))
      .toEqual([255, 0, 0])

    await scrollBody(0)
    const states: Record<string, string[]> = {}
    for (const id of ['r0', 'r5']) {
      // eslint-disable-next-line no-await-in-loop -- указатель один
      await pointTo(rowEl(id), true)
      // eslint-disable-next-line no-await-in-loop
      await expect.poll(() => rowEl(id).matches(':hover')).toBe(true)
      // eslint-disable-next-line no-await-in-loop
      await Promise.all(
        rowEl(id)
          .getAnimations()
          .map(a => a.finished),
      )
      states[id] = [rowState(rowEl(id))]
    }
    await pointTo(q('.data-grid__head')!, true)
    table.setRowSelection({ r0: true, r5: true })
    await expect.poll(() => rowEl('r0').dataset.selected).toBe('true')
    await nextFrame()
    for (const id of ['r0', 'r5']) {
      // eslint-disable-next-line no-await-in-loop
      await Promise.all(
        rowEl(id)
          .getAnimations()
          .map(a => a.finished),
      )
      states[id]!.push(rowState(rowEl(id)))
    }
    expect(states.r0).toEqual(states.r5)
    expect(states.r0![0]).not.toBe(states.r0![1])
  })
})

describe('пункты закрепления (ADR 0241)', () => {
  test('RPN8: the row button, the row menu and the context menu pin a row by mouse and keyboard; `sides` leaves one edge', async () => {
    const both = await mount({
      pin: {},
      plugins: [rowActions(), contextMenu()],
    })
    await choose('r2', LABELS.pinTop)
    await expect.poll(() => edgeIds('top')).toEqual(['r2'])

    // Клавиатура: Enter на кнопке, стрелка и Enter в меню.
    await pointTo(rowEl('r3'))
    await expect.poll(() => pinButton('r3')).toBeTruthy()
    pinButton('r3').focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(menu).toBeTruthy()
    await expect.poll(() => menu()!.contains(document.activeElement)).toBe(true)
    for (let i = 0; i < 3; i++) {
      if (document.activeElement?.textContent?.includes(LABELS.pinBottom)) break
      // eslint-disable-next-line no-await-in-loop -- шаги клавиатуры
      await userEvent.keyboard('{ArrowDown}')
    }
    expect(document.activeElement).toBe(item(LABELS.pinBottom))
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => edgeIds('bottom')).toEqual(['r3'])

    await closeMenu()
    await userEvent.click(
      rowEl('r5').querySelector('[data-column-id="name"]')!,
      {
        button: 'right',
      },
    )
    await expect.poll(() => item(LABELS.pinBottom)).toBeTruthy()
    await humanClick(item(LABELS.pinTop)!)
    await expect.poll(() => edgeIds('top')).toEqual(['r2', 'r5'])
    await both.unmount()

    await mount({
      pin: { sides: ['bottom'] },
      plugins: [rowActions(), rowActionMenu({ mode: 'always' })],
    })
    const kebab = rowEl('r2').querySelector<HTMLElement>('[data-action-menu]')!
    await humanClick(kebab)
    await expect.poll(() => item(LABELS.pinBottom)).toBeTruthy()
    expect(item(LABELS.pinTop)).toBeUndefined()
    await humanClick(item(LABELS.pinBottom)!)
    await expect.poll(() => edgeIds('bottom')).toEqual(['r2'])
  })

  test('RPN9: labels stay the same, the current edge is checked, choosing it again unpins and choosing the other edge moves the row', async () => {
    await mount({
      pin: { initialRowPinning: { top: ['r2'], bottom: [] } },
      plugins: [rowActions()],
    })
    const marks = () => [checked(LABELS.pinTop), checked(LABELS.pinBottom)]
    await openPinMenu('r2')
    expect(marks()).toEqual([true, false])
    await humanClick(item(LABELS.pinBottom)!)
    await expect.poll(pins).toEqual({ top: [], bottom: ['r2'] })
    await openPinMenu('r2')
    expect(marks()).toEqual([false, true])
    await humanClick(item(LABELS.pinBottom)!)
    await expect.poll(pins).toEqual({ top: [], bottom: [] })
    await expect
      .poll(() => rowEl('r2').closest('.data-grid__body'))
      .toBeTruthy()
    await settleRows()
    await openPinMenu('r2')
    expect(marks()).toEqual([false, false])
  })

  test('RPN10: at the limit pinning is disabled with a reason, moving and unpinning still work, and earlier pins stay', async () => {
    await mount({
      pin: {
        maxPinnedRows: 2,
        initialRowPinning: { top: ['r0'], bottom: ['r1'] },
      },
      plugins: [rowActions()],
    })
    await openPinMenu('r5')
    expect(blocked(LABELS.pinTop)).toBe(true)
    expect(blocked(LABELS.pinBottom)).toBe(true)
    await pointTo(item(LABELS.pinTop)!)
    await expect
      .poll(() => document.body.textContent)
      .toContain(LABELS.limit(2))
    // Playwright не нажимает выключенный пункт: событие — напрямую.
    item(LABELS.pinTop)!.click()
    await nextFrame()
    expect(pins()).toEqual({ top: ['r0'], bottom: ['r1'] })

    await openPinMenu('r0')
    expect(blocked(LABELS.pinTop)).toBe(false)
    expect(blocked(LABELS.pinBottom)).toBe(false)
    await humanClick(item(LABELS.pinBottom)!)
    await expect.poll(pins).toEqual({ top: [], bottom: ['r1', 'r0'] })
    await choose('r1', LABELS.pinBottom)
    await expect.poll(pins).toEqual({ top: [], bottom: ['r0'] })
    await settleRows()
    await openPinMenu('r5')
    expect(blocked(LABELS.pinTop)).toBe(false)
  })
})

describe('движение и ожидание (ADR 0241)', () => {
  test('RPN16: pinning and unpinning slide the row to its new place; with reduced motion or row animation off it jumps', async () => {
    const slides = () =>
      rowEl('r4')
        .getAnimations()
        .filter(
          animation =>
            animation.effect instanceof KeyframeEffect &&
            animation.effect
              .getKeyframes()
              .some(
                frame => 'translate' in frame && frame.translate !== 'none',
              ),
        )
    const slidesAfter = async (position: 'top' | false) => {
      table.pinRow('r4', position)
      let most = 0
      for (let i = 0; i < 6; i++) {
        // eslint-disable-next-line no-await-in-loop -- кадры по очереди
        await nextFrame()
        most = Math.max(most, slides().length)
      }
      await settleRows()
      return most
    }
    const moving = await mount({ pin: {} })
    expect(await slidesAfter('top')).toBe(1)
    await Promise.all(slides().map(animation => animation.finished))
    expect(await slidesAfter(false)).toBe(1)
    await moving.unmount()

    const still = await mount({
      pin: {},
      options: { enableRowAnimation: false },
    })
    expect(await slidesAfter('top')).toBe(0)
    expect(await slidesAfter(false)).toBe(0)
    await still.unmount()

    await media.reducedMotion(true)
    onTestFinished(() => media.reducedMotion(false))
    await mount({ pin: {} })
    expect(await slidesAfter('top')).toBe(0)
    expect(await slidesAfter(false)).toBe(0)
    expect(edgeIds('top')).toEqual([])
  })

  test('RPN17: onRowPin gets the place for pin, move, reorder and unpin; the row moves at once, waits, and flashes when accepted', async () => {
    const { calls, onRowPin } = waitingPin()
    await mount({
      pin: { onRowPin, initialRowPinning: { top: ['r0'], bottom: [] } },
      plugins: [rowActions(), rowDragging()],
    })
    const flash = watchFlash(document, '[data-row-id="r2"]', 'accepted')
    onTestFinished(flash.stop)
    const waits = () => !!rowEl('r2').querySelector('[data-pending-wave]')
    const last = () => {
      const { resolve: _r, reject: _j, signal, ...event } = calls.at(-1)!
      expect(signal.aborted).toBe(false)
      return event
    }
    await choose('r2', LABELS.pinTop)
    await expect.poll(() => edgeIds('top')).toEqual(['r0', 'r2'])
    expect(last()).toEqual({
      rowId: 'r2',
      position: 'top',
      index: 1,
      previous: false,
    })
    await expect.poll(waits).toBe(true)
    expect(flash.seen()).toBe(false)
    calls[0]!.resolve()
    await expect.poll(flash.seen).toBe(true)
    await expect.poll(waits).toBe(false)

    await expect.poll(() => rowEl('r2').querySelector(HANDLE)).toBeTruthy()
    await dragRowOnto(rowEl('r2'), rowEl('r0'))
    await expect.poll(() => calls.length).toBe(2)
    expect(last()).toEqual({
      rowId: 'r2',
      position: 'top',
      index: 0,
      previous: 'top',
    })
    calls[1]!.resolve()
    await expect.poll(waits).toBe(false)

    await choose('r2', LABELS.pinBottom)
    await expect.poll(() => calls.length).toBe(3)
    expect(last()).toEqual({
      rowId: 'r2',
      position: 'bottom',
      index: 0,
      previous: 'top',
    })
    calls[2]!.resolve()
    await expect.poll(waits).toBe(false)

    await choose('r2', LABELS.pinBottom)
    await expect.poll(() => calls.length).toBe(4)
    expect(last()).toEqual({
      rowId: 'r2',
      position: false,
      index: -1,
      previous: 'bottom',
    })
    calls[3]!.resolve()
    await expect.poll(pins).toEqual({ top: ['r0'], bottom: [] })
  })

  test('RPN18: a refused pin returns the row to its place, flashes there, is recorded once and announced', async () => {
    const { calls, onRowPin } = waitingPin()
    await mount({
      pin: { onRowPin, initialRowPinning: { top: ['r0', 'r2'], bottom: [] } },
      plugins: [rowActions(), failureLog()],
      options: { enableToolbar: true },
    })
    const flash = watchFlash(
      document,
      '[data-body-edge="top"] [data-row-id="r0"]',
      'reverted',
    )
    onTestFinished(flash.stop)
    // Журнал объявляет новую запись той же областью сразу следом: нужны все объявления.
    const said = new Set<string>()
    const listener = new MutationObserver(() => {
      for (const region of document.querySelectorAll('[aria-live]'))
        said.add(region.textContent ?? '')
    })
    listener.observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
    })
    onTestFinished(() => listener.disconnect())
    await choose('r0', LABELS.pinBottom)
    await expect.poll(() => edgeIds('bottom')).toEqual(['r0'])
    expect(table.getFailures()).toHaveLength(0)
    calls[0]!.reject(new Error('Row is locked'))
    await expect.poll(() => edgeIds('top')).toEqual(['r0', 'r2'])
    expect(edgeIds('bottom')).toEqual([])
    await expect.poll(flash.seen).toBe(true)
    expect(table.getFailures()).toHaveLength(1)
    expect(table.getFailures()[0]).toMatchObject({
      action: { plugin: 'rowPinning', action: 'pinBottom' },
      target: { row: 'r0' },
      reason: 'Row is locked',
    })
    await expect
      .poll(() => [...said])
      .toContain(
        tableLabels.announceActionFailed(LABELS.pinBottom, 'Row is locked'),
      )
  })
})

describe('группы, дерево и порядок (ADR 0241)', () => {
  test('RPN21: a pinned leaf of a group or a tree has no indent or tree lines, and its tooltip gives the path', async () => {
    const grouped = await mount({
      pin: { initialRowPinning: { top: ['r1'], bottom: [] } },
      plugins: [
        rowGrouping({ initialGrouping: ['team'] }),
        rowExpanding({ initialExpanded: true }),
      ],
    })
    expect(rowEl('r1').title).toBe('Team 0 › r1')
    expect(rowEl('r2').title).toBe('')
    await grouped.unmount()

    const child = (id: string): Item => ({ id, name: id, team: '' })
    await mount({
      data: [
        { ...child('p'), subRows: [child('p1'), child('p2')] },
        child('plain'),
      ],
      pin: { initialRowPinning: { top: ['p1'], bottom: [] } },
      plugins: [rowExpanding({ initialExpanded: true }), treeLines()],
    })
    expect(edgeIds('top')).toEqual(['p1'])
    expect(rowEl('p1').title).toBe('p › p1')
    const textLeft = (id: string) => {
      const range = document.createRange()
      const cell = rowEl(id).querySelector('[data-column-id="name"]')!
      const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT)
      range.selectNodeContents(walker.nextNode()!)
      return range.getBoundingClientRect().left
    }
    const lines = (id: string) =>
      rowEl(id).querySelectorAll('[data-tree-depth]').length
    // Сосед в списке — с отступом и линиями: проверка видит разницу.
    expect(lines('p2')).toBeGreaterThan(0)
    expect(lines('p1')).toBe(0)
    expect(textLeft('p2')).toBeGreaterThan(textLeft('p1') + 8)
  })

  test('RPN23: pinned rows are reordered by dragging and from the handle menu within their edge, the data order stays, and sorting disables it with a reason', async () => {
    const props = (sorting: { id: string; desc: boolean }[]): GridProps => ({
      pin: { initialRowPinning: { top: ['r0', 'r1', 'r2'], bottom: ['r9'] } },
      plugins: [
        rowActions(),
        rowDragging(),
        columnSortingModel({ initialSorting: sorting }),
      ],
      height: 480,
    })
    const free = await mount(props([]))
    const handle = (id: string) => rowEl(id).querySelector<HTMLElement>(HANDLE)
    await expect.poll(() => handle('r0')).toBeTruthy()
    const dataOrder = () =>
      table.getCoreRowModel().rows.map((row: { id: string }) => row.id)
    const before = dataOrder()
    await dragRowOnto(rowEl('r0'), rowEl('r1'))
    await expect.poll(() => edgeIds('top')).toEqual(['r1', 'r0', 'r2'])

    // Бросок над списком и над другой областью ничего не меняет.
    for (const target of ['r5', 'r9']) {
      // eslint-disable-next-line no-await-in-loop -- перетаскивания по очереди
      await dragRowOnto(rowEl('r1'), rowEl(target))
      // eslint-disable-next-line no-await-in-loop
      await nextFrame()
      expect(pins(), target).toEqual({
        top: ['r1', 'r0', 'r2'],
        bottom: ['r9'],
      })
    }

    handle('r2')!.focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => item(LABELS.up)).toBeTruthy()
    expect(blocked(LABELS.down)).toBe(true)
    await humanClick(item(LABELS.up)!)
    await expect.poll(() => edgeIds('top')).toEqual(['r1', 'r2', 'r0'])
    expect(dataOrder()).toEqual(before)
    await free.unmount()

    await mount(props([{ id: 'name', desc: false }]))
    await expect.poll(() => handle('r0')).toBeTruthy()
    expect(handle('r0')).toBeDisabled()
    expect(handle('r0')).toHaveAccessibleName(LABELS.sorted)
    expect(LABELS.sorted).not.toBe(rowDraggingLabels(tableLabels).moveRow)
  })
})

describe('серверная модель (ADR 0241)', () => {
  test('RPN30: a failed getPinnedRows shows an error row with a retry in place of the row and never the old values', async () => {
    let fail = false
    let version = 1
    await mount({
      data: [],
      options: { rowCount: 100 },
      pin: {
        initialRowPinning: { top: ['r50'], bottom: [] },
        getPinnedRows: async ({ ids }) => {
          if (fail) throw new Error('Connection lost')
          return {
            rows: ids.map(id => ({ id, name: `v${version} ${id}`, team: 'T' })),
          }
        },
      },
      plugins: [
        serverRowModel({
          blockSize: 20,
          getRows: async ({ start, end }) => ({
            rows: Array.from({ length: end - start }, (_, i) => ({
              id: `r${start + i}`,
              name: `Name ${start + i}`,
              team: 'T',
            })),
          }),
        }),
      ],
    })
    await expect.poll(() => edge('top')?.textContent).toContain('v1 r50')
    fail = true
    version = 2
    table.refreshRows()
    await expect
      .poll(() => edge('top')?.textContent)
      .toContain('Connection lost')
    expect(edge('top')!.textContent).toContain(tableLabels.rowsLoadFailed)
    expect(edge('top')!.textContent).not.toContain('v1 r50')
    expect(pins().top).toEqual(['r50'])

    fail = false
    const retry = [...edge('top')!.querySelectorAll('button')].find(button =>
      (button.getAttribute('aria-label') ?? button.textContent)?.includes(
        tableLabels.loadMoreRetry,
      ),
    )!
    await humanClick(retry)
    await expect.poll(() => edge('top')?.textContent).toContain('v2 r50')
    expect(edge('top')!.textContent).not.toContain('Connection lost')
  })
})
