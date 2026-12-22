import { forwardRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { InputBase } from '@mui/material'
import { Combobox } from '@base-ui/react/combobox'
import {
  DataGrid,
  useCreateTable,
  type UiRoleProps,
  type UiComponents,
} from '@quarelle/core'
import { quickSearch, columnFiltering } from '@quarelle/plugins'
import { Field, IconButton } from '@quarelle/ui'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { PageNumberInput } from '../../../../../libs/plugins/features/pagination/src/PageNumbers'
import { SearchField } from '../../../../../libs/ui/field/src/search/SearchField'
import { humanClick } from '../helpers'

const MaterialField = forwardRef<HTMLInputElement, UiRoleProps['Field']>(
  function MaterialField({ start, end, invalid, ...input }, ref) {
    return (
      <InputBase
        data-adapter=""
        fullWidth
        inputRef={ref}
        inputProps={{ ...input, size: 1 }}
        disabled={input.disabled}
        error={invalid}
        startAdornment={start}
        endAdornment={end}
      />
    )
  },
)
const components: UiComponents = {
  Field: MaterialField,
  IconButton: (props: UiRoleProps['IconButton']) => (
    <IconButton {...props} data-custom-action="" />
  ),
}
const columns = [
  { accessorKey: 'name', header: 'Name' },
  { id: 'age', accessorKey: 'age', header: 'Age', dataType: 'number' as const },
]
const data = [
  { name: 'Ada', age: 30 },
  { name: 'Grace', age: 35 },
]
const plugins = [
  quickSearch({ debounceMs: 0 }),
  columnFiltering({ debounceMs: 0 }),
]
function Grid({ custom = false }) {
  const table = useCreateTable({
    columns,
    data,
    plugins,
    getRowId: row => row.name,
  })
  return (
    <div style={{ height: 260 }}>
      <DataGrid table={table} components={custom ? components : undefined} />
    </div>
  )
}

test('Field keeps toolbar navigation, filtering, custom clear and focus local to one grid', async () => {
  const { container } = await render(
    <>
      <Grid custom />
      <Grid />
    </>,
  )
  const inputs = () =>
    container.querySelectorAll<HTMLInputElement>(
      'input[data-testid=quick-search]',
    )
  await expect.poll(() => inputs().length).toBe(2)
  const input = inputs()[0]!
  expect(input.closest('[data-adapter]')).toBeTruthy()
  expect(inputs()[1]!.closest('[data-field-frame]')).toBeTruthy()
  expect(
    document.getElementById(input.getAttribute('aria-describedby')!),
  ).toBeTruthy()
  const rows = () => container.querySelectorAll('.data-grid__body-row').length
  await expect.poll(rows).toBe(4)
  await userEvent.fill(input, 'Ada')
  await expect.poll(rows).toBe(3)
  await userEvent.keyboard('{Home}')
  expect(input.selectionStart).toBe(0)
  const clear = container.querySelector(
    '[data-testid=quick-search-clear][data-custom-action]',
  )!
  await userEvent.click(clear)
  expect(inputs()[0] === input && document.activeElement === input).toBe(true)
  expect(input.value).toBe('')
  await expect.poll(rows).toBe(4)
})

test('Field reaches the column filter portal and applies the condition', async () => {
  const { container } = await render(<Grid custom />)
  const trigger = () =>
    container.querySelector<HTMLElement>('.column-filter__button')
  await expect.poll(trigger).not.toBeNull()
  await humanClick(trigger()!)
  const filter = () =>
    document.querySelector<HTMLInputElement>(
      '[data-testid=filter-panel] [data-adapter] input',
    )
  await expect.poll(filter).not.toBeNull()
  await userEvent.fill(filter()!, 'Ada')
  await expect
    .poll(() => container.querySelectorAll('.data-grid__body-row').length)
    .toBe(1)
  await userEvent.keyboard('{Escape}')
})

test('Field preserves page editing and leaves standalone inputs alone', async () => {
  const change = vi.fn()
  const { container } = await render(
    <UiComponentsProvider components={components}>
      <PageNumberInput pageIndex={0} pageCount={121} onChange={change} />
      <Field aria-label="Custom" start="unit" />
      <SearchField aria-label="Independent" />
    </UiComponentsProvider>,
  )
  expect(container.querySelectorAll('[data-adapter]').length).toBe(1)
  const input = container.querySelector<HTMLInputElement>(
    '[data-adapter] input',
  )!
  expect(input.inputMode).toBe('numeric')
  await userEvent.fill(input, '30')
  await userEvent.keyboard('{Escape}')
  expect(input.value).toBe('1')
  expect(change).not.toHaveBeenCalled()
  await userEvent.fill(input, '121')
  expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth + 1)
  await userEvent.keyboard('{Enter}')
  expect(change).toHaveBeenCalledWith(120)
})

test('Field keeps the active option and keyboard selection in an editor', async () => {
  const change = vi.fn()
  const { container } = await render(
    <UiComponentsProvider components={components}>
      <Combobox.Root items={['Ada', 'Grace']} onValueChange={change}>
        <SearchField gridField render={<Combobox.Input />} aria-label="Find" />
        <Combobox.Portal>
          <Combobox.Positioner>
            <Combobox.Popup>
              <Combobox.List>
                {item => (
                  <Combobox.Item key={item} value={item}>
                    {item}
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </UiComponentsProvider>,
  )
  const input = container.querySelector<HTMLInputElement>(
    '[data-adapter] input',
  )!
  expect(input.getAttribute('role')).toBe('combobox')
  await userEvent.fill(input, 'Gra')
  await expect.poll(() => input.getAttribute('aria-expanded')).toBe('true')
  await userEvent.keyboard('{ArrowDown}')
  await expect
    .poll(
      () =>
        document.getElementById(input.getAttribute('aria-activedescendant')!)
          ?.textContent,
    )
    .toBe('Grace')
  await userEvent.keyboard('{Enter}')
  expect(change.mock.calls[0]?.[0]).toBe('Grace')
})

test('Field preserves the number filter error and the input while correcting it', async () => {
  const { container } = await render(<Grid custom />)
  const trigger = () =>
    container.querySelector<HTMLElement>(
      '.data-grid__head-cell[data-column-id="age"] .column-filter__button',
    )
  await expect.poll(trigger).not.toBeNull()
  await humanClick(trigger()!)
  const filter = () =>
    document.querySelector<HTMLInputElement>(
      '[data-testid=filter-panel] [data-adapter] input',
    )
  await expect.poll(filter).not.toBeNull()
  const input = filter()!
  expect(input.inputMode).toBe('decimal')
  await userEvent.fill(input, 'wrong')
  await expect.poll(() => input.getAttribute('aria-invalid')).toBe('true')
  expect(
    document
      .getElementById(input.getAttribute('aria-describedby')!)
      ?.getAttribute('role'),
  ).toBe('alert')
  await userEvent.fill(input, '30')
  await expect.poll(() => input.getAttribute('aria-invalid')).not.toBe('true')
  expect(input.hasAttribute('aria-describedby')).toBe(false)
  expect(input === filter() && document.activeElement === input).toBe(true)
  await userEvent.keyboard('{Escape}')
})
