import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'
import {
  DataGrid,
  useCreateTable,
  type UiComponents,
  type UiRoleProps,
} from '@quarelle/core'
import { cellEditing, columnFiltering } from '@quarelle/plugins'
import {
  CalendarView,
  TimeView,
} from '../../../../../libs/plugins/calendar/src/views'
import { humanClick, revealCellButtons } from '../helpers'
import { waitForGrid } from './core-helpers'

vi.mock('../stories', () => ({ composed: {} }))

function Calendar(props: UiRoleProps['Calendar']) {
  const selected = props.mode === 'single' ? props.day : props.from
  return (
    <div
      data-calendar={props.mode}
      lang={props.locale}
      data-zone={props.timeZone}
    >
      {['15', '16', '18'].map(d => {
        const day = '2026-03-' + d
        return (
          <button
            key={day}
            ref={
              day === selected
                ? node => {
                    props.initialFocusRef.current = node
                  }
                : undefined
            }
            data-choice={d}
            onClick={() => props.onDay(day)}
          >
            {d}
          </button>
        )
      })}
    </div>
  )
}
function TimeField({
  value,
  label,
  onValueChange,
  onEnter,
  onOpenChange,
  portalContainer,
}: UiRoleProps['TimeField']) {
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const toggle = (next: boolean) => {
    setOpen(next)
    onOpenChange(next)
  }
  const close = () => {
    toggle(false)
    input.current?.focus()
  }
  return (
    <div data-clock="">
      <input
        ref={input}
        aria-label={label}
        value={value}
        onChange={e => onValueChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') onEnter(e.currentTarget.value)
        }}
      />
      <button onClick={() => toggle(true)}>Choose</button>
      {open &&
        createPortal(
          <button
            data-minute=""
            onClick={() => {
              onValueChange('11:45')
              close()
            }}
            onKeyDown={e => {
              if (e.key === 'Escape') close()
            }}
          >
            11:45
          </button>,
          portalContainer,
        )}
    </div>
  )
}
const columns = [
  {
    id: 'stamp',
    accessorKey: 'stamp',
    header: 'Stamp',
    dataType: 'dateTimeString',
  },
  { id: 'day', accessorKey: 'day', header: 'Day', dataType: 'dateString' },
]
const data = [{ id: 'r1', stamp: '2026-03-15T00:30:00Z', day: '2026-03-15' }]
const edit = vi.fn()
const cancel = vi.fn()
const apply = vi.fn()
function Grid({ components }: { components?: UiComponents }) {
  const table = useCreateTable({
    columns: columns as never,
    data,
    enableKeyboardNavigation: true,
    locale: 'ru-RU',
    timeZone: 'Asia/Tokyo',
    dataMode: { filtering: 'server' },
    plugins: [
      cellEditing({ onCellEdit: edit, onEditCancel: cancel }),
      columnFiltering({
        onFilterChange: apply,
        initialColumnFilters: [
          {
            id: 'stamp',
            value: {
              operator: 'between',
              value: ['2026-03-15T09:30', '2026-03-19T13:30'],
            },
          },
        ],
      }),
    ],
  })
  return (
    <div style={{ height: 320 }}>
      <DataGrid table={table} components={components} />
    </div>
  )
}
const get = (selector: string) => document.querySelector<HTMLElement>(selector)
const day = (d: string) => get('[data-choice="' + d + '"]')!
const editor = () => get('[data-testid=edit-date]')
const clocks = () =>
  document.querySelectorAll<HTMLInputElement>('[data-clock] input')
async function start(id = 'stamp', index = 0) {
  const cell = document.querySelectorAll<HTMLElement>(
    '.data-grid__body-cell[data-column-id="' + id + '"]',
  )[index]!
  await revealCellButtons(cell)
  await humanClick(cell.querySelector('.cell__button button')!)
  await expect.poll(editor).toBeTruthy()
  return cell
}
async function filter() {
  const head = get('.data-grid__head-cell[data-column-id=stamp]')!
  await userEvent.hover(head)
  await humanClick(head.querySelector('.column-filter__button')!)
  await expect.poll(() => get('[data-testid=filter-panel]')).toBeTruthy()
}
function cold() {
  expect(CalendarView.isLoaded()).toBe(false)
  expect(TimeView.isLoaded()).toBe(false)
  expect(get('style[data-vite-dev-id*="Calendar.module.css"]')).toBeNull()
}

