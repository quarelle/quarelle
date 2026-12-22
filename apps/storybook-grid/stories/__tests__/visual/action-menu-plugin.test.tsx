import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'

import {
  definePlugin,
  type TablePlugin,
  type HeaderAction,
  useCreateTable,
  DataGrid,
} from '@quarelle/core'
import { actionMenus } from '@quarelle/plugins'
import { humanClick, revealCellButtons } from '../helpers'

const columns = [{ id: 'name', accessorKey: 'name', header: 'Name' }]
const data = [{ name: 'Report' }]
const move: HeaderAction = {
  id: 'move',
  slot: 'rightHeaderSlot',
  label: () => 'Move',
  icon: () => <span>M</span>,
  onSelect: () => {},
  submenu: () => ({
    title: 'Move',
    items: [
      {
        id: 'drafts',
        icon: () => <span>D</span>,
        label: () => 'Drafts',
        onSelect: () => {},
      },
    ],
  }),
}

function Grid({
  plugin,
  enabled = true,
}: {
  plugin: TablePlugin
  enabled?: boolean
}) {
  const table = useCreateTable({
    columns,
    data,
    getRowId: row => row.name,
    plugins: enabled ? [plugin, actionMenus()] : [plugin],
  })
  return (
    <div style={{ width: 400, height: 240 }}>
      <DataGrid table={table} />
    </div>
  )
}

test.each(['object', 'factory'])(
  'OAM2: standalone menu from a %s plugin opens without headerActionMenu',
  async source => {
    const config = { id: 'files', slotActions: [move] }
    const plugin = source === 'object' ? config : definePlugin()(config)()
    const { container } = await render(<Grid plugin={plugin} />)
    const cell = () =>
      container.querySelector<HTMLElement>(
        '.data-grid__head-cell[data-column-id="name"]',
      )!
    await expect.poll(cell).not.toBeNull()
    await revealCellButtons(cell())
    await humanClick(cell().querySelector<HTMLElement>('[aria-label="Move"]')!)
    const menu = () => document.querySelector('[role="menu"]')
    await expect.poll(() => menu()?.textContent).toContain('Drafts')
    await userEvent.keyboard('{Escape}')
    await expect.poll(menu).toBeNull()
  },
)

test('OAM3: без поставщика предупреждаем и оставляем обычную команду доступной', async () => {
  using warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const run = vi.fn()
  const copy: HeaderAction = {
    id: 'copy',
    slot: 'rightHeaderSlot',
    label: () => 'Copy',
    icon: () => <span>C</span>,
    onSelect: run,
  }
  const { container } = await render(
    <Grid
      enabled={false}
      plugin={{ id: 'files', slotActions: [move, copy] }}
    />,
  )
  await expect
    .poll(() => warn.mock.calls.flat().join(' '))
    .toContain('actionMenus()')
  const cell = container.querySelector<HTMLElement>(
    '.data-grid__head-cell[data-column-id="name"]',
  )!
  expect(cell.querySelector('[aria-label="Move"]')).toBeNull()
  await revealCellButtons(cell)
  await humanClick(cell.querySelector<HTMLElement>('[aria-label="Copy"]')!)
  await expect.poll(() => run.mock.calls.length).toBe(1)
})
