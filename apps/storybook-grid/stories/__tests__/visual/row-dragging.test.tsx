import { expectOverflowOnBothAxes } from './grid-geometry'
import { addons } from 'storybook/preview-api'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import {
  PLAY_ARGS,
  PlayArgs,
} from '../../../../../examples/storybook/shared/__mocks__/catalog'
import { columnSortingModel, rowPinning } from '@quarelle/plugins'
import { rowPinningLabels } from '../../../../../libs/plugins/row-pinning/src/labels'
import { makeFilteringData } from '../../__mocks__/filteringData'
import { tableLabels } from '../labels'
import { rowDraggingLabels } from '../../../../../libs/plugins/features/row-dragging/src/labels'
import { composed } from '../stories'
import {
  DRAG_COLUMN_WIDTH,
  DRAG_FILL,
  DRAG_ICON_SIZE,
  HANDLE,
  OVERLAY,
  ROW,
  SCROLLER,
  USER_CELL,
  beginDrag,
  dragRowOnto,
  firePointer,
  nextFrame,
  rowIdOrder,
  sortedRows,
} from '../../rowDragging.dnd'
import { settleRowMotion } from '../helpers'
import { ensureStoryChannel } from '../../../../../examples/storybook/shared/__tests__/visual/storyChannel'
import { violations } from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import * as drop from './row-drop-helpers'

// Every Row Dragging requirement is its own named test, prefixed with its spec ID
// (D1–D14, the rows of the drag & drop requirements; columns are D15–D30). The
// reasons are in docs/handbook/drag-and-drop.md.
// So `npm test` reports — and fails — each requirement individually, and the test
// name points straight at the requirement it guards (see the naming rule in
// docs/handbook/how-we-test.md). All tests drive the canonical `RowDraggingPlayground`
// story, sized to overflow on both axes so the auto-scroll requirements (D12–D14)
// have real scroll distance. The thin Storybook `play` in dataGridMeta.tsx is
// only a demo scenario now; the assertions live here. Synthetic pointer events
// drive the mechanics; the one thing they can't do — the CSS-`:hover` reveal (D7)
// — uses trusted Playwright input.

/** Render the RowDragging story and wait until its rows are on screen. */
async function renderRowDragging() {
  const { container } = await render(<composed.RowDraggingPlayground />)
  await expect
    .poll(() => container.querySelectorAll(ROW).length)
    .toBeGreaterThan(3)
  return container
}

/** The overflowing scroll container of the rendered grid. */
const scrollerOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(SCROLLER)!

/** True once `sourceId` sits BELOW `targetId` in the visible id-order (real move). */
const movedBelow = (
  container: HTMLElement,
  sourceId: string | null,
  targetId: string | null,
) => {
  const after = rowIdOrder(container)
  const si = after.indexOf(sourceId)
  const ti = after.indexOf(targetId)
  return si !== -1 && ti !== -1 && si > ti
}

/** Let the virtualizer draw the window for the new scroll position. */
const settleScroll = async () => {
  for (let i = 0; i < 6; i++) {
    // eslint-disable-next-line no-await-in-loop
    await nextFrame()
  }
}

/** Rows whose centre stays outside the auto-scroll zones (20% of the scroller). */
const midRows = (container: HTMLElement) => {
  const { top, bottom } = scrollerOf(container).getBoundingClientRect()
  const edge = (bottom - top) * 0.22
  return sortedRows(container).filter(row => {
    const rect = row.getBoundingClientRect()
    const centre = rect.top + rect.height / 2
    return centre > top + edge && centre < bottom - edge
  })
}

// --- Setup guard --------------------------------------------------------------
// Not a requirement itself; it protects the auto-scroll requirements (D12–D14)
// from silently passing when the grid doesn't actually overflow.

describe('Row Dragging — setup guard', () => {
  test('RowDragging story overflows on both axes (feeds D12–D14)', async () => {
    const scroller = scrollerOf(await renderRowDragging())
    expectOverflowOnBothAxes(scroller)
  })
})

// --- Requirements (D1–D14) ----------------------------------------------------