test('DCR1: both roles skip both built-ins in the editor and filter', async () => {
  await render(<Grid components={{ Calendar, TimeField }} />)
  await waitForGrid()
  cold()
  await start('day')
  await humanClick(day('16'))
  await expect.poll(editor).toBeNull()
  expect(edit.mock.calls[0]![0].value).toBe('2026-03-16')
  const cell = await start()
  await expect.poll(() => document.activeElement).toBe(day('15'))
  expect(get('[data-calendar]')?.dataset.zone).toBe('Asia/Tokyo')
  expect(clocks()[0]!.value).toBe('09:30')
  await humanClick(day('18'))
  const open = async () => {
    await humanClick(get('[data-clock] button')!)
    await expect.poll(() => get('[data-minute]')).toBeTruthy()
    get('[data-minute]')!.focus()
  }
  await open()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => get('[data-minute]')).toBeNull()
  expect(editor()).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await expect.poll(editor).toBeNull()
  await expect.poll(() => document.activeElement).toBe(cell)
  expect(cancel).toHaveBeenCalledTimes(1)
  await start()
  await humanClick(day('18'))
  await open()
  await humanClick(get('[data-minute]')!)
  expect(edit).toHaveBeenCalledTimes(1)
  await userEvent.keyboard('{Enter}')
  await expect.poll(editor).toBeNull()
  expect(edit).toHaveBeenCalledTimes(2)
  expect(edit.mock.calls[1]![0].value).toBe('2026-03-18T02:45:00.000Z')
  await filter()
  await expect.poll(() => document.activeElement).toBe(day('15'))
  expect(get('[data-calendar=range]')).toBeTruthy()
  await humanClick(day('16'))
  await expect.poll(() => clocks().length).toBe(2)
  await humanClick(document.querySelectorAll('[data-clock] button')[1]!)
  await humanClick(get('[data-minute]')!)
  expect(apply).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}')
  await expect
    .poll(() => apply.mock.calls[0]?.[0])
    .toEqual([
      {
        id: 'stamp',
        value: {
          operator: 'between',
          value: ['2026-03-15T09:30', '2026-03-16T11:45'],
        },
      },
    ])
  cold()
}, 20000)

test.each(['Calendar', 'TimeField'] as const)(
  'DCR2: independent %s override',
  async role => {
    const calendar = role === 'Calendar'
    await render(<Grid components={calendar ? { Calendar } : { TimeField }} />)
    await waitForGrid()
    await start()
    const check = async (count: number) => {
      await expect.poll(() => clocks().length).toBe(calendar ? 0 : count)
      expect(!!get('[data-calendar]')).toBe(calendar)
      expect(!!get('[data-day]')).toBe(!calendar)
      await expect
        .poll(() => document.querySelectorAll('[data-segment=hours]').length)
        .toBe(calendar ? count : 0)
    }
    await check(1)
    if (!calendar) {
      await humanClick(get('[data-testid="edit-calendar"] [role=combobox]')!)
      await expect
        .poll(() => document.activeElement?.closest('[role=listbox]'))
        .toBeTruthy()
      await userEvent.keyboard('{Escape}')
      await expect
        .poll(() =>
          get('[data-testid=edit-calendar] [role=combobox]')?.getAttribute(
            'aria-expanded',
          ),
        )
        .toBe('false')
      await expect
        .poll(() => document.activeElement)
        .toBe(get('[data-testid=edit-calendar] [role=combobox]'))
      expect(editor()).toBeTruthy()
    }
    await userEvent.keyboard('{Escape}')
    await expect.poll(editor).toBeNull()
    await filter()
    await check(2)
  },
)
