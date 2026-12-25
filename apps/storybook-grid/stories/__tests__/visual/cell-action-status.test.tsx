import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import { SelectionRequest } from '../../../../../libs/plugins/selection-request/src/SelectionRequest'
import axe from 'axe-core'
import { useMemo, useState } from 'react'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import { useCellPending, useCreateTable, DataGrid } from '@quarelle/core'
import type { CellContext } from '../../../../../libs/grid/types/src'
import { Checkbox, Switch } from '@quarelle/ui'
import { humanClick } from '../helpers'
import { inBothThemes } from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { waitForGrid } from './core-helpers'

// Ожидание действия на ячейке (ADR 0176; AC2, AC5) настоящими событиями: свой флажок и
// переключатель ждут сами — дугой, текст без контрола — волной на ячейке.

const fc = commands as unknown as {
  forcedColors: (active: boolean) => Promise<void>
}

/** Системный цвет палитры, как его отдаёт браузер. */

interface Item {
  id: string
  name: string
  flag: boolean
  on: boolean
  level: number
}

const ROWS: Item[] = [
  { id: 'r1', name: 'Lamp', flag: false, on: false, level: 1 },
  { id: 'r2', name: 'Chair', flag: true, on: true, level: 2 },
]

/** «Сервер» теста: каждое сохранение ждёт команды. */
const server = () => {
  const waiting: { resolve: () => void; reject: (error: Error) => void }[] = []
  return {
    save: () =>
      new Promise<void>((resolve, reject) => waiting.push({ resolve, reject })),
    pendingCount: () => waiting.length,
    answer: () => waiting.splice(0).forEach(entry => entry.resolve()),
  }
}

type Context = CellContext<any, Item, unknown>

const useSave = <T,>(
  { table, row, column }: Context,
  save: () => Promise<void>,
  indicator: 'cell' | 'control',
) => {
  const [draft, setDraft] = useState<{ value: T }>()
  const pending = useCellPending(table, row.id, column.id) !== undefined
  const commit = (value: T) => {
    setDraft({ value })
    table
      .runCellAction({ cell: [row.id, column.id] }, () => save(), { indicator })
      .finally(() => setDraft(undefined))
  }
  return {
    value: draft ? draft.value : (row.getValue(column.id) as T),
    pending,
    commit,
  }
}

const FlagCell = ({
  context,
  save,
}: {
  context: Context
  save: () => Promise<void>
}) => {
  const { value, pending, commit } = useSave<boolean>(context, save, 'control')
  return (
    <SelectionRequest pending={pending}>
      <Checkbox
        className="row-select-checkbox"
        checked={value}
        disabled={pending}
        label={`${context.row.original.name} flag`}
        onCheckedChange={checked => commit(checked)}
      />
    </SelectionRequest>
  )
}

const OnCell = ({
  context,
  save,
}: {
  context: Context
  save: () => Promise<void>
}) => {
  const { value, pending, commit } = useSave<boolean>(context, save, 'control')
  return (
    <SelectionRequest pending={pending}>
      <Switch
        checked={value}
        disabled={pending}
        aria-label={`${context.row.original.name} on`}
        onCheckedChange={commit}
      />
    </SelectionRequest>
  )
}

const LevelCell = ({
  context,
  save,
}: {
  context: Context
  save: () => Promise<void>
}) => {
  const { value, pending, commit } = useSave<number>(context, save, 'cell')
  return (
    <span
      data-testid="level"
      style={{ flex: 1, alignSelf: 'stretch', alignContent: 'center' }}
      onDoubleClick={() => {
        if (!pending) commit(value + 1)
      }}
    >
      {value}
    </span>
  )
}

const Grid = ({ save }: { save: () => Promise<void> }) => {
  const columns = useMemo(
    () => [
      { id: 'name', accessorKey: 'name', header: 'Name' },
      {
        id: 'flag',
        accessorKey: 'flag',
        header: 'Flag',
        cell: (context: Context) => <FlagCell context={context} save={save} />,
      },
      {
        id: 'on',
        accessorKey: 'on',
        header: 'On',
        cell: (context: Context) => <OnCell context={context} save={save} />,
      },
      {
        id: 'level',
        accessorKey: 'level',
        header: 'Level',
        cell: (context: Context) => <LevelCell context={context} save={save} />,
      },
    ],
    [save],
  )
  const table = useCreateTable({
    columns: columns as never,
    data: ROWS,
    plugins: [],
  })
  return (
    <div style={{ height: 300 }}>
      <DataGrid table={table} />
    </div>
  )
}

const cellOf = (column: string, row = 'r1') =>
  document.querySelector<HTMLElement>(
    `.data-grid__body-row[data-row-id="${row}"] .data-grid__body-cell[data-column-id="${column}"]`,
  )!
