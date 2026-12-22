import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, test } from 'vitest'

import { useCreateTable, DataGrid } from '@quarelle/core'
import { cellSelection, rowSelection } from '@quarelle/plugins'
import { IconButton } from '@quarelle/ui'
import { humanClick, pendingIndicatorOf } from '../helpers'
import { inBothThemes } from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { waitForGrid } from './core-helpers'
import { spinnerContrast } from './spinner-contrast'
import { snapshot } from './tree-lines-helpers'

// Спиннер на заливках (ADR 0127, IR28): кнопка кита с дугой в ячейке — на каждой заливке тела
// и под кольцом активной ячейки. Различимость — по пикселям снимка.

interface Item {
  id: string
  name: string
}

const DATA: Item[] = Array.from({ length: 6 }, (_, i) => ({
  id: `r${i}`,
  name: `Row ${i}`,
}))

const RANGE = [
  {
    anchorRowId: 'r3',
    anchorColumnId: 'name',
    focusRowId: 'r3',
    focusColumnId: 'action',
  },
]

const COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  {
    id: 'action',
    header: 'Action',
    cell: () => (
      <IconButton pending label="Run">
        <span aria-hidden>R</span>
      </IconButton>
    ),
  },
]

let table: {
  highlight: (target: unknown) => unknown
  getRow: (id: string) => { toggleSelected: (value: boolean) => void }
}

const Grid = () => {
  const created = useCreateTable({
    enableKeyboardNavigation: true,
    columns: COLUMNS as never,
    data: DATA,
    getRowId: (row: Item) => row.id,
    plugins: [
      rowSelection(),
      cellSelection({ cellSelection: RANGE as never }),
    ] as never,
  })
  table = created as unknown as typeof table
  return (
    <div style={{ width: 640, height: 420 }}>
      <DataGrid table={created as never} />
    </div>
  )
}

const cellOf = (row: string, column: string) =>
  document.querySelector<HTMLElement>(
    `.data-grid__body-row[data-row-id="${row}"] .data-grid__body-cell[data-column-id="${column}"]`,
  )!
const buttonOf = (row: string) =>
  cellOf(row, 'action').querySelector<HTMLElement>('button')!

afterEach(() => {
  document.documentElement.classList.remove('dark')
})

describe('Спиннер на заливках (ADR 0127)', () => {
  test.skip('IR28: спиннер различим на выделении диапазона, подсветке, выбранной строке и у кольца фокуса ячейки — по пикселям в обеих темах, во всех оттенках спиннера', async () => {
    await page.viewport(900, 720)
    const screen = await render(<Grid />)
    await waitForGrid()
    const fills = new Set<string>()
    const measure = (carriers: string[]) =>
      inBothThemes(async () => {
        // Заливка подсветки входит переходом — снимок по её концу.
        await new Promise(resolve => setTimeout(resolve, 400))
        for (const tone of [1, 2, 3, 4]) {
          for (const id of carriers) {
            const spinner = pendingIndicatorOf(buttonOf(id))!
            spinner.style.animation = 'none'
            spinner.style.setProperty(
              '--qrl-spinner-tone',
              `var(--qrl-comp-pending-spinner-${tone})`,
            )
          }
          const shot = await snapshot()
          for (const id of carriers) {
            const { best, fill } = spinnerContrast(
              shot,
              cellOf(id, 'action'),
              buttonOf(id),
            )
            fills.add(`${id}:${fill}`)
            expect(
              best,
              `${id}, оттенок ${tone}, заливка ${fill}`,
            ).toBeGreaterThanOrEqual(3)
          }
        }
      })

    table.getRow('r1').toggleSelected(true)
    table.highlight({ row: 'r2' })
    await expect
      .poll(() => cellOf('r3', 'action').getAttribute('data-cell-selected'))
      .toBe('true')
    await measure(['r0', 'r1', 'r2', 'r3'])

    // Нажатие снимает диапазон — кольцо фокуса отдельно от него.
    await humanClick(cellOf('r4', 'name'))
    await userEvent.keyboard('{ArrowRight}')
    await expect
      .poll(() => cellOf('r4', 'action').getAttribute('data-kn-active'))
      .toBe('true')
    await measure(['r4'])

    // Заливки разные: стенд проверил каждую, а не белую ячейку пять раз.
    for (const plain of [...fills].filter(item => item.startsWith('r0'))) {
      const fill = plain.split(':')[1]
      for (const id of ['r1', 'r2', 'r3'])
        expect(fills.has(`${id}:${fill}`), `${id} на ${fill}`).toBe(false)
    }
    await screen.unmount()
  })
})
