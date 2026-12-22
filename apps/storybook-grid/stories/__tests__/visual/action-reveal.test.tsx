import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import {
  CellAction,
  DataGrid,
  definePlugin,
  useCreateTable,
  type SlotAction,
} from '@quarelle/core'
import { IconButton } from '@quarelle/ui'
import { rowActions } from '@quarelle/plugins'
import { humanClick } from '../helpers'

const columns = [{ id: 'name', accessorKey: 'name', header: 'Name', size: 400 }]
const data = [{ name: 'Ada' }, { name: 'Grace' }]

test('revealOnHover keeps inline actions visible independently of selection and respects visible', async () => {
  const select = vi.fn()
  const command = (
    slot: SlotAction['slot'],
    id: string,
    revealOnHover?: boolean,
  ): SlotAction => ({
    id,
    slot,
    revealOnHover,
    icon: () => <svg width={16} height={16} />,
    label: () => id,
    onSelect: ({ row, column }) => select(row?.original.name, column.id),
  })
  const actions = definePlugin()({
    id: 'actionReveal',
    slotActions: [
      command('leftHeaderSlot', 'header', false),
      command('rightHeaderSlot', 'headerHover', true),
      command('actionRowSlot', 'row', false),
      command('actionRowSlot', 'rowHover'),
      { ...command('leftHeaderSlot', 'legacy'), shown: () => true },
      { ...command('rightHeaderSlot', 'explicit', true), shown: () => true },
      { ...command('leftHeaderSlot', 'active', true), active: () => true },
      { ...command('leftHeaderSlot', 'excluded', false), visible: () => false },
    ],
    slots: [
      {
        slot: 'leftCellSlot',
        id: 'left',
        component: ({ row }) =>
          row.index === 0 ? (
            <CellAction revealOnHover={false}>
              <IconButton data-action-id="left" label="Left">
                <svg />
              </IconButton>
            </CellAction>
          ) : null,
      },
      {
        slot: 'rightCellSlot',
        id: 'right',
        order: 0,
        component: ({ row, column }) => (
          <CellAction>
            <button
              type="button"
              data-action-id="right"
              onClick={() => select(row.original.name, column.id)}
            >
              Right
            </button>
          </CellAction>
        ),
      },
      {
        slot: 'rightCellSlot',
        id: 'custom',
        order: 1,
        component: () => <span data-custom="">!</span>,
      },
    ],
  })
  function Grid() {
    const table = useCreateTable({
      columns,
      data,
      getRowId: row => row.name,
      plugins: [actions(), rowActions()],
    })
    return (
      <>
        <button data-away="">Away</button>
        <DataGrid table={table} height={260} />
      </>
    )
  }
  const screen = await render(<Grid />)
  const button = (id: string) =>
    screen.container.querySelector<HTMLButtonElement>(
      `[data-action-id="${id}"]`,
    )!
  const shown = (id: string) => {
    const node = button(id)
    const box = node.parentElement!
    return (
      getComputedStyle(box).opacity === '1' &&
      box.getBoundingClientRect().width > 0 &&
      getComputedStyle(node).color !== 'rgba(0, 0, 0, 0)'
    )
  }
  const away = screen.container.querySelector<HTMLElement>('[data-away]')!
  await userEvent.hover(away)
  await expect.poll(() => button('right')).toBeTruthy()
  expect(
    screen.container.querySelectorAll('[data-action-id="left"]'),
  ).toHaveLength(1)
  expect(button('excluded')).toBeNull()
  for (const id of ['left', 'header', 'row', 'legacy', 'active'])
    await expect.poll(() => shown(id), { message: id }).toBe(true)
  for (const id of ['left', 'header', 'row'])
    expect(button(id).hasAttribute('data-active')).toBe(false)
  for (const id of ['right', 'explicit', 'rowHover', 'headerHover'])
    await expect.poll(() => shown(id), { message: id }).toBe(false)
  const cell = button('right').closest<HTMLElement>('.data-grid__body-cell')!
  expect(
    button('right').compareDocumentPosition(
      cell.querySelector('[data-custom]')!,
    ) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
  await userEvent.hover(cell)
  for (const id of ['right', 'rowHover'])
    await expect.poll(() => shown(id), { message: id }).toBe(true)
  await humanClick(button('right'))
  expect(select).toHaveBeenCalledWith('Ada', 'name')
  await userEvent.hover(
    button('header').closest<HTMLElement>('.data-grid__head-cell')!,
  )
  await expect.poll(() => shown('headerHover')).toBe(true)
  await expect.poll(() => shown('explicit')).toBe(true)
  await userEvent.hover(away)
  away.focus()
  await expect.poll(() => shown('right')).toBe(false)
  await userEvent.keyboard('{Tab}')
  button('right').focus()
  await expect.poll(() => shown('right')).toBe(true)
  await screen.unmount()
})

test('header actions respect disabled and remain visible without running twice until completion', async () => {
  let resolve!: () => void
  const pending = new Promise<void>(done => {
    resolve = done
  })
  const run = vi.fn(() => pending)
  const blocked = vi.fn()
  const command: SlotAction = {
    id: 'publish',
    slot: 'rightHeaderSlot',
    icon: () => <svg width={16} height={16} />,
    label: () => 'Publish',
    onSelect: run,
  }
  const actions = definePlugin()({
    id: 'headerCommands',
    slotActions: [
      command,
      {
        ...command,
        id: 'locked',
        label: () => 'Locked',
        disabled: () => true,
        onSelect: blocked,
      },
    ],
  })
  function Grid() {
    const table = useCreateTable({
      columns,
      data,
      getRowId: row => row.name,
      plugins: [actions()],
    })
    return (
      <>
        <button data-away="">Away</button>
        <DataGrid table={table} height={260} />
      </>
    )
  }
  const screen = await render(<Grid />)
  const header = screen.getByRole('columnheader', { name: /Name/ })
  await header.hover()
  const locked = header.getByRole('button', { name: 'Locked' })
  await expect.element(locked).toHaveAttribute('aria-disabled', 'true')
  const disabledButton = locked.element() as HTMLButtonElement
  disabledButton.click()
  expect(blocked).not.toHaveBeenCalled()
  const publish = header.getByRole('button', { name: 'Publish' })
  await userEvent.click(publish)
  const away = screen.getByRole('button', { name: 'Away' })
  await userEvent.click(away)
  const active = () => publish.element().parentElement?.dataset.buttonActive
  await expect.poll(active).toBe('true')
  await userEvent.click(publish)
  expect(run).toHaveBeenCalledTimes(1)
  await userEvent.click(away)
  resolve()
  await expect.poll(active).not.toBe('true')
  await header.hover()
  await userEvent.click(publish)
  expect(run).toHaveBeenCalledTimes(2)
})
