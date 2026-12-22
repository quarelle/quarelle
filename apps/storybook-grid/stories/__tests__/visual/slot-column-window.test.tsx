import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'
import {
  DataGrid,
  useCreateTable,
  type BodyEndComponentProps,
  type TablePlugin,
} from '@quarelle/core'
import { columnPinning } from '@quarelle/plugins'

const data = [{ id: 'one' }]
const columns = [
  {
    id: 'group',
    header: 'Group',
    columns: Array.from({ length: 32 }, (_, i) => ({
      id: 'c' + i,
      header: 'Column ' + i,
      accessorFn: () => i,
      size: 100,
    })),
  },
]
const probe = (slot: string) =>
  function Probe({ virtualColumns, leafColumns }: BodyEndComponentProps) {
    return (
      <div hidden data-window={slot}>
        {virtualColumns.map(({ key, index, start, end, size }) => (
          <span
            key={key}
            data-id={leafColumns[index]?.id}
            data-key={String(key)}
            data-size={size}
            data-width={end - start}
          />
        ))}
      </div>
    )
  }
const plugin: TablePlugin = {
  id: 'windowProbe',
  slots: [
    { id: 'bodyWindow', slot: 'bodyEndSlot', component: probe('body') },
    { id: 'tableWindow', slot: 'tableEndSlot', component: probe('table') },
  ],
}
function Grid({ width }: { width: number }) {
  const table = useCreateTable({
    data,
    columns,
    plugins: [columnPinning({ leafPinning: true }), plugin],
    state: {
      columnPinning: { start: ['c3'], end: [] },
      columnSizing: { c3: width },
    },
  })
  return (
    <div style={{ width: 520 }}>
      <DataGrid table={table} height={260} />
    </div>
  )
}

test('Both end slots follow the grouped column window, pinning and sizing', async () => {
  const { container, rerender } = await render(<Grid width={120} />)
  const check = (last: string, width: number) => {
    for (const slot of ['body', 'table']) {
      const cells = Array.from(
        container.querySelectorAll<HTMLElement>(
          '[data-window="' + slot + '"] span',
        ),
      )
      const ids = cells.map(cell => cell.dataset.id)
      expect(ids[0]).toBe('c3')
      expect(ids).toContain(last)
      expect(ids.length).toBeLessThan(32)
      expect(cells[0].dataset.size).toBe(String(width))
      for (const { dataset } of cells) {
        expect(dataset.key).toBe(dataset.id)
        expect(dataset.width).toBe(dataset.size)
      }
    }
  }
  await vi.waitFor(() => check('c0', 120))
  const scroller = container.querySelector<HTMLElement>(
    '.data-grid__container',
  )!
  scroller.scrollLeft = scroller.scrollWidth
  await vi.waitFor(() => check('c31', 120))
  await rerender(<Grid width={160} />)
  await vi.waitFor(() => check('c31', 160))
})
