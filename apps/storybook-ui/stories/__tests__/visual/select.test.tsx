import { useState } from 'react'
import { composeStories } from '@storybook/react-vite'
import { expect, test, onTestFinished } from 'vitest'
import { userEvent, page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Select, type SelectProps, type SelectOption } from '@quarelle/ui'
import * as stories from '../../UI.Select.stories'

const {
  SelectVariants: Variants,
  SelectLimits: Limits,
  SelectKeyboard: Keyboard,
  SelectOverflow: Overflow,
  SelectLongValues: LongValues,
  SelectLargeList: LargeList,
} = composeStories(stories)
const buttons = () =>
  Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      'button[aria-haspopup="dialog"]',
    ),
  )
const list = () => document.querySelector<HTMLElement>('[role=listbox]')
const options = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role=option]'))
const search = () =>
  document.querySelector<HTMLInputElement>('input[type=search]')!
const summary = (button: HTMLElement) =>
  button.querySelector('[data-summary]')!.textContent
const active = () =>
  document.getElementById(list()!.getAttribute('aria-activedescendant')!)
    ?.dataset.optionIndex
async function open(button: HTMLElement) {
  await userEvent.click(button)
  await expect.poll(list).not.toBeNull()
}
async function closed() {
  await expect.poll(list).toBeNull()
}
test('Select instances sharing options keep separate selections', async () => {
  const shared = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ]
  function Field({ label }: { label: string }) {
    const [value, setValue] = useState<string | null>('a')
    return (
      <Select<string>
        label={label}
        options={shared}
        value={value}
        onValueChange={setValue}
      />
    )
  }
  await render(
    <div className="qrl-theme">
      <Field label="First" />
      <Field label="Second" />
    </div>,
  )
  const [first, second] = buttons()
  await open(first!)
  await userEvent.click(options()[1]!)
  await closed()
  expect(summary(first!)).toContain('Beta')
  expect(summary(second!)).toContain('Alpha')
  await open(second!)
  expect(options().map(o => o.getAttribute('aria-selected'))).toEqual([
    'true',
    'false',
  ])
  await userEvent.keyboard('{Escape}')
  await closed()
})

