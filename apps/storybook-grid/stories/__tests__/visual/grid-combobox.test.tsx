import { useMemo, useRef } from 'react'
import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { DataGrid, useCreateTable, type ColumnLookup } from '@quarelle/core'
import { cellEditing, type CellEditCommit } from '@quarelle/plugins'
import { heldRequests, holdModule, releaseModule } from './lazy-helpers'
import { waitForGrid } from './core-helpers'
import { components } from '../../../../../examples/storybook/shared/demos/material-combobox'

const records = [
  { id: 1, name: 'First' },
  { id: '1', name: 'Second' },
  { id: false, name: 'Third' },
]
type Row = { id: string; members: unknown }
const data: Row[] = [{ id: 'one', members: null }]
type Loader = NonNullable<
  ColumnLookup<Row, (typeof records)[number]>['loadOptions']
>
function Grid({
  stock = false,
  navigation = true,
  multiple = false,
  load,
  save,
}: {
  stock?: boolean
  navigation?: boolean
  multiple?: boolean
  load?: Loader
  save: (edit: CellEditCommit) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const columns = useMemo(
    () => [
      {
        id: 'members',
        accessorKey: 'members' as const,
        header: 'Members',
        size: 320,
        dataType: 'object' as const,
        lookup: load
          ? { multiple, loadOptions: load }
          : {
              multiple,
              options: records,
              isOptionAvailable: (r: unknown) => r !== records[2],
            },
      },
    ],
    [load, multiple],
  )
  const table = useCreateTable({
    columns,
    data,
    enableKeyboardNavigation: navigation,
    plugins: [cellEditing({ onCellEdit: save, searchDebounceMs: 0 })],
  })
  return (
    <div style={{ height: 320 }}>
      <DataGrid
        table={table}
        components={stock ? undefined : components}
        portalContainer={host}
      />
      <div data-local ref={host} />
    </div>
  )
}
const cell = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(
    '.data-grid__body-cell[data-column-id=members]',
  )!
const input = () =>
  document.querySelector<HTMLInputElement>(
    '[data-testid=edit-combobox] input:not([type=hidden])',
  )
const option = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('[role=option]')].find(
    o => o.textContent === text,
  )
async function start(container: HTMLElement) {
  await waitForGrid()
  cell(container).focus()
  await userEvent.keyboard('{F2}')
}
async function open(container: HTMLElement) {
  await start(container)
  await expect
    .poll(() => !!input() && document.activeElement === input())
    .toBe(true)
  await expect.poll(() => !!option('First')).toBe(true)
}
test('Combobox bypasses OptionEditors for both modes and leaves the stock editor lazy', async () => {
  const module = 'OptionEditors.tsx'
  await holdModule(module)
  try {
    const load = vi.fn(async () => records)
    const save = vi.fn()
    const one = await render(<Grid save={save} />)
    await open(one.container)
    expect(
      one.container.querySelector('[data-local]')!.contains(option('Second')!),
    ).toBe(true)
    expect(option('Third')!.getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(option('Second')!)
    await expect.poll(() => save.mock.calls.length).toBe(1)
    expect(save.mock.calls[0]![0].value).toBe(records[1])
    await expect
      .poll(() => document.activeElement === cell(one.container))
      .toBe(true)
    const many = await render(<Grid multiple load={load} save={save} />)
    await open(many.container)
    await userEvent.keyboard('{ArrowDown}{Enter}{ArrowDown}{Enter}')
    expect(save).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => save.mock.calls.length).toBe(2)
    expect(save.mock.calls[1]![0].value).toEqual(records.slice(0, 2))
    expect(await heldRequests(module)).toBe(0)
    const stock = await render(<Grid stock load={load} save={save} />)
    await start(stock.container)
    await expect.poll(() => heldRequests(module)).toBe(1)
    await releaseModule(module)
    await expect
      .poll(() => !!document.querySelector('[data-testid=edit-select]'))
      .toBe(true)
  } finally {
    await releaseModule(module)
  }
})
test('Combobox retries the same query, preserves the draft and handles nested Escape', async () => {
  let failed = false
  const load = vi.fn(async (q: string) => {
    if (!q) return records
    if (!failed) {
      failed = true
      throw Error('offline')
    }
    return [records[1]!]
  })
  const save = vi.fn()
  const view = await render(<Grid multiple load={load} save={save} />)
  await open(view.container)
  const count = load.mock.calls.length
  await userEvent.keyboard('{ArrowDown}{Enter}x')
  await expect
    .poll(() => document.querySelector('[role=alert]')?.textContent)
    .toContain('offline')
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement?.textContent).toBe('Retry')
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => !!option('Second')).toBe(true)
  expect(document.activeElement === input()).toBe(true)
  expect(load.mock.calls.slice(count).map(([q]) => q)).toEqual(['x', 'x'])
  await userEvent.keyboard('{Enter}')
  expect(input()?.value).toBe('x')
  await userEvent.keyboard('{ArrowDown}{Enter}{Escape}')
  await expect.poll(() => !!option('Second')).toBe(false)
  expect(save).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => save.mock.calls.length).toBe(1)
  expect(save.mock.calls[0]![0].value).toEqual(records.slice(0, 2))
})