describe('Row Dragging — requirements', () => {
  test('D1: the plugin activates when `enableRowDragging` is on', async () => {
    // With the flag on, the story renders drag handles at all.
    const container = await renderRowDragging()
    expect(container.querySelectorAll(HANDLE).length).toBeGreaterThan(0)
  })

  test('D2: the drag handle lives in the dedicated first (service) column', async () => {
    const container = await renderRowDragging()
    const handle = container.querySelector<HTMLElement>(HANDLE)!
    const dragCell = handle.closest<HTMLElement>('.data-grid__body-cell')!
    const row = handle.closest<HTMLElement>(ROW)!

    // It is an action column...
    expect(dragCell.getAttribute('data-actions-column-cell')).toBe('true')
    // ...and the left-most cell of its row.
    expect(dragCell).toBe(row.querySelector('.data-grid__body-cell'))
  })

  test('D3: the drag handle icon is 14×14', async () => {
    const container = await renderRowDragging()
    // Значок ручки монтируется у строки под указателем (ADR 0149, §4).
    await userEvent.hover(container.querySelector<HTMLElement>(USER_CELL)!)
    await expect
      .poll(() => container.querySelector(`${HANDLE} svg`))
      .not.toBeNull()
    const svg = container.querySelector<HTMLElement>(`${HANDLE} svg`)!
    const style = getComputedStyle(svg)
    expect(style.width).toBe(`${DRAG_ICON_SIZE}px`)
    expect(style.height).toBe(`${DRAG_ICON_SIZE}px`)
  })

  test('D4: the service column width is 32px (compact button 24 + padding 4 + 4)', async () => {
    const container = await renderRowDragging()
    const dragCell = container
      .querySelector<HTMLElement>(HANDLE)!
      .closest<HTMLElement>('.data-grid__body-cell')!
    // Spec width: 24 + 4 + 4 = 32 (`COLUMN_DRAGGING_SIZE`, border-box cell).
    expect(Math.round(dragCell.getBoundingClientRect().width)).toBe(
      DRAG_COLUMN_WIDTH,
    )
  })

  test('D5: one drag handle renders per draggable row', async () => {
    const container = await renderRowDragging()
    const rows = container.querySelectorAll(ROW)
    const handles = container.querySelectorAll(HANDLE)
    // Every rendered row is draggable here, so each carries exactly one handle.
    expect(handles.length).toBe(rows.length)
  })

  test('D6: the drag handle is hidden (opacity 0) until the row is hovered', async () => {
    const container = await renderRowDragging()
    // Вне строки под указателем значка нет совсем (ADR 0149, §4), иначе он прозрачен.
    const icon = container.querySelector<HTMLElement>(`${HANDLE} svg`)
    expect(icon === null || getComputedStyle(icon).opacity === '0').toBe(true)
  })

  test('D7: the drag handle is revealed on row hover', async () => {
    const container = await renderRowDragging()
    // The top row (data-index 0) is reliably on-screen; hovering its first user
    // cell puts `:hover` on the row ancestor, which drives the reveal.
    const row = sortedRows(container).find(
      r => r.getAttribute('data-index') === '0',
    )!
    const cell = row.querySelector<HTMLElement>(USER_CELL)!
    const button = row.querySelector<HTMLButtonElement>(HANDLE)!
    expect(button).toHaveAccessibleName(rowDraggingLabels(tableLabels).moveRow)
    const icon = () => row.querySelector<HTMLElement>(`${HANDLE} svg`)

    // Trusted hover (real pointer) triggers the CSS `:hover` reveal on the row.
    await userEvent.hover(cell)
    await expect
      .poll(() => {
        const svg = icon()
        return svg && getComputedStyle(svg).opacity
      })
      .toBe('1')
  })

  test('При сортировке ручка закреплённой строки недоступна и объясняет причину', async () => {
    const { container } = await render(
      <composed.RowDraggingPlayground
        dataOverride={makeFilteringData(20)}
        extraPlugins={[
          rowPinning({
            initialRowPinning: { top: ['item-id-0', 'item-id-1'], bottom: [] },
          }),
          columnSortingModel({ initialSorting: [{ id: 'name', desc: false }] }),
        ]}
      />,
    )
    const handle = () =>
      container.querySelector<HTMLButtonElement>(
        '[data-body-edge="top"] ' + HANDLE,
      )
    await expect.poll(handle).toBeTruthy()
    expect(handle()!).toHaveAccessibleName(rowPinningLabels(tableLabels).sorted)
    expect(handle()!).toBeDisabled()
    expect(handle()!).not.toHaveAttribute('aria-haspopup')
  })

  test('D8: dragging shows the "cloud" overlay', async () => {
    const container = await renderRowDragging()
    const rows = sortedRows(container)
    const handle = rows[0].querySelector<HTMLElement>(HANDLE)!
    const target = rows[3]
    const firstCell = rows[0].querySelector<HTMLElement>(USER_CELL)!
    const text = firstCell.textContent!.trim()
    const cell = firstCell.getBoundingClientRect()
    expect(text).not.toBe('')

    const { hx } = await beginDrag(handle)
    const tr = target.getBoundingClientRect()
    const ty = tr.top + tr.height / 2
    firePointer('pointermove', document, hx, ty)
    await nextFrame()
    await nextFrame()
    try {
      await expect
        .poll(() => container.querySelector(OVERLAY) !== null)
        .toBe(true)
      const cloud = container.querySelector<HTMLElement>(OVERLAY)!
      const box = cloud.getBoundingClientRect()
      // The cloud is a card for the first text cell, not a copy of the whole row.
      expect(cloud.textContent?.trim()).toBe(text)
      expect(box.height).toBeCloseTo(cell.height, 0)
      expect(box.width).toBeCloseTo(cell.width, 0)
      // It follows the pointer down to the target row.
      expect(Math.abs(box.top + box.height / 2 - ty)).toBeLessThan(cell.height)
    } finally {
      firePointer('pointerup', document, hx, ty)
    }
  })

  test('D37: облако перетаскивания строки — визуальный клон вне дерева доступности и фокуса: пока оно на экране, axe по таблице без нарушений', async () => {
    const container = await renderRowDragging()
    const rows = sortedRows(container)
    const handle = rows[0].querySelector<HTMLElement>(HANDLE)!
    const target = rows[3]

    const { hx } = await beginDrag(handle)
    const tr = target.getBoundingClientRect()
    const ty = tr.top + tr.height / 2
    firePointer('pointermove', document, hx, ty)
    await nextFrame()
    await nextFrame()
    try {
      await expect
        .poll(() => container.querySelector(OVERLAY) !== null)
        .toBe(true)
      expect(
        container.querySelector(OVERLAY)!.closest('[inert]'),
      ).not.toBeNull()
      expect((await violations()).map(found => found.id)).toEqual([])
    } finally {
      firePointer('pointerup', document, hx, ty)
    }
  })

  test('D9: the dragged row slot shows the drop-indicator fill', async () => {
    const container = await renderRowDragging()
    const rows = sortedRows(container)
    const handle = rows[0].querySelector<HTMLElement>(HANDLE)!
    const target = rows[3]

    const { hx } = await beginDrag(handle)
    const tr = target.getBoundingClientRect()
    const ty = tr.top + tr.height / 2
    firePointer('pointermove', document, hx, ty)
    await nextFrame()
    await nextFrame()
    try {
      await expect
        .poll(() => container.querySelector(DRAG_FILL) !== null)
        .toBe(true)
    } finally {
      firePointer('pointerup', document, hx, ty)
    }
  })

  test('D10: on drop the row takes a new index → order changes', async () => {
    const container = await renderRowDragging()
    const scroller = scrollerOf(container)
    const rows = sortedRows(container)
    const sourceId = rows[0].getAttribute('data-row-id')
    const targetId = rows[3].getAttribute('data-row-id')

    const before = rowIdOrder(container)
    expect(before.indexOf(sourceId)).toBeLessThan(before.indexOf(targetId))

    await dragRowOnto(rows[0], rows[3])
    scroller.scrollTop = 0

    // Честно по data-row-id: перетащенная строка реально ушла НИЖЕ цели — не по
    // тексту ячеек и не за счёт сдвига окна виртуализации.
    await expect
      .poll(() => movedBelow(container, sourceId, targetId))
      .toBe(true)
  })

  test('D11: after drop the cloud + fill are gone', async () => {
    const container = await renderRowDragging()
    const rows = sortedRows(container)
    const handle = rows[0].querySelector<HTMLElement>(HANDLE)!
    const target = rows[3]

    const { hx } = await beginDrag(handle)
    const tr = target.getBoundingClientRect()
    const ty = tr.top + tr.height / 2
    firePointer('pointermove', document, hx, ty)
    await nextFrame()
    await nextFrame()
    firePointer('pointerup', document, hx, ty + 1)

    // Overlay unmounts and the fill attribute clears once the drag ends.
    await expect
      .poll(
        () =>
          container.querySelector(OVERLAY) === null &&
          container.querySelector(DRAG_FILL) === null,
      )
      .toBe(true)
  })

  test.each(['top', 'bottom'] as const)(
    'D12: dragging near the %s edge auto-scrolls vertically',
    async edge => {
      const container = await renderRowDragging()
      const scroller = scrollerOf(container)

      scroller.scrollTop = 600
      await settleScroll()
      const start = scroller.scrollTop
      expect(start).toBeGreaterThan(300)
      const handle = midRows(container)[1].querySelector<HTMLElement>(HANDLE)!
      const { hx } = await beginDrag(handle)
      const { top, bottom } = scroller.getBoundingClientRect()
      // Hold inside the edge threshold; dnd-kit keeps scrolling per frame.
      const y = edge === 'top' ? top + 8 : bottom - 8
      firePointer('pointermove', document, hx, y)
      const travelled = () =>
        (scroller.scrollTop - start) * (edge === 'top' ? -1 : 1)
      try {
        await expect.poll(travelled, { timeout: 2000 }).toBeGreaterThan(100)
      } finally {
        firePointer('pointerup', document, hx, y)
      }
      await nextFrame()
    },
  )

  test.each(['down', 'up'] as const)(
    'D13: a row reorders correctly after a vertical scroll, dragged %s',
    async direction => {
      const container = await renderRowDragging()
      const scroller = scrollerOf(container)

      scroller.scrollTop = 900
      await settleScroll()
      const preScroll = scroller.scrollTop
      expect(preScroll).toBeGreaterThan(300)

      // Mid-container rows (no edge → no auto-scroll): the reorder is what moves.
      const middle = midRows(container)
      expect(middle.length).toBeGreaterThan(2)
      const [source, target] =
        direction === 'down' ? [middle[0], middle[2]] : [middle[2], middle[0]]
      const sourceId = source.getAttribute('data-row-id')
      const targetId = target.getAttribute('data-row-id')

      // Порядок по data-row-id: строка встаёт ровно на место цели, соседи — в прежнем порядке.
      // Только участок между ними: по краям окно виртуализации меняется само.
      const before = rowIdOrder(container)
      const ends = [before.indexOf(sourceId), before.indexOf(targetId)]
      const between = before.slice(Math.min(...ends), Math.max(...ends) + 1)
      const others = between.filter(id => id !== sourceId)
      const expected =
        ends[0] < ends[1] ? [...others, sourceId] : [sourceId, ...others]
      const placed = () => {
        const after = rowIdOrder(container)
        const from = after.indexOf(expected[0])
        return after.slice(from, from + expected.length)
      }
      await dragRowOnto(source, target)
      scroller.scrollTop = preScroll

      await expect.poll(placed).toEqual(expected)
    },
  )

  test('D14: dragging near the right edge never scrolls horizontally', async () => {
    const container = await renderRowDragging()
    const scroller = scrollerOf(container)

    scroller.scrollLeft = 0
    scroller.scrollTop = 0
    await nextFrame()
    const handle = sortedRows(container)[0].querySelector<HTMLElement>(HANDLE)!
    const { hx, hy } = await beginDrag(handle)
    const cr = scroller.getBoundingClientRect()
    // Near the right edge but vertically centred (outside the vertical threshold).
    firePointer(
      'pointermove',
      document,
      cr.right - cr.width * 0.03,
      cr.top + cr.height / 2,
    )
    for (let i = 0; i < 40; i++) {
      // eslint-disable-next-line no-await-in-loop
      await nextFrame()
    }
    try {
      expect(scroller.scrollLeft).toBe(0)
    } finally {
      firePointer('pointerup', document, hx, hy)
    }
    await nextFrame()
  })
})