test('SELX1: one choice closes, several stay open in both search modes', async () => {
  await render(<Variants />)
  expect(buttons()).toHaveLength(4)
  for (const [i, trigger] of buttons().entries()) {
    const before = summary(trigger)
    await open(trigger)
    expect(!!search()).toBe(i >= 2)
    await userEvent.click(options()[1]!)
    if (i % 2) {
      expect(options()[1]!.getAttribute('aria-selected')).toBe('true')
      expect(
        options().filter(o => o.getAttribute('aria-selected') === 'true'),
      ).toHaveLength(3)
      await userEvent.keyboard('{Escape}')
    }
    await closed()
    expect(summary(trigger)).not.toBe(before)
  }
})
// ADR 0183, PK37. The popup owns the distance between adjacent blocks.
function expectSearchSpacing() {
  const field = search().closest<HTMLElement>('[data-search-field]')!
  const results = field.parentElement!.querySelector<HTMLElement>(
    '[data-popup-search-results]',
  )!
  const spacing =
    2 *
    parseFloat(
      getComputedStyle(field).getPropertyValue('--qrl-comp-popup-padding'),
    )
  expect(results.offsetTop - field.offsetTop - field.offsetHeight).toBe(spacing)
}
test('SELX2: empty results, highlight and selected keys survive filtering', async () => {
  type Key = number | string | boolean
  const items = [
    { value: 0, label: 'Moscow' },
    { value: false, label: 'Kazan' },
    { value: 1, label: 'Omsk' },
    { value: '1', label: 'Samara' },
  ]
  const changes: Key[][] = []
  function Search() {
    const [value, setValue] = useState<Key[]>([0, 1])
    return (
      <Select<Key>
        label="Warehouses"
        searchable
        multiple
        options={items}
        value={value}
        onValueChange={next => {
          changes.push([...next])
          setValue(next)
        }}
      />
    )
  }
  await render(
    <div className="qrl-theme">
      <Search />
    </div>,
  )
  const trigger = buttons()[0]!
  await open(trigger)
  await expect.poll(() => document.activeElement === search()).toBe(true)
  expectSearchSpacing()
  const selectedKeys = () =>
    options()
      .filter(option => option.getAttribute('aria-selected') === 'true')
      .map(
        option => items.find(item => item.label === option.textContent)?.value,
      )
  expect(selectedKeys()).toEqual([0, 1])
  const term = options()[1]!.textContent!.slice(0, 3)
  await userEvent.fill(search(), 'xyz404')
  await closed()
  expectSearchSpacing()
  await userEvent.fill(search(), term)
  await expect.poll(() => options().length).toBe(1)
  expect(list()!.querySelector('mark')?.textContent).toBe(term)
  expect(document.activeElement).toBe(search())
  await userEvent.click(options()[0]!)
  await userEvent.keyboard('{Escape}')
  await closed()
  await open(trigger)
  expect(search().value).toBe('')
  expect(selectedKeys()).toEqual([0, false, 1])
  expect(changes).toHaveLength(1)
  expect(changes[0]).toHaveLength(3)
  expect(changes[0]).toEqual(expect.arrayContaining([0, false, 1]))
})
test('SELX3: minimum waits for exit, blocked additions and replacement work through the portal', async () => {
  await render(<Limits />)
  const count = document.querySelector<HTMLElement>('[role=status]')!
  expect(count.textContent).toMatch(/2 \/ 2$/)
  const before = count.getBoundingClientRect()
  const trigger = buttons()[0]!
  await open(trigger)
  expectSearchSpacing()
  expect(count.isConnected).toBe(true)
  expect(count.getBoundingClientRect().top).toBe(before.top)
  expect(options()[1]!.getAttribute('aria-disabled')).toBe('true')
  await userEvent.click(options()[0]!)
  search().focus()
  expect(trigger.getAttribute('aria-invalid')).toBeNull()
  await userEvent.keyboard('{Escape}')
  await closed()
  await expect.poll(() => document.activeElement === trigger).toBe(true)
  expect(trigger.getAttribute('aria-invalid')).toBeNull()
  await userEvent.keyboard('{Tab}')
  await expect.poll(() => trigger.getAttribute('aria-invalid')).toBe('true')
  expect(count.textContent).toMatch(/1 \/ 2$/)
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(trigger)
  await open(trigger)
  await userEvent.click(options()[1]!)
  await userEvent.keyboard('{Escape}')
  await closed()
  expect(trigger.getAttribute('aria-invalid')).toBeNull()
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('button[type=submit]')!,
  )
  expect(document.querySelector('output')).not.toBeNull()
})
test('SELX4: arrows skip disabled rows, Enter and Space commit, Escape preserves changes', async () => {
  await render(<Keyboard />)
  const first = buttons()[0]!
  const second = buttons()[1]!
  first.focus()
  await userEvent.keyboard('{ArrowDown}')
  await expect
    .poll(() => !!list() && document.activeElement === list())
    .toBe(true)
  await userEvent.keyboard('{ArrowDown}')
  expect(active()).toBe('2')
  const name = options()[2]!.textContent
  await userEvent.keyboard('{Enter}')
  await closed()
  expect(summary(first)).toBe(name)
  await expect.poll(() => document.activeElement === first).toBe(true)
  await userEvent.keyboard('{Tab}{Enter}')
  await expect
    .poll(() => !!list() && document.activeElement === list())
    .toBe(true)
  await userEvent.keyboard('{End} ')
  const last = options().at(-1)!.textContent!
  await userEvent.keyboard('{Escape}')
  await closed()
  expect(summary(second)).toContain(last)
  await expect.poll(() => document.activeElement === second).toBe(true)
})
test('long selected values retain their full names across widths, focus and selection changes', async () => {
  const viewport = { width: innerWidth, height: innerHeight }
  await page.viewport(840, 650)
  onTestFinished(() => page.viewport(viewport.width, viewport.height))
  await render(<LongValues />)
  const fields = buttons()
  const one = fields[0]!,
    all = fields[1]!,
    partial = fields[3]!,
    narrow = fields[4]!,
    count = fields[5]!
  const hint = () => document.querySelector('[data-tooltip-popup]')?.textContent
  await expect.poll(() => summary(all)?.split(', ').length).toBe(2)
  const names = summary(all)!
  expect(summary(partial)).toBe(summary(one))
  expect(partial.querySelector('[data-more]')?.textContent).toBe('+1')
  expect(summary(count)).toMatch(/^(Selected |Выбрано )?2$/)
  expect(count.querySelector('[data-more]')).toBeNull()
  expect(count.getAttribute('aria-label')).toContain(names)
  const clipped = narrow.querySelector('[data-summary]')!
  expect(clipped.scrollWidth).toBeGreaterThan(clipped.clientWidth)
  expect(getComputedStyle(clipped).textOverflow).toBe('ellipsis')
  for (const field of fields) {
    expect(field.offsetHeight).toBe(one.offsetHeight)
    expect(field.scrollWidth).toBe(field.clientWidth)
    const arrow = field.querySelector('svg')!.getBoundingClientRect()
    expect(arrow.right).toBeLessThanOrEqual(field.getBoundingClientRect().right)
    expect(arrow.left).toBeGreaterThanOrEqual(
      field.querySelector('[data-summary]')!.getBoundingClientRect().right,
    )
  }
  partial.focus()
  await userEvent.tab()
  await expect.poll(hint).toBe(summary(one))
  await userEvent.tab()
  await expect.poll(hint).toBe(names)
  await userEvent.keyboard('{Enter}')
  await expect.poll(list).not.toBeNull()
  await expect.poll(hint).toBeUndefined()
  await userEvent.keyboard('{Escape}')
  await closed()
  expect(document.activeElement).toBe(count)
  await open(count)
  await userEvent.click(options()[1]!)
  await userEvent.keyboard('{Escape}')
  await closed()
  for (const field of [all, partial, count]) {
    expect(summary(field)).toBe(summary(one))
    expect(field.querySelector('[data-more]')).toBeNull()
  }
})