const checkbox = (row = 'r1') =>
  cellOf('flag', row).querySelector<HTMLElement>('[role="checkbox"]')!
const switchOf = (row = 'r1') =>
  cellOf('on', row).querySelector<HTMLElement>('[role="switch"]')!
const waves = () =>
  document
    .getAnimations()
    .filter(
      animation =>
        (animation.effect as KeyframeEffect | null)?.target instanceof
          HTMLElement &&
        ((animation.effect as KeyframeEffect).target as HTMLElement).closest(
          '[data-pending-wave]',
        ),
    )

const renderGrid = async () => {
  const backend = server()
  await render(<Grid save={backend.save} />)
  await waitForGrid()
  return backend
}

describe('ожидание действия на ячейке (ADR 0176)', () => {
  test("AC2: indicator 'cell' (по умолчанию) — подложка и блик на ячейках цели, как у действия из контекстного меню; indicator 'control' — без подложки и блика", async () => {
    const backend = await renderGrid()
    const underlay = (cell: HTMLElement) =>
      getComputedStyle(cell, '::after').backgroundColor

    const restBg = underlay(cellOf('level'))
    await userEvent.dblClick(
      cellOf('level').querySelector<HTMLElement>('[data-testid="level"]')!,
    )
    await expect
      .poll(() => cellOf('level').getAttribute('data-pending-wave'))
      .toBe('true')
    expect(cellOf('level')).toHaveAttribute('aria-busy', 'true')
    expect(underlay(cellOf('level'))).not.toBe(restBg)
    await expect.poll(() => waves().length).toBeGreaterThan(0)
    expect(cellOf('level', 'r2').hasAttribute('data-pending-wave')).toBe(false)

    // Ожидание показывает обёртка: ячейка занята, подложки и блика нет.
    await humanClick(checkbox())
    await expect
      .poll(() => cellOf('flag').getAttribute('aria-busy'))
      .toBe('true')
    expect(cellOf('flag').hasAttribute('data-pending-wave')).toBe(false)
    expect(underlay(cellOf('flag'))).toBe(underlay(cellOf('flag', 'r2')))

    backend.answer()
    await expect
      .poll(() => cellOf('level').hasAttribute('data-pending-wave'))
      .toBe(false)
    expect(cellOf('flag').hasAttribute('aria-busy')).toBe(false)
    expect(cellOf('level').textContent).toBe('1')
  })

  test('AC5: грид показывает ожидание вокруг контрола и блокирует повторную отправку', async () => {
    const backend = await renderGrid()

    const request = (control: () => HTMLElement) =>
      control().closest('[data-selection-request]')!
    for (const [index, control] of [checkbox, switchOf].entries()) {
      await humanClick(control())
      await expect
        .poll(() =>
          control()
            .closest('[data-selection-request]')
            ?.getAttribute('aria-busy'),
        )
        .toBe('true')
      expect(
        request(control).querySelector(
          '[data-pending-arc], [data-pending-spinner]',
        ),
      ).toBeNull()
      // Приглушён, как выключенный.
      await expect
        .poll(() => getComputedStyle(control()).opacity)
        .toBe(
          getComputedStyle(control())
            .getPropertyValue('--qrl-comp-disabled-opacity')
            .trim() || '0.5',
        )
      expect(control()).toHaveAttribute('aria-checked', 'true')
      // Нажатие во время ожидания не меняет значение.
      expect(control().hasAttribute('aria-busy')).toBe(false)
      expect(backend.pendingCount()).toBe(index + 1)
      control().click()
      expect(control()).toHaveAttribute('aria-checked', 'true')
      expect(backend.pendingCount()).toBe(index + 1)
    }
    await inBothThemes(async () => {
      const { violations } = await axe.run(cellOf('flag').closest('[role]')!, {
        rules: {
          region: { enabled: false },
          'color-contrast': { enabled: contrastChecks },
        },
      })
      expect(violations.map(item => item.id)).toEqual([])
    })

    await fc.forcedColors(true)
    try {
      for (const control of [checkbox, switchOf])
        expect(control()).toBeVisible()
    } finally {
      await fc.forcedColors(false)
    }

    backend.answer()
    for (const control of [checkbox, switchOf])
      await expect
        .poll(() => request(control).getAttribute('aria-busy'))
        .toBeNull()
    expect(checkbox().hasAttribute('aria-busy')).toBe(false)
    for (const control of [checkbox, switchOf]) {
      await humanClick(control())
      await expect.poll(backend.pendingCount).toBe(1)
      backend.answer()
      await expect
        .poll(() => request(control).getAttribute('aria-busy'))
        .toBeNull()
    }
  })
})
