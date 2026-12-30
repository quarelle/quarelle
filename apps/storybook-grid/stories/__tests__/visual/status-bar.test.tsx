import { useEffect, useRef } from 'react'
import { statusSummaryLabels } from '../../../../../libs/plugins/features/status-summary/src/labels'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import { nextFrame } from './core-helpers'
import { Stories, getScroller } from '../helpers'
import { composed, selectedCountArgs } from '../stories'
import { tableLabels } from '../labels'
import { rowSelectionLabels } from '../../../../../libs/plugins/features/row-selection/src/labels'
import { StatusSummaryTable } from '../../demos/StatusSummaryTable'
import { defaultSummaryOrder } from '../../../../../libs/plugins/features/status-summary/src/preview'
import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnVisibility, statusSummary } from '@quarelle/plugins'

// Нижняя панель грида (ADR 0038, SB1–SB4, SB6, SB15). Каждый тест — одно требование,
// назван по его ID. Состояние читается из DOM-контракта (data-*) и вычисленных
// стилей, а не из хешированных классов CSS-модулей. SB5 — модульный
// (`libs/grid/engine/test/statusBar.test.ts`).

const GRID = {
  containerHeight: 600,
  height: 500,
  columnCount: 12,
  dataCount: 60,
}

const statusBar = () =>
  document.querySelector<HTMLElement>('[data-testid="data-grid-status-bar"]')
const side = (align: 'start' | 'end') =>
  statusBar()!.querySelector<HTMLElement>(`[data-align="${align}"]`)!
const byTestId = (id: string) =>
  document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
const frame = () => getScroller().parentElement!
const rect = (el: Element) => el.getBoundingClientRect()
const read = (el: Element, prop: string) =>
  getComputedStyle(el).getPropertyValue(prop).trim()

/** Значение токена, разрешённое внутри рамки грида (там объявлена тема). */
const resolveToken = (token: string, prop = 'background-color') => {
  const probe = document.createElement('div')
  probe.style.setProperty(prop, `var(${token})`)
  frame().appendChild(probe)
  const value = getComputedStyle(probe).getPropertyValue(prop)
  probe.remove()
  return value
}

const renderStatusBar = (extra: { enableFooter?: boolean } = {}) =>
  render(<Stories.StatusBarPlayground {...GRID} {...extra} />)