test('IME confirmation cannot save or close a lookup editor', async () => {
  const load = vi.fn(async (_query: string) => records)
  const save = vi.fn()
  const view = await render(<Grid load={load} save={save} />)
  await open(view.container)
  const field = input()!
  const initial = load.mock.calls.length
  await userEvent.keyboard('{ArrowDown}')
  field.dispatchEvent(
    new CompositionEvent('compositionstart', { bubbles: true }),
  )
  for (const flags of [{ isComposing: true }, {}]) {
    field.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, key: 'Enter', ...flags }),
    )
  }
  field.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  field.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, key: 'Enter', keyCode: 229 }),
  )
  expect(save).not.toHaveBeenCalled()
  expect(input()).toBe(field)
  expect(load.mock.calls).toHaveLength(initial)
  await userEvent.keyboard('F')
  await expect.poll(() => load.mock.calls.length).toBe(initial + 1)
  await expect.poll(() => !!option('First')).toBe(true)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.poll(() => save.mock.calls.length).toBe(1)
  expect(save.mock.calls[0]![0].value).toBe(records[0])
})

test('Combobox ignores stale Enter, then saves only a fresh result with the same key', async () => {
  const fresh = { id: 1, name: 'New first' }
  let resolve!: (rows: typeof records) => void
  const load = vi.fn((q: string) =>
    q
      ? new Promise<typeof records>(done => {
          resolve = done
        })
      : Promise.resolve(records),
  )
  const save = vi.fn()
  const view = await render(<Grid multiple load={load} save={save} />)
  await open(view.container)
  const initial = load.mock.calls.length
  await userEvent.keyboard('{ArrowDown}x{Enter}')
  await expect.poll(() => load.mock.calls.length).toBe(initial + 1)
  expect(input()?.value).toBe('x')
  resolve([fresh])
  await expect.poll(() => !!option('New first')).toBe(true)
  await userEvent.keyboard('{Enter}')
  expect(save).not.toHaveBeenCalled()
  expect(input()?.value).toBe('x')
  await userEvent.keyboard('{ArrowDown}{Enter}{Enter}')
  await expect.poll(() => save.mock.calls.length).toBe(1)
  expect(save.mock.calls[0]![0].value[0]).toBe(fresh)
})
test('Combobox isolates adjacent grids and cancels an outstanding request on focus transfer', async () => {
  const save = vi.fn(),
    otherSave = vi.fn()
  let signal!: AbortSignal
  let finish!: (rows: typeof records) => void
  const first = await render(
    <Grid
      multiple
      save={save}
      load={(q, context) => {
        if (!q) return Promise.resolve(records)
        signal = context.signal
        return new Promise<typeof records>(done => {
          finish = done
        })
      }}
    />,
  )
  const other = await render(<Grid multiple save={otherSave} />)
  await open(first.container)
  await userEvent.keyboard('x')
  await expect.poll(() => !!signal).toBe(true)
  await open(other.container)
  await expect.poll(() => signal.aborted).toBe(true)
  finish([{ id: 1, name: 'Late' }])
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(
    first.container.querySelector('[data-testid=edit-combobox]'),
  ).toBeNull()
  expect(option('Late')).toBeUndefined()
  expect(input()?.value).toBe('')
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => otherSave.mock.calls.length).toBe(1)
  expect(otherSave.mock.calls[0]![0].value[0]).toBe(records[0])
  expect(save).not.toHaveBeenCalled()
})
test('Combobox Escape closes the portaled list first and cancels the draft second', async () => {
  const save = vi.fn()
  const view = await render(<Grid multiple save={save} />)
  await open(view.container)
  await userEvent.keyboard('{ArrowDown}{Enter}{Escape}')
  await expect.poll(() => !option('First')).toBe(true)
  expect(document.activeElement === input()).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect
    .poll(() => document.activeElement === cell(view.container))
    .toBe(true)
  expect(save).not.toHaveBeenCalled()
})

test('Combobox explicit clear commits an empty array even when the initial value is null', async () => {
  const save = vi.fn()
  const view = await render(<Grid multiple save={save} />)
  await open(view.container)
  await userEvent.click(
    document.querySelector<HTMLElement>('[data-testid=edit-clear-value]')!,
  )
  await expect.poll(() => save.mock.calls.length).toBe(1)
  expect(save.mock.calls[0]![0].value).toEqual([])
})

test('Combobox returns focus to the edit button without keyboard navigation', async () => {
  const view = await render(<Grid navigation={false} save={vi.fn()} />)
  await waitForGrid()
  const button = () =>
    cell(view.container).querySelector<HTMLElement>('.cell__button button')
  await userEvent.hover(cell(view.container))
  await expect.poll(() => !!button()).toBe(true)
  await userEvent.click(button()!)
  await expect.poll(() => !!option('First')).toBe(true)
  await userEvent.keyboard('{Escape}{Escape}')
  await expect
    .poll(() => !!button() && document.activeElement === button())
    .toBe(true)
})
