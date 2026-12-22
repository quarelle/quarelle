import { forwardRef, type PropsWithoutRef } from 'react'
import { MenuItem, Select } from '@mui/material'
import { render } from 'vitest-browser-react'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  DataGrid,
  useCreateTable,
  type UiRoleProps,
  type UiComponents,
} from '@quarelle/core'
import {
  pagination,
  columnFiltering,
  headerActionMenu,
} from '@quarelle/plugins'
import { humanClick } from '../helpers'
import { heldRequests, holdModule, MODULE, releaseModule } from './lazy-helpers'

type Props = PropsWithoutRef<UiRoleProps['Select']>
const numeric = (props: Props): props is Extract<Props, { value: number }> =>
  typeof props.value === 'number'
const MaterialSelect = forwardRef<{ focus(): void }, Props>(
  function MaterialSelect(props, ref) {
    const { options, label, fullWidth, portalContainer, onOpenChange } = props
    return (
      <Select
        value={props.value}
        fullWidth={fullWidth}
        size="small"
        inputRef={ref}
        SelectDisplayProps={{ 'aria-label': label }}
        MenuProps={{ container: portalContainer }}
        onOpen={() => onOpenChange(true)}
        onClose={() => onOpenChange(false)}
        onChange={event => {
          const key = event.target.value
          if (numeric(props)) {
            if (typeof key === 'number') props.onValueChange(key)
          } else if (typeof key === 'string') props.onValueChange(key)
        }}
      >
        {options.map(o => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </Select>
    )
  },
)
const components = { Select: MaterialSelect } satisfies UiComponents
const data = Array.from({ length: 101 }, (_, i) => ({
  id: String(i),
  name: i === 0 ? 'Ada' : 'Adam',
}))
const columns = [{ accessorKey: 'name', header: 'Name' }]
const plugins = [
  pagination({ pageSizes: [10, 25, 50, 100] }),
  columnFiltering({ debounceMs: 0 }),
]
const more = [...plugins, headerActionMenu({ mode: 'always' })]
function Grid({
  menu = false,
  stock = false,
  host,
}: {
  menu?: boolean
  stock?: boolean
  host?: HTMLElement
}) {
  const table = useCreateTable({
    columns,
    data,
    plugins: menu ? more : plugins,
  })
  return (
    <div style={{ height: 350 }}>
      <DataGrid
        table={table}
        themeClassName="product-theme"
        style={{ '--qrl-comp-z-index-popup': 1520 }}
        portalContainer={host}
        components={stock ? undefined : components}
      />
    </div>
  )
}
const panel = () =>
  document.querySelector<HTMLElement>('[data-testid=filter-panel]')
const option = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('[role=option]')].find(
    o => o.textContent?.trim() === text,
  )

test('Select changes page size without requesting PageSizeSelect, then a stock grid requests it', async () => {
  await holdModule(MODULE.pageSize)
  const host = document.createElement('aside')
  document.body.append(host)
  try {
    const view = await render(<Grid host={host} />)
    const trigger = () =>
      view.container.querySelector<HTMLElement>('nav [role=combobox]')
    await expect.poll(trigger).toBeTruthy()
    const first = trigger()!
    expect(first.getAttribute('aria-label')).toBe('Rows per page')
    await userEvent.click(first)
    await expect.poll(() => option('50')).toBeTruthy()
    const layer = option('50')!.closest<HTMLElement>('.product-theme')!
    expect(host.contains(layer)).toBe(true)
    expect(getComputedStyle(layer).zIndex).toBe('1520')
    await userEvent.click(option('50')!)
    await expect
      .poll(
        () =>
          view.container.querySelector('[data-testid=pagination-range]')
            ?.textContent,
      )
      .toContain('1–50')
    expect(trigger() === first).toBe(true)
    expect(await heldRequests(MODULE.pageSize)).toBe(0)
    const stock = await render(<Grid stock />)
    await expect.poll(() => heldRequests(MODULE.pageSize)).toBe(1)
    await releaseModule(MODULE.pageSize)
    await expect
      .poll(() =>
        stock.container.querySelector('[data-testid=page-size-select]'),
      )
      .toBeTruthy()
    expect(trigger() === first).toBe(true)
    await view.unmount()
    expect(host.childElementCount).toBe(0)
  } finally {
    await releaseModule(MODULE.pageSize)
    host.remove()
  }
})

test.each([false, true])(
  'Select keeps the operator menu inside its parent, header menu = %s',
  async menu => {
    const { container } = await render(<Grid menu={menu} />)
    const head = () =>
      container.querySelector<HTMLElement>(
        '.data-grid__head-cell[data-column-id=name]',
      )
    await expect.poll(head).toBeTruthy()
    if (menu) {
      await userEvent.hover(head()!)
      await humanClick(head()!.querySelector('[data-action-menu]')!)
      const item = () =>
        [...document.querySelectorAll<HTMLElement>('[role=menuitem]')].find(
          o => o.textContent?.trim() === 'Filter',
        )
      await expect.poll(item).toBeTruthy()
      await humanClick(item()!)
    } else await humanClick(head()!.querySelector('.column-filter__button')!)
    const operator = () =>
      panel()?.querySelector<HTMLElement>('[role=combobox]')
    await expect.poll(operator).toBeTruthy()
    const trigger = operator()!
    expect(trigger.getAttribute('aria-label')).toBe('Condition')
    await userEvent.click(trigger)
    await expect.poll(() => option('Equals')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.activeElement === trigger).toBe(true)
    await expect.poll(() => option('Equals')).toBeUndefined()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => option('Equals')).toBeTruthy()
    await userEvent.click(option('Equals')!)
    await expect.poll(() => document.activeElement === trigger).toBe(true)
    await userEvent.fill(
      panel()!.querySelector('[data-testid=filter-value]')!,
      'Ada',
    )
    await expect
      .poll(() => container.querySelectorAll('.data-grid__body-row').length)
      .toBe(1)
    await userEvent.keyboard('{Escape}')
    await expect.poll(panel).toBeNull()
    if (menu)
      await expect
        .poll(() => document.querySelector('[role=menuitem]'))
        .toBeTruthy()
  },
)
