import '../../../../../libs/ui/theme/src/theme.css'
import { composeStories } from '@storybook/react-vite'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { expect, onTestFinished, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  Combobox,
  ListBox,
  Select,
  type ListBoxOption,
  type ListBoxProps,
} from '@quarelle/ui'
import * as stories from '../../UI.ListBox.stories'
const { ListBoxVirtualized, ListBoxLimits } = composeStories(stories)

const cities = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Cat' },
  { value: 'd', label: 'Dune' },
]
function activeOption(node: Element) {
  return document.getElementById(node.getAttribute('aria-activedescendant')!)
}

test('LBR1: a full list skips blocked additions after filtering and changing limits', async () => {
  const changes: string[][] = []
  const props = {
    multiple: true as const,
    label: 'City',
    options: cities,
    value: ['c'],
    onValueChange: (v: string[]) => changes.push(v),
  }
  const view = await render(<ListBox {...props} maxSelected={2} />)
  const list = view.getByRole('listbox').element() as HTMLElement
  list.focus()
  await userEvent.keyboard('{End}')
  expect(activeOption(list)?.textContent).toBe('Dune')
  await view.rerender(<ListBox {...props} maxSelected={1} />)
  for (const key of ['Home', 'End', 'ArrowDown', 'ArrowUp']) {
    await userEvent.keyboard('{' + key + '}')
    expect(activeOption(list)?.textContent).toBe('Cat')
  }
  await userEvent.keyboard(' ')
  expect(changes).toEqual([[]])
  await view.rerender(
    <ListBox {...props} maxSelected={1} options={cities.slice(0, 2)} />,
  )
  await userEvent.keyboard('{Home}{ArrowDown}{End}{ArrowUp}{Enter} ')
  expect(list.hasAttribute('aria-activedescendant')).toBe(false)
  expect(document.activeElement).toBe(list)
  expect(changes).toEqual([[]])
  await view.rerender(<ListBox {...props} maxSelected={2} />)
  await userEvent.keyboard('{Home}{ArrowDown}{End}{Enter}')
  expect(changes).toEqual([[], ['c', 'd']])
})

test.each(['Select', 'Combobox'])(
  'LBR2: %s keeps navigation during saving and enforces the limit after saving',
  async kind => {
    const changes: string[][] = []
    const props = {
      multiple: true as const,
      label: 'City',
      options: cities,
      value: ['a'],
      onValueChange: (v: string[]) => changes.push(v),
    }
    const field = (pending: boolean) =>
      kind === 'Select' ? (
        <Select<string>
          {...props}
          pending={pending}
          maxSelected={pending ? 2 : 1}
        />
      ) : (
        <Combobox<string>
          {...props}
          pending={pending}
          maxSelected={pending ? 2 : 1}
          options={[{ ...cities[0]!, removable: false }, ...cities.slice(1)]}
        />
      )
    const view = await render(field(true))
    const control = view.container.querySelector<HTMLElement>(
      kind === 'Select' ? 'button' : '[role=combobox]',
    )!
    await userEvent.click(control)
    const owner = () =>
      kind === 'Select' ? document.querySelector('[role=listbox]')! : control
    await expect.poll(() => document.activeElement === owner()).toBe(true)
    await userEvent.keyboard('{ArrowDown}')
    expect(activeOption(owner())?.textContent).toBe(
      kind === 'Select' ? 'Cat' : 'Dune',
    )
    await userEvent.keyboard('{Enter}')
    expect(changes).toEqual([])
    await view.rerender(field(false))
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(changes).toEqual(kind === 'Select' ? [[]] : [])
    if (kind === 'Combobox')
      expect(owner().hasAttribute('aria-activedescendant')).toBe(false)
  },
)

