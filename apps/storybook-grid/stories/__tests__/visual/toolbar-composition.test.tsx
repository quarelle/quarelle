import { Stories, getScroller } from '../helpers'
import { test, expect, onTestFinished } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  DataGrid,
  Toolbar,
  ViewSettingsButton,
  useCreateTable,
} from '@quarelle/core'
import {
  quickSearch,
  dataExport,
  editHistory,
  QuickSearch,
  ExportButton,
  HistoryButton,
  RedoButton,
  UndoButton,
  FailureLogButton,
} from '@quarelle/plugins'

const data = [{ name: 'Ada' }, { name: 'Grace' }]
const columns = [{ id: 'name', accessorKey: 'name', header: 'Name' }]
const plugins = [
  quickSearch({ debounceMs: 0, toolbar: false }),
  dataExport({ toolbar: false }),
  editHistory({ toolbar: false, historyPanel: false }),
]
function Layout() {
  return (
    <Toolbar>
      <Toolbar.Group>
        <ExportButton />
        <RedoButton />
        <UndoButton />
        <HistoryButton />
      </Toolbar.Group>
      <Toolbar.Separator />
      <QuickSearch />
      <ViewSettingsButton />
      <FailureLogButton />
    </Toolbar>
  )
}
function Plain() {
  return (
    <Toolbar>
      <Toolbar.Button>First</Toolbar.Button>
      <Toolbar.Input aria-label="Find" defaultValue="abc" />
      <Toolbar.Link href="#last">Last</Toolbar.Link>
    </Toolbar>
  )
}
function Grid({ custom = Layout, disabled = false, empty = false }) {
  const table = useCreateTable({
    data,
    columns,
    getRowId: row => row.name,
    plugins: empty ? [] : plugins,
    enableToolbar: disabled ? false : undefined,
  })
  return <DataGrid table={table} height={300} toolbar={custom} />
}
const byId = (id: string) =>
  document.querySelector<HTMLElement>('[data-testid="' + id + '"]')
test('custom layout uses registered controls once, in JSX order, and runs search', async () => {
  await render(<Grid />)
  await expect.poll(() => !!byId('quick-search')).toBe(true)
  const ids = [
    'export-button',
    'redo-button',
    'undo-button',
    'edit-history-button',
    'quick-search',
    'view-settings-button',
  ]
  const items = Array.from(
    document.querySelectorAll('[role=toolbar] [data-testid]'),
    n => n.getAttribute('data-testid')!,
  )
  expect(items.filter(id => ids.includes(id))).toEqual(ids)
  const field = byId('quick-search') as HTMLInputElement
  await userEvent.fill(field, 'Ada')
  await expect
    .poll(() => document.body.textContent?.includes('Grace'))
    .toBe(false)
  await userEvent.click(byId('quick-search-clear')!)
  await expect
    .poll(() => document.body.textContent?.includes('Grace'))
    .toBe(true)
})
test('custom toolbar works without plugins and leaves text editing keys to the input', async () => {
  await render(<Grid custom={Plain} empty />)
  const input = () =>
    document.querySelector<HTMLInputElement>('[role=toolbar] input')
  await expect.poll(() => !!input()).toBe(true)
  const field = input()!
  field.focus()
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(field)
  expect(field.selectionStart).toBe(0)
  await userEvent.keyboard('{End}')
  expect(field.selectionStart).toBe(3)
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement?.textContent).toBe('Last')
  await userEvent.keyboard('{Home}')
  expect(document.activeElement?.textContent).toBe('First')
})
test('enableToolbar false suppresses a custom toolbar', async () => {
  await render(<Grid disabled />)
  expect(document.querySelector('[role=toolbar]')).toBeNull()
})

test('settings expose an active search when the custom layout omits its field', async () => {
  function Settings() {
    return (
      <Toolbar>
        <ViewSettingsButton />
      </Toolbar>
    )
  }
  function Filtered() {
    const table = useCreateTable({
      data,
      columns,
      getRowId: row => row.name,
      plugins: [quickSearch({ initialGlobalFilter: 'Ada' })],
    })
    return <DataGrid table={table} height={300} toolbar={Settings} />
  }
  await render(<Filtered />)
  await expect.poll(() => !!byId('view-settings-button')).toBe(true)
  expect(byId('quick-search')).toBeNull()
  await userEvent.click(byId('view-settings-button')!)
  await expect
    .poll(
      () => !!document.querySelector('[data-view-settings-section="search"]'),
    )
    .toBe(true)
})

test('Custom layout story places the search after export and settings', async () => {
  await render(<Stories.ToolbarComposition />)
  await expect.poll(() => !!byId('quick-search')).toBe(true)
  const field = byId('quick-search')!
  expect(
    byId('view-settings-button')!.getBoundingClientRect().right,
  ).toBeLessThanOrEqual(byId('export-button')!.getBoundingClientRect().left)
  expect(byId('export-button')!.getBoundingClientRect().right).toBeLessThan(
    field.getBoundingClientRect().left,
  )
  expect(document.querySelectorAll('[role=toolbar]')).toHaveLength(1)
})
test('a taller layout reserves its actual height and the grid follows resizing', async () => {
  function Tall() {
    return (
      <Toolbar style={{ flexDirection: 'column' }}>
        <Toolbar.Button>Top</Toolbar.Button>
        <Toolbar.Button>Bottom</Toolbar.Button>
      </Toolbar>
    )
  }
  const resizeErrors: string[] = []
  const recordError = (event: ErrorEvent) => {
    if (event.message.includes('ResizeObserver loop'))
      resizeErrors.push(event.message)
  }
  window.addEventListener('error', recordError)
  onTestFinished(() => window.removeEventListener('error', recordError))
  await render(<Grid custom={Tall} empty />)
  await expect.poll(() => !!byId('data-grid-toolbar')).toBe(true)
  const root = byId('data-grid-toolbar')!
  for (const height of [96, 64]) {
    root.style.height = height + 'px'
    await expect
      .poll(() =>
        getComputedStyle(getScroller().parentElement!)
          .getPropertyValue('--qrl-comp-toolbar-offset')
          .trim(),
      )
      .toBe(height + 'px')
    expect(getScroller().getBoundingClientRect().top).toBeCloseTo(
      root.getBoundingClientRect().bottom,
      0,
    )
  }
  await new Promise(resolve => requestAnimationFrame(resolve))
  expect(resizeErrors).toEqual([])
})