// --- Nested rows (subrows) ----------------------------------------------------
// Вложенный drag реализован в reducer'е (splice по subRows/parentRow, depth), но
// каноническая RowDragging-история плоская — здесь он проверяется на вложенном моке.
// Раскрытое дерево мока: item-id-0 (root) → [item-id-0-0 → item-id-0-0-0,
// item-id-0-1, item-id-0-2], затем item-id-1. Проверка по стабильному data-row-id.

describe('Row Dragging — nested rows (subrows)', () => {
  async function renderNested() {
    const { container } = await render(
      <composed.RowDraggingPlayground
        dataNesting="nested"
        enableRowExpanding
        initialExpanded
      />,
    )
    await expect
      .poll(() => container.querySelectorAll(ROW).length)
      .toBeGreaterThan(2)
    return container
  }
  const rowById = (container: HTMLElement, id: string) =>
    container.querySelector<HTMLElement>(`[data-row-id="${id}"]`)!

  test('DN1: expanded tree renders its subrows (nested drag has targets)', async () => {
    const container = await renderNested()
    const ids = rowIdOrder(container)
    // Родитель и обе его субстроки присутствуют одновременно.
    expect(ids).toContain('item-id-0')
    expect(ids).toContain('item-id-0-1')
    expect(ids).toContain('item-id-0-2')
  })

  test('DN2: a subrow reorders among its siblings, losing no row', async () => {
    const container = await renderNested()

    const before = rowIdOrder(container)
    // item-id-0-1 и item-id-0-2 — сиблинги-субстроки под item-id-0.
    expect(before.indexOf('item-id-0-1')).toBeLessThan(
      before.indexOf('item-id-0-2'),
    )

    await dragRowOnto(
      rowById(container, 'item-id-0-1'),
      rowById(container, 'item-id-0-2'),
    )

    // Честно по data-row-id: субстрока реально ушла за сиблинга, и ни одна строка
    // дерева не пропала.
    await expect
      .poll(() => {
        const after = rowIdOrder(container)
        return (
          movedBelow(container, 'item-id-0-1', 'item-id-0-2') &&
          before.every(id => after.includes(id))
        )
      })
      .toBe(true)
  })
})