test('LBX1: public typed keys, details and explicit keyboard selection', async () => {
  type Key = number | string | boolean
  const options: ListBoxOption<Key>[] = [
    { value: 0, label: 'Zero' },
    { value: 1, label: 'One', disabled: true },
    { value: false, label: 'False' },
    { value: '1', label: 'String' },
  ]
  const changes: Key[] = []
  const props: ListBoxProps<Key> = {
    getOptionContent: ({ option }) => ({
      end: option.value === 0 ? 'MSK' : undefined,
    }),
    options,
    label: 'Warehouse',
    value: 0,
    onValueChange: key => changes.push(key),
  }
  const screen = await render(<ListBox<Key> {...props} />)
  const node = screen.getByRole('listbox').element() as HTMLElement
  node.focus()
  expect(node.textContent).toContain('MSK')
  await userEvent.keyboard('{ArrowDown}')
  expect(changes).toEqual([])
  await userEvent.keyboard('{Enter}{End} ')
  expect(changes).toEqual([false, '1'])
  expect(document.activeElement).toBe(node)
})
test('LBX2: virtualized single and multiple keep the last active option visible', async () => {
  const screen = await render(<ListBoxVirtualized />)
  const lists = screen.getByRole('listbox').elements()
  expect(lists).toHaveLength(2)
  for (const list of lists) {
    const node = list as HTMLElement
    node.focus()
    await userEvent.keyboard('{End}')
    await expect
      .poll(() => {
        const item = document.getElementById(
          list.getAttribute('aria-activedescendant') ?? '',
        )
        if (!item) return false
        const box = node.getBoundingClientRect()
        const rect = item.getBoundingClientRect()
        return (
          item.getAttribute('aria-posinset') === '10000' &&
          item.getAttribute('aria-setsize') === '10000' &&
          rect.top >= box.top - 1 &&
          rect.bottom <= box.bottom + 1
        )
      })
      .toBe(true)
    expect(node.querySelectorAll('[role=option]').length).toBeLessThan(40)
    await userEvent.keyboard(' ')
    expect(
      node
        .querySelector('[aria-posinset="10000"]')
        ?.getAttribute('aria-selected'),
    ).toBe('true')
  }
})
test('LBX3: exact count allows replacement and blocks incomplete submission', async () => {
  const screen = await render(<ListBoxLimits />)
  const list = screen.getByRole('listbox').element()
  const items = screen.getByRole('option').elements()
  expect(items[1]!.getAttribute('aria-disabled')).toBe('true')
  await userEvent.click(items[0]!)
  expect(list.getAttribute('aria-invalid')).toBeNull()
  await userEvent.click(screen.getByRole('button').element())
  expect(document.activeElement).toBe(list)
  expect(list.getAttribute('aria-invalid')).toBe('true')
  await userEvent.click(items[1]!)
  expect(list.getAttribute('aria-invalid')).toBeNull()
  await userEvent.click(screen.getByRole('button').element())
  expect(list.closest('form')?.querySelector('output')).toBeTruthy()
})

test('a measured row removed during ResizeObserver delivery does not raise a loop error', async () => {
  const loops: string[] = []
  const onError = (event: ErrorEvent) => {
    if (event.message.includes('ResizeObserver')) loops.push(event.message)
  }
  window.addEventListener('error', onError)
  onTestFinished(() => window.removeEventListener('error', onError))
  const frames = () =>
    new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )

  let search: (query: string) => void = () => {}
  const Results = () => {
    const [query, setQuery] = useState('')
    search = setQuery
    return (
      <div data-testid="resized" style={{ width: 300, height: 300 }}>
        <ListBox
          virtualized
          label="City"
          options={cities.filter(({ label }) => label.includes(query))}
          getOptionContent={({ option }) => ({ end: option.value })}
          value={null}
          onValueChange={() => {}}
        />
      </div>
    )
  }
  const view = await render(<Results />)
  const rows = () => view.getByRole('option').elements().length
  await expect.poll(rows).toBe(4)
  // Let the initial notifications finish. Only the test changes sizes after this.
  await frames()

  const resized = view.getByTestId('resized').element() as HTMLElement
  let removed = 0
  const observer = new ResizeObserver(() => {
    if (resized.offsetWidth !== 200) return
    // Rows leave between two delivery passes of the same frame.
    flushSync(() => search('Cat'))
    removed = 4 - rows()
  })
  onTestFinished(() => observer.disconnect())
  observer.observe(resized)
  await frames()

  resized.style.width = '200px'
  await expect.poll(() => removed).toBe(3)
  await frames()
  expect(loops).toEqual([])
})
