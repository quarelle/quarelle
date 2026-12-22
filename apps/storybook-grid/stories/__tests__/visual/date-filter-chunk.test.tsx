import { parkPointer } from '../../../../../examples/storybook/shared/__tests__/pointer'
import { TimeView } from '../../../../../libs/plugins/calendar/src/views'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test, vi } from 'vitest'

import { useCreateTable, DataGrid } from '@quarelle/core'
import { columnFiltering } from '@quarelle/plugins'
import { humanClick } from '../helpers'
import { nextFrame, waitForGrid } from './core-helpers'

// The portable story catalog imports all of UI Kit, including both date styles.
vi.mock('../stories', () => ({ composed: {} }))

// Ленивый модуль календаря (ADR 0047, DF14). Отдельный файл: модуль грузится один раз
// на документ, а каждый файл набора идёт в своём iframe. Загрузку видно по стилю
// CSS-модуля календаря — dev-сервер Vite вставляет его вместе с модулем.

const DATA = [{ id: '1', name: 'Alice', created: '2026-03-15' }]

const Grid = ({
  withDates,
  preset,
}: {
  withDates: boolean
  preset?: boolean
}) => {
  const table = useCreateTable({
    columns: [
      { id: 'name', accessorKey: 'name', header: 'Name' },
      ...(withDates
        ? [
            {
              id: 'created',
              accessorKey: 'created',
              header: 'Created',
              dataType: 'dateString',
            },
          ]
        : []),
    ] as never,
    data: DATA,
    dataMode: preset ? { filtering: 'server' } : undefined,
    plugins: [
      columnFiltering(
        preset
          ? {
              onFilterChange: vi.fn(),
              initialColumnFilters: [
                {
                  id: 'created',
                  value: { operator: 'preset', value: 'today' },
                },
              ],
            }
          : {},
      ),
    ],
  })
  return (
    <div style={{ height: 300 }}>
      <DataGrid table={table as never} />
    </div>
  )
}

const calendarModuleLoaded = () =>
  !!document.querySelector('style[data-vite-dev-id*="Calendar.module.css"]')

const openFilter = async (columnId: string) => {
  const head = document.querySelector<HTMLElement>(
    `.data-grid__head-cell[data-column-id="${columnId}"]`,
  )!
  await userEvent.hover(head)
  await humanClick(head.querySelector('.column-filter__button')!)
  await expect
    .poll(() => document.querySelector('[data-testid="filter-panel"]'))
    .not.toBeNull()
}

const settle = async () => {
  await nextFrame()
  await new Promise(resolve => setTimeout(resolve, 100))
}

describe('Date filter chunk', () => {
  test('DF14: the calendar module loads on the first opening of a date filter; a grid with filters but no date columns, and one not yet opened, does not load it', async () => {
    const textOnly = await render(<Grid withDates={false} />)
    await waitForGrid()
    await openFilter('name')
    await settle()
    expect(calendarModuleLoaded()).toBe(false)
    await textOnly.unmount()

    const relative = await render(<Grid withDates preset />)
    await waitForGrid()
    await openFilter('created')
    await expect
      .poll(() => document.querySelector('[data-testid="filter-presets"]'))
      .not.toBeNull()
    await settle()
    expect(calendarModuleLoaded()).toBe(false)
    // Иначе курсор сразу запускает предзагрузку в новой таблице (FL40).
    await parkPointer()
    await relative.unmount()

    await render(<Grid withDates />)
    await waitForGrid()
    await settle()
    expect(calendarModuleLoaded()).toBe(false)

    await openFilter('created')
    await expect.poll(calendarModuleLoaded).toBe(true)
    await expect
      .poll(() => document.querySelector('[data-testid="filter-calendar"]'))
      .not.toBeNull()
    await expect
      .poll(() => document.activeElement?.closest('[data-day]'))
      .toBeTruthy()
    expect(TimeView.isLoaded()).toBe(false)
  })
})