describe('Status bar', () => {
  test('pinned cells stay aligned at the horizontal end as search removes and restores vertical overflow', async () => {
    const screen = await render(<StatusSummaryTable />)
    const viewport = getScroller()
    const search = screen.getByRole('searchbox')
    const overflows = () => viewport.scrollHeight > viewport.clientHeight
    await expect.poll(overflows).toBe(true)
    viewport.scrollLeft = viewport.scrollWidth
    await expect.poll(() => viewport.scrollLeft).toBeGreaterThan(0)

    const cell = (row: string) =>
      viewport.querySelector(
        `[data-row-id="${row}"] [data-column-id="countries"]`,
      )
    let frameId = 0
    let largestOffset = 0
    await expect.poll(() => cell('AR')).toBeTruthy()
    const initialLeft = rect(cell('AR')!).left
    const initialScroll = viewport.scrollLeft
    const sample = () => {
      const pinned = cell('CA')
      const ordinary = cell('AR')
      if (pinned && ordinary)
        largestOffset = Math.max(
          largestOffset,
          Math.abs(rect(pinned).left - initialLeft),
          Math.abs(rect(ordinary).left - initialLeft),
          Math.abs(viewport.scrollLeft - initialScroll),
        )
      frameId = requestAnimationFrame(sample)
    }
    try {
      sample()
      for (const query of ['Americas', '']) {
        await search.fill(query)
        await expect.poll(overflows).toBe(query === '')
        await new Promise(requestAnimationFrame)
        expect(cell('CA')).toBeTruthy()
        expect(cell('AR')).toBeTruthy()
        expect(largestOffset).toBeLessThan(1)
      }
    } finally {
      cancelAnimationFrame(frameId)
    }
  })
  test('VW29: the record count opens its active sources and each can be cleared independently', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    const count = screen
      .getByRole('dialog')
      .getByRole('button', { name: /^Records in table/ })
    const search = screen.getByRole('searchbox')
    const clearQuery = screen.getByRole('button', {
      name: 'Clear search',
      exact: true,
    })
    const settings = screen.getByTestId('view-settings-popover')
    const openFromCount = async () => {
      await userEvent.click(summary)
      await userEvent.click(count)
    }

    await userEvent.click(summary)
    await expect.element(count.getByText('9', { exact: true })).toBeVisible()
    await expect.element(count.getByText('Some are hidden')).toBeVisible()
    await userEvent.click(count)
    await expect.element(settings.getByText('Table search: “a”')).toBeVisible()
    await userEvent.click(
      settings.getByRole('button', { name: 'Clear search' }),
    )
    await expect.element(search).toHaveValue('')
    await expect
      .element(settings.getByTestId('view-settings-hidden'))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')

    await openFromCount()
    await expect
      .element(settings.getByTestId('view-settings-hidden'))
      .toBeVisible()
    await expect
      .element(settings.getByText(/Table search/))
      .not.toBeInTheDocument()
    await userEvent.click(settings.getByTestId('view-settings-remove'))
    await userEvent.keyboard('{Escape}')

    await search.fill('Canada')
    await openFromCount()
    await expect.element(search).toHaveFocus()
    await expect.element(search).toHaveValue('Canada')
    await userEvent.click(clearQuery)
    await expect.element(summary).toHaveAccessibleName(/Records in table: 68/)
    await userEvent.click(summary)
    await expect
      .element(screen.getByText('Records in table', { exact: true }))
      .toBeVisible()
    await expect.element(count).not.toBeInTheDocument()
  })
  test('the selection summary counts matches and restores the selection after clearing search', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    const search = screen.getByRole('searchbox')
    for (const [query, visible] of [
      ['Argentina', 1],
      ['Canada', 0],
      ['', 2],
    ] as const) {
      await search.fill(query)
      await expect.element(search).toHaveValue(query)
      await expect
        .element(summary)
        .toHaveAccessibleName(new RegExp('Selected rows: ' + visible))
      await userEvent.click(summary)
      const selected = screen.getByRole('dialog').getByText(/^Selected rows/)
      await expect.element(selected).toBeVisible()
      const item = selected
        .element()
        .closest('[data-popup-item-label]')!.parentElement!
      expect(item.querySelector('[data-popup-nav-value]')?.textContent).toBe(
        String(visible),
      )
      expect(item.querySelector('[data-popup-item-caption]')?.textContent).toBe(
        visible < 2 ? 'Some are hidden' : undefined,
      )
      await userEvent.keyboard('{Escape}')
      // Closing the dialog restores focus. A fill during that transition can be lost.
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument()
      await expect.element(summary).toHaveFocus()
    }
  })
  test('WNAV1: the column count opens Columns and recovers focus on Escape', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    await userEvent.click(summary)
    await userEvent.click(
      screen.getByRole('button', { name: /^Columns in table/ }),
    )
    await expect
      .element(screen.getByTestId('column-visibility-menu'))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(summary).toHaveFocus()
  })
  test('WNAV5: the open state follows the settings trigger across levels', async () => {
    const screen = await render(<StatusSummaryTable />)
    const summary = screen.getByRole('button', { name: /Table status/ })
    const settings = screen.getByTestId('view-settings-button')
    await expect.element(settings).toBeVisible()
    const background = () =>
      getComputedStyle(settings.element()).backgroundColor
    const resting = background()
    await userEvent.click(summary)
    await userEvent.click(
      screen.getByRole('button', { name: /^Columns in table/ }),
    )
    await expect
      .element(screen.getByTestId('column-visibility-menu'))
      .toBeVisible()
    await expect.element(summary).not.toHaveAttribute('data-popup-open')
    await expect.element(settings).toHaveAttribute('data-popup-open')
    await expect.element(settings).toHaveAttribute('aria-expanded', 'true')
    await expect.poll(background).not.toBe(resting)
    await userEvent.click(
      document.querySelector<HTMLElement>('[data-popup-level-back]')!,
    )
    await expect
      .poll(() => document.querySelector('[data-view-settings-sections]'))
      .toBeTruthy()
    await expect.element(settings).toHaveAttribute('data-popup-open')
    await userEvent.keyboard('{Escape}')
    await expect.element(settings).not.toHaveAttribute('data-popup-open')
    await expect.poll(background).toBe(resting)
    await expect.element(summary).toHaveFocus()
  })
  test.each([false, true])(
    'custom Columns returns focus to the summary (failure %s)',
    async failure => {
      function Fixture() {
        const table = useCreateTable({
          columns: [
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'id', header: 'ID' },
          ],
          data: [{ name: 'Example', id: '1' }],
          getRowId: row => row.id,
          enableToolbar: false,
          plugins: [columnVisibility(), statusSummary({})],
        })
        const input = useRef<HTMLInputElement>(null)
        const origin = useRef<HTMLElement | null>(null)
        useEffect(
          () =>
            table.navigation.register('settings', {
              canOpen: target =>
                target.widget === 'settings' && target.section === 'columns',
              async open(_, source) {
                if (failure) return 'failed'
                origin.current = source.returnFocus ?? source.origin
                input.current?.focus()
                return 'opened'
              },
            }),
          [table],
        )
        return (
          <>
            <input
              aria-label="Custom columns"
              ref={input}
              onKeyDown={event => {
                if (event.key === 'Escape') origin.current?.focus()
              }}
            />
            <DataGrid table={table} height={400} />
          </>
        )
      }
      const screen = await render(<Fixture />)
      const summary = screen.getByRole('button', { name: /Table status/ })
      await userEvent.click(summary)
      await userEvent.click(
        screen.getByRole('button', { name: /^Columns in table/ }),
      )
      if (!failure) {
        await expect
          .element(screen.getByRole('textbox', { name: 'Custom columns' }))
          .toHaveFocus()
        await userEvent.keyboard('{Escape}')
      }
      await expect.element(summary).toHaveFocus()
    },
  )
  test('WNAV4: an external button opens Columns and recovers focus on Escape', async () => {
    function Fixture() {
      const table = useCreateTable({
        columns: [{ accessorKey: 'name', header: 'Name' }],
        data: [{ name: 'Example' }],
        getRowId: row => row.name,
        plugins: [columnVisibility()],
      })
      return (
        <>
          <button
            type="button"
            onClick={event =>
              void table.navigation.open(
                { widget: 'settings', section: 'columns' },
                { origin: event.currentTarget },
              )
            }
          >
            Configure columns
          </button>
          <DataGrid table={table} />
        </>
      )
    }
    const screen = await render(<Fixture />)
    const external = screen.getByRole('button', { name: 'Configure columns' })
    await userEvent.click(external)
    await expect
      .element(screen.getByTestId('column-visibility-menu'))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(external).toHaveFocus()
  })
  test('changing the preview limit updates the button and keeps all active indicators', async () => {
    const loops: string[] = []
    const onError = (event: ErrorEvent) => {
      if (event.message.includes('ResizeObserver loop'))
        loops.push(event.message)
    }
    window.addEventListener('error', onError)
    try {
      const ids = defaultSummaryOrder
      const story = (limit: number) => (
        <div style={{ width: 412 }}>
          <StatusSummaryTable preview={ids} maxPreview={limit} />
        </div>
      )
      const screen = await render(story(0))
      const trigger = screen.getByRole('button', {
        name: statusSummaryLabels(tableLabels).title,
        exact: true,
      })
      await userEvent.click(trigger)
      const labels = () =>
        [
          ...document.querySelectorAll(
            '[role="dialog"] [data-popup-scroller] [data-popup-item-label]',
          ),
        ].map(el => el.firstChild!.textContent!)
      await expect.poll(() => labels().length).toBe(5)
      const entries = labels()
      expect(statusBar()!.dataset.statusBarLayout).toBe('full')
      await screen.rerender(story(ids.length))
      await expect
        .poll(() => statusBar()!.dataset.statusBarLayout)
        .toBe('compact')
      await expect
        .poll(() => {
          const preview = statusBar()!.querySelector('button')!.textContent!
          return entries.every(entry => preview.includes(entry))
        })
        .toBe(true)
      await screen.rerender(story(0))
      await expect.element(trigger).toBeVisible()
      expect(labels()).toEqual(entries)
      await nextFrame()
      await nextFrame()
      expect(loops).toEqual([])
    } finally {
      window.removeEventListener('error', onError)
    }
  })
  test('SB1: with a statusBarSlot the panel renders below the table; without slots — none', async () => {
    const plain = await render(<Stories.DataGridPlayground {...GRID} />)
    expect(statusBar()).toBeNull()
    await plain.unmount()

    await renderStatusBar()
    const bar = statusBar()!
    expect(rect(bar).top).toBeGreaterThanOrEqual(
      rect(getScroller()).bottom - 0.5,
    )
    expect(rect(bar).bottom).toBeCloseTo(
      rect(frame()).bottom - parseFloat(read(frame(), 'border-bottom-width')),
      0,
    )
  })

  test('SB2: the panel is outside the scroll container — scrolling on both axes does not move it', async () => {
    await renderStatusBar()
    const before = rect(statusBar()!)
    const scroller = getScroller()
    scroller.scrollTo({ top: 400, left: 300 })
    await expect.poll(() => scroller.scrollTop).toBeGreaterThan(0)
    expect(scroller.scrollLeft).toBeGreaterThan(0)
    const after = rect(statusBar()!)
    expect([after.top, after.left, after.width]).toEqual([
      before.top,
      before.left,
      before.width,
    ])
    expect(scroller.contains(statusBar())).toBe(false)
  })

  test('SB3: one line separates the panel from the table; under the column footer it is not doubled', async () => {
    await renderStatusBar({ enableFooter: true })
    const bar = statusBar()!
    expect(read(bar, 'border-top-width')).toBe('1px')
    expect(read(bar, 'border-top-color')).toBe(
      resolveToken('--qrl-comp-status-bar-divider-color'),
    )
    const footer = document.querySelector<HTMLElement>('.data-grid__footer')!
    expect(read(footer, 'border-bottom-width')).toBe('0px')
    // Между футером и панелью — только горизонтальная полоса прокрутки, если она видима
    // (Windows, WebKit); без полосы футер стоит вплотную.
    const scroller = getScroller()
    const scrollbar =
      scroller.offsetHeight -
      scroller.clientHeight -
      parseFloat(read(scroller, 'border-top-width')) -
      parseFloat(read(scroller, 'border-bottom-width'))
    expect(rect(footer).bottom + scrollbar).toBeCloseTo(rect(bar).top, 0)
  })

  test("SB4: align 'start' slots are pushed left, 'end' — right; within a side they follow order", async () => {
    await renderStatusBar()
    const bar = rect(statusBar()!)
    const padding = parseFloat(read(statusBar()!, 'padding-left'))
    expect(rect(byTestId('status-bar-demo-rows')).left).toBeCloseTo(
      bar.left + padding,
      0,
    )
    expect(rect(byTestId('status-bar-demo-last')).right).toBeCloseTo(
      bar.right - padding,
      0,
    )
    expect(
      [...side('end').querySelectorAll('[data-testid]')].map(
        el => (el as HTMLElement).dataset.testid,
      ),
    ).toEqual(['status-bar-demo-first', 'status-bar-demo-last'])
  })

  test('SB6: height, paddings and background come from --qrl-comp-status-bar-* tokens', async () => {
    await renderStatusBar()
    const bar = statusBar()!
    expect(read(bar, 'height')).toBe(
      resolveToken('--qrl-comp-status-bar-height', 'height'),
    )
    expect(read(bar, 'padding-left')).toBe(
      resolveToken('--qrl-comp-status-bar-padding-x', 'padding-left'),
    )
    expect(read(bar, 'background-color')).toBe(
      resolveToken('--qrl-comp-status-bar-bg'),
    )

    bar.style.setProperty('--qrl-comp-status-bar-height', '60px')
    expect(read(bar, 'height')).toBe('60px')
    bar.style.removeProperty('--qrl-comp-status-bar-height')
  })

  test('SB15: the selected count and the pagination share one text size — --qrl-comp-status-bar-font-size, the cell size by default', async () => {
    const { container } = await render(
      <composed.StatusBarPlayground {...selectedCountArgs} {...GRID} />,
    )
    const checkbox = () =>
      container.querySelector<HTMLElement>(
        '[data-row-id] input[type="checkbox"], [data-row-id] [role="checkbox"]',
      )
    await expect.poll(checkbox).not.toBeNull()
    await userEvent.click(checkbox()!)
    const count = () =>
      statusBar()?.querySelector<HTMLElement>('[data-status-count]')
    await expect
      .poll(() => count()?.textContent)
      .toBe(rowSelectionLabels(tableLabels).selectedRows(1))
    const range = byTestId('pagination-range')
    const size = resolveToken('--qrl-comp-status-bar-font-size', 'font-size')
    expect(size).toBe(resolveToken('--qrl-comp-cell-font-size', 'font-size'))
    expect(read(count()!, 'font-size')).toBe(size)
    expect(read(range, 'font-size')).toBe(size)

    const bar = statusBar()!
    bar.style.setProperty('--qrl-comp-status-bar-font-size', '15px')
    expect(read(count()!, 'font-size')).toBe('15px')
    expect(read(range, 'font-size')).toBe('15px')
    bar.style.removeProperty('--qrl-comp-status-bar-font-size')
  })
})
