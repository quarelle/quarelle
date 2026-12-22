import { createPortal } from 'react-dom'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'

import { useCreateTable, DataGrid, type IconComponent } from '@quarelle/core'
import { Checkbox } from '@quarelle/ui'

const data = [{ id: 'one' }]
const columns = [
  {
    id: 'choice',
    header: 'Choice',
    cell: () => (
      <>
        <Checkbox label="Inline" checked />
        {createPortal(
          <div data-icon-portal="">
            <Checkbox label="Portal" checked />
          </div>,
          document.body,
        )}
      </>
    ),
  },
]

function Grid({ mark }: { mark?: IconComponent }) {
  const table = useCreateTable({ columns, data, getRowId: row => row.id })
  return (
    <div style={{ width: 420, height: 220 }}>
      <DataGrid
        table={table}
        icons={mark ? { checkboxChecked: mark } : undefined}
      />
    </div>
  )
}

const first = () => <svg data-mark="first" />
const second = () => <svg data-mark="second" />

test('UIKB5: two grids scope shared icons to their controls and portals', async () => {
  const view = (custom: boolean) => (
    <>
      <Grid mark={custom ? first : undefined} />
      <Grid mark={second} />
      <div data-standalone="">
        <Checkbox label="Standalone" checked />
      </div>
    </>
  )
  const screen = await render(view(true))
  const marks = (scope: string) =>
    Array.from(document.querySelectorAll(scope + ' [data-mark]'), node =>
      node.getAttribute('data-mark'),
    )
  await expect
    .poll(() => marks('.data-grid__body-row'))
    .toEqual(['first', 'second'])
  expect(marks('[data-icon-portal]')).toEqual(['first', 'second'])
  expect(
    document.querySelector('[data-standalone] [data-icon="checkboxChecked"]'),
  ).not.toBeNull()
  await screen.rerender(view(false))
  await expect.poll(() => marks('[data-icon-portal]')).toEqual(['second'])
  expect(marks('.data-grid__body-row')).toEqual(['second'])
  expect(
    document.querySelector('[data-icon-portal] [data-icon="checkboxChecked"]'),
  ).not.toBeNull()
})
