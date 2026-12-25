import { describe, expect, test } from 'vitest'

import { bodyRows, headCells, renderGrid } from '../helpers'
import {
  bodyCellsOf,
  footerCells,
  headCellsLeftRight,
  rowsTopDown,
  waitForGrid,
} from './core-helpers'

/** Значения атрибутов ячеек слева направо. */
const attrsOf = (cells: HTMLElement[], ...names: string[]) =>
  [...cells]
    .sort(
      (a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left,
    )
    .map(cell => names.map(name => cell.getAttribute(name)))

// R10–R12: базовые роли и
// атрибуты доступности. Каждое требование — отдельный именованный тест `R<n>`.

describe('Ядро на TanStack — роли и атрибуты', () => {
  test('R10: выставлены базовые роли (table/rowgroup/row/columnheader)', async () => {
    // Футер включён, чтобы проверить все три rowgroup (head/body/footer).
    renderGrid({ columnCount: 3, dataCount: 3, enableFooter: true })
    await waitForGrid()

    expect(document.querySelector('[role="table"]')).not.toBeNull()

    const rowgroups = document.querySelectorAll('[role="rowgroup"]')
    expect(rowgroups.length).toBe(3)
    expect(
      document.querySelector('.data-grid__head[role="rowgroup"]'),
    ).not.toBeNull()
    expect(
      document.querySelector('.data-grid__body[role="rowgroup"]'),
    ).not.toBeNull()

    expect(bodyRows().every(r => r.getAttribute('role') === 'row')).toBe(true)
    expect(
      headCells().every(h => h.getAttribute('role') === 'columnheader'),
    ).toBe(true)
  })

  test('R11: выставлены базовые индексы (aria-colindex, aria-rowindex + data-index)', async () => {
    renderGrid({ columnCount: 3, dataCount: 3, enableFooter: true })
    await waitForGrid()

    // ARIA считает с 1; строка шапки — первая, поэтому первая строка данных — вторая.
    const colIndexes = [['1'], ['2'], ['3']]
    expect(attrsOf(headCells(), 'aria-colindex')).toEqual(colIndexes)
    expect(attrsOf(footerCells(), 'aria-colindex')).toEqual(colIndexes)
    const rows = rowsTopDown()
    expect(rows).toHaveLength(3)
    rows.forEach((row, i) => {
      expect(attrsOf(bodyCellsOf(row), 'aria-colindex')).toEqual(colIndexes)
      expect(row.getAttribute('aria-rowindex')).toBe(String(i + 2))
      expect(row.getAttribute('data-index')).toBe(String(i))
    })
  })

  test('R12: на строках/ячейках/заголовках верные позиционные data-атрибуты', async () => {
    renderGrid({ columnCount: 3, dataCount: 3 })
    await waitForGrid()

    const rows = rowsTopDown()
    expect(
      rows.map(row => [
        row.getAttribute('data-row-odd'),
        row.getAttribute('data-last-row'),
      ]),
    ).toEqual([
      ['false', 'false'],
      ['true', 'false'],
      ['false', 'true'],
    ])

    rows.forEach((row, i) => {
      const cells = bodyCellsOf(row)
      expect(
        attrsOf(cells, 'data-first-cell-in-row', 'data-last-cell-in-row'),
      ).toEqual([
        ['true', 'false'],
        ['false', 'false'],
        ['false', 'true'],
      ])
      const edges = [String(i === 0), String(i === rows.length - 1)]
      expect(
        attrsOf(cells, 'data-cell-of-first-row', 'data-cell-of-last-row'),
      ).toEqual([edges, edges, edges])
    })

    const heads = headCellsLeftRight()
    expect(
      attrsOf(heads, 'data-first-header-in-row', 'data-last-header-in-row'),
    ).toEqual([
      ['true', 'false'],
      ['false', 'false'],
      ['false', 'true'],
    ])
    // Одна строка шапки — она и первая, и последняя, и во всю высоту.
    const single = ['true', 'true', 'true']
    expect(
      attrsOf(
        heads,
        'data-first-headers-row',
        'data-last-headers-row',
        'data-header-full-height',
      ),
    ).toEqual([single, single, single])
  })
})
