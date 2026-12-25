import { test, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  quickSearch,
  quickSearchModel,
  rowSelection,
  columnFiltering,
  dataExport,
  QuickSearch,
  FilteredRowsCount,
  SelectedRowsCount,
  ExportButton,
  Pagination,
  LoadedRowsCount,
  BackToStartButton,
  BackToTopButton,
  StatusSummaryButton,
  UnsavedChangesButton,
  backToTop,
  pagination,
  statusSummary,
  unsavedChanges,
} from '@quarelle/plugins'
import { Stories, getScroller } from '../helpers'

const columns = [{ id: 'name', accessorKey: 'name', header: 'Name' }]
const data = [{ name: 'Ada' }, { name: 'Grace' }]
const byId = (id: string) =>
  document.querySelector<HTMLElement>('[data-testid="' + id + '"]')

const longRows = Array.from({ length: 100 }, (_, i) => ({ name: String(i) }))
const wide = [{ ...columns[0]!, size: 900 }]
function ManualTools() {
  return (
    <div data-testid="manual-tools">
      <UnsavedChangesButton />
    </div>
  )
}
function ManualStatus() {
  return (
    <div data-testid="manual-controls">
      <span data-testid="summary-owner">
        <StatusSummaryButton />
      </span>
      <BackToStartButton />
      <BackToTopButton />
    </div>
  )
}
function ManualGrid({ enabled }: { enabled: boolean }) {
  const table = useCreateTable({
    columns: wide,
    data: longRows,
    getRowId: row => row.name,
    plugins: [
      columnFiltering(),
      unsavedChanges({ enabled }),
      pagination({ initialPageSize: 50 }),
      statusSummary({ enabled }),
      backToTop({ enabled, threshold: 1, horizontalThreshold: 1 }),
    ],
  })
  return (
    <div style={{ width: 420 }}>
      <DataGrid
        table={table}
        height={300}
        toolbar={ManualTools}
        statusBar={ManualStatus}
      />
    </div>
  )
}

test('manual draft and summary buttons open one panel and follow plugin availability', async () => {
  const screen = await render(<ManualGrid enabled />)
  const summary = () => byId('summary-owner')?.querySelector('button')
  await expect.poll(() => !!summary()).toBe(true)
  expect(byId('manual-tools')?.contains(byId('unsaved-changes-button'))).toBe(
    true,
  )
  await userEvent.click(byId('unsaved-changes-button')!)
  await expect.poll(() => !!byId('unsaved-changes')).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => byId('unsaved-changes')).toBeNull()
  await userEvent.click(summary()!)
  await expect.poll(() => summary()?.getAttribute('aria-expanded')).toBe('true')
  await userEvent.keyboard('{Escape}')
  await expect
    .poll(() => summary()?.getAttribute('aria-expanded'))
    .toBe('false')
  await screen.rerender(<ManualGrid enabled={false} />)
  await expect.poll(() => byId('unsaved-changes-button')).toBeNull()
  expect(summary()).toBeFalsy()
  expect(byId('back-to-top')).toBeNull()
  expect(byId('back-to-start')).toBeNull()
  await screen.rerender(<ManualGrid enabled />)
  for (const id of ['unsaved-changes-button', 'back-to-top', 'back-to-start'])
    await expect
      .poll(
        () => document.querySelectorAll('[data-testid="' + id + '"]').length,
      )
      .toBe(1)
  expect(byId('summary-owner')?.querySelectorAll('button')).toHaveLength(1)
})

test('manual scroll buttons move only their own axis', async () => {
  await render(<ManualGrid enabled />)
  const scroller = getScroller()
  const position = () => [scroller.scrollLeft, scroller.scrollTop]
  for (const id of ['back-to-start', 'back-to-top']) {
    scroller.scrollTo(200, 200)
    await expect.poll(() => !!byId(id)?.matches(':enabled')).toBe(true)
    expect(byId('manual-controls')?.contains(byId(id))).toBe(true)
    const [left, top] = position()
    expect(left).toBeGreaterThan(0)
    expect(top).toBeGreaterThan(0)
    await userEvent.click(byId(id)!)
    await expect
      .poll(position)
      .toEqual(id === 'back-to-start' ? [0, top] : [left, 0])
  }
})