test('SELX5: whole labels, exact hidden count and tooltip at a constant height', async () => {
  const viewport = { width: innerWidth, height: innerHeight }
  await page.viewport(720, 540)
  onTestFinished(() => page.viewport(viewport.width, viewport.height))
  await render(<Overflow />)
  const field = buttons()[0]!
  const slider = document.querySelector<HTMLInputElement>('input[type=range]')!
  const height = field.offsetHeight
  const more = () => field.querySelector('[data-more]')?.textContent
  await expect.poll(more).toMatch(/^\+\d+$/)
  expect(summary(field)!.split(', ').length + Number(more())).toBe(6)
  slider.focus()
  await userEvent.keyboard('{Home}')
  await expect.poll(() => summary(field)).toMatch(/6$/)
  expect(field.offsetHeight).toBe(height)
  await userEvent.hover(field)
  await expect
    .poll(() => document.querySelector('[data-tooltip-popup]')?.textContent)
    .toContain(', ')
  const popup = document.querySelector<HTMLElement>('[data-tooltip-popup]')!
  await userEvent.hover(popup)
  expect(getComputedStyle(popup).userSelect).toBe('text')
  await userEvent.unhover(popup)
  await expect
    .poll(() => document.querySelector('[data-tooltip-popup]'))
    .toBeNull()
  slider.focus()
  await userEvent.keyboard('{Tab}')
  await expect
    .poll(() => document.querySelector('[data-tooltip-popup]')?.textContent)
    .toContain(', ')
  slider.focus()
  await userEvent.keyboard('{End}')
  await expect.poll(() => summary(field)?.split(', ').length).toBe(6)
  expect(more()).toBeUndefined()
  expect(field.offsetHeight).toBe(height)
})
test('SELX6: End reaches row 10000 without mounting the entire collection', async () => {
  await render(<LargeList />)
  expect(buttons()).toHaveLength(2)
  for (const trigger of buttons()) {
    await open(trigger)
    await expect
      .poll(
        () =>
          document.activeElement === list() ||
          document.activeElement === search(),
      )
      .toBe(true)
    if (search()) await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{End}')
    await expect.poll(active).toBe('9999')
    expect(options().length).toBeLessThan(40)
    await expect
      .poll(() => {
        const box = list()!.getBoundingClientRect()
        const last = document
          .getElementById(list()!.getAttribute('aria-activedescendant')!)!
          .getBoundingClientRect()
        return last.top >= box.top - 1 && last.bottom <= box.bottom + 1
      })
      .toBe(true)
    await userEvent.keyboard('{Enter}')
    if (list()) await userEvent.keyboard('{Escape}')
    await closed()
    expect(summary(trigger)).toContain('10000')
  }
})

test('SELP1: public typed keys, empty selection, details and reselect without a duplicate event', async () => {
  type K = number | string | boolean
  const options: SelectOption<K>[] = [
    { value: 0, label: 'Zero' },
    { value: false, label: 'False' },
    { value: '0', label: 'String' },
  ]
  const changes: K[] = []
  const props: SelectProps<K> = {
    getOptionContent: ({ option }) => ({
      end: option.value === 0 ? 0 : undefined,
    }),
    label: 'Choice',
    options,
    value: null,
    onValueChange: key => changes.push(key),
  }
  const view = await render(<Select<K> {...props} />)
  const button = buttons()[0]!
  expect(summary(button)).toBe('Select')
  await open(button)
  expect(list()!.querySelector('[data-listbox-end]')?.textContent).toBe('0')
  await userEvent.click(list()!.querySelectorAll('[role=option]')[1]!)
  await closed()
  expect(changes).toEqual([false])
  await view.rerender(<Select<K> {...props} value={false} />)
  expect(summary(button)).toBe('False')
  await open(button)
  await userEvent.keyboard('{Enter}')
  await closed()
  expect(changes).toEqual([false])
  await open(button)
  await userEvent.click(list()!.querySelectorAll('[role=option]')[2]!)
  expect(changes).toEqual([false, '0'])
})