// Дерево истории «Tree lines», раскрытое целиком (`initialExpanded: true`):
// группы node-0…node-3 с детьми node-<n>-0…2. Перетаскивание — настоящей мышью (TQ3).

describe('Row Dragging — group in a fully expanded tree', () => {
  const renderExpanded = async () => {
    const screen = await render(
      <composed.RowDraggingTreeLines
        containerHeight={760}
        height={700}
        maxHeight={700}
      />,
    )
    await expect.poll(() => drop.rowById('node-2-0')).not.toBeNull()
    return screen
  }
  const shown = (...ids: string[]) =>
    ids.filter(id => drop.rowById(id) !== null)

  test('D40: взятая группа сворачивается одна и при раскрытом всём — остальные группы раскрыты; после отмены и после броска раскрыты все', async () => {
    let screen = await renderExpanded()
    try {
      // Отмена — Escape.
      await drop.dragOver('node-1', 'node-2', 0)
      await expect.poll(() => drop.rowById('node-1-0')).toBeNull()
      expect(shown('node-0-0', 'node-2-0'), 'во время сессии').toEqual([
        'node-0-0',
        'node-2-0',
      ])
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => drop.slot()).toBeNull()
      await expect.poll(() => drop.rowById('node-1-0')).not.toBeNull()
      expect(shown('node-0-0', 'node-2-0'), 'после отмены').toEqual([
        'node-0-0',
        'node-2-0',
      ])
      await drop.pointer.realMouseUp()
      await settleRowMotion()
      await screen.unmount()

      // Бросок — группа встаёт между плоскими корнями.
      screen = await renderExpanded()
      const dragged = await drop.dragOver('node-1', 'row-0', 0)
      await expect.poll(() => drop.rowById('node-1-0')).toBeNull()
      expect(shown('node-0-0', 'node-2-0'), 'во время сессии').toEqual([
        'node-0-0',
        'node-2-0',
      ])
      await drop.settleSlotAfter('row-0', dragged.at)
      await drop.release()
      const order = drop.rowsInOrder().map(row => row.dataset.rowId)
      expect(order.indexOf('node-1'), 'место броска').toBe(
        order.indexOf('row-0') + 1,
      )
      await expect.poll(() => drop.rowById('node-1-0')).not.toBeNull()
      expect(shown('node-0-0', 'node-2-0'), 'после броска').toEqual([
        'node-0-0',
        'node-2-0',
      ])
    } finally {
      await drop.pointer.realMouseUp()
      await screen.unmount()
    }
  })
})

test('PlayArgs applies only updates for its own story', async () => {
  ensureStoryChannel()
  const { container } = await render(
    <PlayArgs storyId="drag">
      {updates => <output>{String(updates.enableRowDragging ?? false)}</output>}
    </PlayArgs>,
  )
  const emit = (storyId: string, value: boolean) =>
    addons
      .getChannel()
      .emit(PLAY_ARGS, { storyId, updatedArgs: { enableRowDragging: value } })
  expect(container.textContent).toBe('false')
  emit('drag', true)
  await expect.poll(() => container.textContent).toBe('true')
  emit('other', false)
  await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
  expect(container.textContent).toBe('true')
})