test('switching one panel preserves the other panel and restores automatic controls once', async () => {
  const plugins = [
    quickSearch({ debounceMs: 0 }),
    rowSelection({ selectedCount: true }),
  ]
  function Search() {
    return (
      <div data-testid="manual-search">
        <QuickSearch />
      </div>
    )
  }
  function Status() {
    return (
      <div data-testid="manual-status">
        <SelectedRowsCount />
      </div>
    )
  }
  function Grid({ top, bottom }: { top?: boolean; bottom?: boolean }) {
    const table = useCreateTable({
      columns,
      data,
      plugins,
      getRowId: row => row.name,
    })
    return (
      <DataGrid
        table={table}
        height={300}
        toolbar={top ? Search : undefined}
        statusBar={bottom ? Status : undefined}
      />
    )
  }
  const screen = await render(<Grid />)
  const search = () =>
    document.querySelectorAll<HTMLInputElement>('[data-testid="quick-search"]')
  await expect.poll(() => search().length).toBe(1)
  await userEvent.fill(search()[0]!, 'Ada')
  await expect
    .poll(() => getScroller().querySelectorAll('.data-grid__body-row').length)
    .toBe(1)
  const automatic = byId('data-grid-status-bar')
  expect(automatic).not.toBeNull()
  await screen.rerender(<Grid top />)
  expect(byId('data-grid-status-bar')).toBe(automatic)
  expect(byId('manual-search')?.contains(search()[0]!)).toBe(true)
  expect(search()).toHaveLength(1)
  const input = search()[0]!
  expect(input.value).toBe('Ada')
  await screen.rerender(<Grid top bottom />)
  expect(search()[0]).toBe(input)
  expect(byId('data-grid-status-bar')).toBeNull()
  expect(byId('manual-status')?.contains(byId('selected-rows-count'))).toBe(
    true,
  )
  await screen.rerender(<Grid />)
  await expect.poll(() => search().length).toBe(1)
  expect(search()[0]!.value).toBe('Ada')
  expect(byId('manual-search')).toBeNull()
  expect(byId('manual-status')).toBeNull()
  expect(byId('data-grid-status-bar')).not.toBeNull()
  expect(
    document.querySelectorAll('[data-testid="selected-rows-count"]'),
  ).toHaveLength(1)
})

test('custom status layout can page, filter and select without automatic counts', async () => {
  await render(<Stories.StatusBarComposition />)
  await expect.poll(() => byId('pagination-range')).not.toBeNull()
  expect(byId('data-grid-status-bar')).toBeNull()
  expect(byId('selected-rows-count')).not.toBeNull()
  const range = byId('pagination-range')!.textContent
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('[data-page-action=next]')!,
  )
  await expect.poll(() => byId('pagination-range')!.textContent).not.toBe(range)
  await userEvent.fill(byId('quick-search')!, 'Alice')
  await expect.poll(() => !!byId('filtered-rows-count')).toBe(true)
  const checkbox = getScroller().querySelector<HTMLElement>(
    '.data-grid__body-row [role=checkbox],.data-grid__body-row input[type=checkbox]',
  )!
  await userEvent.click(checkbox)
  await expect
    .poll(() => byId('selected-rows-count')?.textContent)
    .toContain('1')
})

function Manual() {
  return (
    <section aria-label="Custom panel">
      <QuickSearch />
      <ExportButton />
      <FilteredRowsCount />
      <SelectedRowsCount />
      <Pagination />
      <LoadedRowsCount />
    </section>
  )
}

test('plain application layout uses native tab order, shared filtering and reactive plugin availability', async () => {
  function Grid() {
    const [enabled, setEnabled] = useState(true)
    const table = useCreateTable({
      columns,
      data,
      getRowId: row => row.name,
      plugins: [
        quickSearch({ toolbar: false, debounceMs: 0 }),
        columnFiltering(),
        rowSelection({ enabled }),
        dataExport({ toolbar: false }),
      ],
    })
    return (
      <>
        <button onClick={() => setEnabled(!enabled)}>Toggle</button>
        <DataGrid table={table} height={300} toolbar={Manual} />
      </>
    )
  }
  await render(<Grid />)
  expect(document.querySelector('[role=toolbar]')).toBeNull()
  expect(byId('data-grid-status-bar')).toBeNull()
  expect(byId('selected-rows-count')).not.toBeNull()
  expect(byId('pagination')).toBeNull()
  expect(byId('loaded-rows-count')).toBeNull()
  expect(byId('export-button')!.tabIndex).toBe(0)
  const input = byId('quick-search')!
  await userEvent.fill(input, 'Ada')
  await expect
    .poll(
      () =>
        document.querySelectorAll('[data-testid=filtered-rows-count]').length,
    )
    .toBe(1)
  await userEvent.click(byId('quick-search-clear')!)
  await expect.poll(() => byId('filtered-rows-count')).toBeNull()
  const toggle = document.querySelector<HTMLButtonElement>('button')!
  await userEvent.click(toggle)
  await expect.poll(() => byId('selected-rows-count')).toBeNull()
  await userEvent.click(toggle)
  await expect.poll(() => !!byId('selected-rows-count')).toBe(true)
})
test('a model alone does not publish an interface and enableStatusBar takes precedence', async () => {
  function Grid({ enabled }: { enabled: boolean }) {
    const table = useCreateTable({
      columns,
      data,
      getRowId: row => row.name,
      enableStatusBar: enabled,
      plugins: [quickSearchModel()],
    })
    return <DataGrid table={table} height={300} statusBar={Manual} />
  }
  const screen = await render(<Grid enabled />)
  expect(
    document.querySelector('section[aria-label="Custom panel"]')!
      .childElementCount,
  ).toBe(0)
  await screen.rerender(<Grid enabled={false} />)
  expect(
    document.querySelector('section[aria-label="Custom panel"]'),
  ).toBeNull()
})
