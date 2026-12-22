import { composeStories } from '@storybook/react-vite'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../UI.Combobox.stories'
import { Combobox, type ComboboxOption } from '@quarelle/ui'

const {
  ComboboxVariants: Variants,
  ComboboxLimits: Limits,
  ComboboxLargeList: LargeList,
  ComboboxSingle: Single,
  ComboboxFixed: Fixed,
  ComboboxOverflow: Overflow,
  ComboboxLongValues: LongValues,
} = composeStories(stories)
const input = () => document.querySelector<HTMLInputElement>('[role=combobox]')!
const rows = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role=option]'))
const active = () =>
  document.getElementById(input().getAttribute('aria-activedescendant')!)

const popup = () => document.querySelector<HTMLElement>('[data-tooltip-popup]')

test('CBO5: long selected names remain readable in both modes without pushing the search or clear button out', async () => {
  const view = await render(<LongValues />)
  const fields =
    view.container.querySelectorAll<HTMLInputElement>('[role=combobox]')
  const [wide, , single, multiple] = Array.from(fields)
  await expect
    .poll(
      () =>
        multiple!.parentElement!.parentElement!.querySelector('[data-summary]')
          ?.textContent,
    )
    .toMatch(/^(Selected |Выбрано )?2$/)
  expect(wide!.scrollWidth).toBe(wide!.clientWidth)
  expect(single!.value).toBe(wide!.value)
  expect(single!.scrollWidth).toBeGreaterThan(single!.clientWidth)
  expect(getComputedStyle(single!).textOverflow).toBe('ellipsis')
  await userEvent.hover(single!)
  await expect.poll(() => popup()?.textContent).toBe(single!.value)
  const clear = single!.parentElement!.querySelector('button')!
  expect(clear.getBoundingClientRect().right).toBeLessThanOrEqual(
    single!.parentElement!.getBoundingClientRect().right,
  )
  await userEvent.click(single!)
  await expect.poll(popup).toBeNull()
  await userEvent.keyboard('{End}')
  await expect.poll(() => single!.scrollLeft).toBeGreaterThan(0)
  await userEvent.keyboard('{Escape}')
  await userEvent.click(multiple!)
  const frame = multiple!.parentElement!
  const tags = frame.querySelectorAll<HTMLElement>('[data-tag]')
  expect(tags).toHaveLength(2)
  for (const tag of tags) {
    const text = tag.firstElementChild!
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
  }
  expect(tags[0]!.querySelector('button')!.offsetWidth).toBe(20)
  expect(tags[1]!.querySelector('button')).toBeNull()
  expect(frame.scrollWidth).toBe(frame.clientWidth)
  await userEvent.keyboard('x')
  expect(multiple!.value).toBe('x')
  expect(frame.scrollWidth).toBe(frame.clientWidth)
  expect(multiple!.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    frame.getBoundingClientRect().bottom + 1,
  )
})

test('CBO6: arrows read a clipped fixed selection and return to the empty search', async () => {
  const view = await render(<LongValues />)
  const fields =
    view.container.querySelectorAll<HTMLInputElement>('[role=combobox]')
  const wide = fields[1]!,
    narrow = fields[3]!
  await userEvent.click(wide)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(
    wide.parentElement!.querySelector('[data-tag] button'),
  )
  await userEvent.keyboard('{Escape}')
  // Avoid leaving a pointer over the first tag as the field expands.
  // This scenario reads the last tag through keyboard focus.
  narrow.focus()
  const frame = narrow.parentElement!
  await expect.poll(() => frame.querySelectorAll('[data-tag]').length).toBe(2)
  const fixed = frame.querySelector<HTMLElement>(
    '[data-tag]:not([data-removable]) [data-tag-label]',
  )!
  expect(fixed.tabIndex).toBe(-1)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(fixed)
  await expect.poll(() => popup()?.textContent).toBe(fixed.textContent)
  await userEvent.keyboard('{Delete}{Backspace}')
  expect(document.activeElement).toBe(fixed)
  expect(frame.querySelectorAll('[data-tag]')).toHaveLength(2)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(frame.querySelector('[data-tag] button'))
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(fixed)
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(narrow)
  expect(narrow.value).toBe('')
})

test('CBO7: Backspace skips fixed labels, while ArrowLeft still reaches them after the last removal', async () => {
  const view = await render(<LongValues />)
  const field =
    view.container.querySelectorAll<HTMLInputElement>('[role=combobox]')[3]!
  const frame = field.parentElement!
  await userEvent.click(field)
  await userEvent.keyboard('ab{ArrowLeft}{Backspace}')
  expect(field.value).toBe('b')
  await userEvent.keyboard('{End}{Backspace}')
  expect(document.activeElement).toBe(field)
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(frame.querySelector('[data-tag] button'))
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(field)
  expect(frame.querySelectorAll('[data-tag]')).toHaveLength(1)
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(field)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(frame.querySelector('[data-tag-label]'))
  await userEvent.keyboard('{Escape}')
  expect(document.activeElement).toBe(field)
})

test('CBO1: read the full selection without entering edit mode', async () => {
  await render(<Overflow />)
  const field = input()
  const values = document.getElementById(field.id + '-values')!.textContent
  expect(values?.split(', ')).toHaveLength(15)
  await userEvent.hover(field)
  await expect.poll(() => popup()?.textContent).toBe(values)
  await userEvent.hover(popup()!)
  expect(getComputedStyle(popup()!).userSelect).toBe('text')
  expect(document.activeElement).not.toBe(field)
  await userEvent.click(field)
  await expect.poll(popup).toBeNull()
  expect(document.activeElement).toBe(field)
})

test.each([true, false])(
  'CBO2: hide the hint when labels fit (multiple=%s)',
  async multiple => {
    const label = 'Central distribution warehouse'
    await render(
      <div data-container="" style={{ width: 120 }}>
        <Combobox<number>
          label="Warehouse"
          options={[{ value: 1, label }]}
          onValueChange={vi.fn()}
          {...(multiple
            ? { multiple: true as const, value: [1] }
            : { value: 1 })}
        />
      </div>,
    )
    const field = input()
    await userEvent.hover(field)
    await expect.poll(() => popup()?.textContent).toBe(label)
    field.closest<HTMLElement>('[data-container]')!.style.width = '500px'
    await expect.poll(popup).toBeNull()
  },
)

test('IME Enter confirms text before a separate Enter selects an option', async () => {
  const change = vi.fn()
  await render(
    <Combobox
      label="City"
      options={[{ value: 1, label: 'Tokyo' }]}
      value={null}
      onValueChange={change}
    />,
  )
  await userEvent.click(input())
  await userEvent.keyboard('{ArrowDown}')
  await expect
    .poll(() => input().getAttribute('aria-activedescendant'))
    .toBeTruthy()
  for (const flags of [{ isComposing: true }, { keyCode: 229 }]) {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 'Enter',
      ...flags,
    })
    input().dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(change).not.toHaveBeenCalled()
    expect(input().getAttribute('aria-expanded')).toBe('true')
  }
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => change.mock.calls).toEqual([[1]])
})

test('CBP1: only leaving an edited empty value clears the selection', async () => {
  const change = vi.fn()
  await render(
    <Combobox
      lang="ru"
      label="Склад"
      options={[
        { value: 0, label: 'Москва' },
        { value: 1, label: 'Казань' },
      ]}
      virtualized={false}
      value={0}
      onValueChange={change}
    />,
  )
  await userEvent.clear(input())
  expect(change).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(input().value).toBe('Москва')
  await userEvent.clear(input())
  await userEvent.keyboard('zzz')
  expect(rows()).toHaveLength(0)
  input().blur()
  await expect.poll(() => input().value).toBe('Москва')
  await userEvent.clear(input())
  await userEvent.keyboard('{Tab}')
  await expect.poll(() => change.mock.calls).toEqual([[null]])
})
test('choose with pointer, then clear explicitly', async () => {
  await render(<Single />)
  await userEvent.click(input())
  const next = rows()[1]!
  const name = next.textContent
  await userEvent.click(next)
  expect(input().value).toBe(name)
  await userEvent.click(document.querySelector<HTMLButtonElement>('button')!)
  expect(input().value).toBe('')
})
test('CBX4: clearing leaves no active option until navigation, hover or a new search', async () => {
  await render(<Single />)
  const field = input()
  await userEvent.click(field)
  const first = rows()[0]!.textContent
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('[data-field-frame] button')!,
  )
  expect(field).not.toHaveAttribute('aria-activedescendant')
  expect(
    rows().some(
      row =>
        row.hasAttribute('data-highlighted') || row.ariaSelected === 'true',
    ),
  ).toBe(false)
  await userEvent.keyboard('{Enter}')
  expect(field.value).toBe('')
  expect(field.getAttribute('aria-expanded')).toBe('true')
  await userEvent.keyboard('{ArrowDown}')
  expect(active()).toBe(rows()[0])
  await userEvent.hover(rows()[1]!)
  await expect.poll(active).toBe(rows()[1])
  await userEvent.fill(field, first!)
  expect(active()?.textContent).toBe(first)
  await userEvent.clear(field)
  expect(active()).toBeNull()
  await userEvent.keyboard('{ArrowUp}')
  expect(active()).toBe(rows().at(-1))
  await userEvent.keyboard('{Enter}')
  await userEvent.clear(field)
  await userEvent.keyboard('{Tab}')
  await userEvent.click(field)
  expect(field.value).toBe('')
  expect(active()).toBeNull()
})
test('CBP2: clearing the filter preserves multiple selections', async () => {
  await render(<Limits />)
  await userEvent.click(input())
  await userEvent.click(rows()[1]!)
  await userEvent.keyboard('zzz')
  await userEvent.clear(input())
  expect(active()).toBeNull()
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard('{Escape}')
  await userEvent.click(input())
  expect(rows().filter(r => r.ariaSelected === 'true')).toHaveLength(2)
  await userEvent.click(rows()[3]!)
  expect(rows()[4]!.ariaDisabled).toBe('true')
  await userEvent.click(rows()[0]!)
  expect(rows()[4]!.ariaDisabled).not.toBe('true')
})
test('CBP3: input retains focus and references a mounted, enabled option', async () => {
  await render(<LargeList />)
  await userEvent.click(input())
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(active()?.getAttribute('aria-posinset')).toBe('4')
  await userEvent.keyboard('{ArrowDown}'.repeat(18))
  await expect.poll(() => active()?.getAttribute('aria-posinset')).toBe('22')
  expect(document.activeElement).toBe(input())
  expect(rows().length).toBeLessThan(40)
  expect(active()?.getAttribute('aria-setsize')).toBe('10000')
  const name = active()!.textContent
  await userEvent.keyboard('{Enter}')
  expect(input().value).toBe(name)
})
test('CBX1: public typed keys keep their identity and render end content', async () => {
  type K = string | number | boolean
  const options: ComboboxOption<K>[] = [
    { value: 1, label: 'One' },
    { value: '1', label: 'String' },
    { value: false, label: 'False' },
  ]
  const change = vi.fn()
  await render(
    <Combobox<K>
      multiple
      label="Items"
      options={options}
      getOptionContent={({ option }) => ({
        end: option.value === 1 ? 0 : undefined,
      })}
      value={[1, false]}
      onValueChange={change}
    />,
  )
  await userEvent.click(input())
  expect(rows()[0]!.textContent).toContain('0')
  await userEvent.click(rows()[1]!)
  expect(change.mock.calls).toEqual([[[1, false, '1']]])
})
test('CBX2: a newly fixed option and a selected disabled option survive list and keyboard removal', async () => {
  await render(<Fixed />)
  await userEvent.click(input())
  const actions = () => document.querySelectorAll('[data-tag] button')
  expect(actions()).toHaveLength(1)
  expect(rows()[2]!.ariaDisabled).toBe('true')
  expect(rows()[1]!.ariaDisabled).not.toBe('true')
  await userEvent.click(rows()[1]!)
  expect(rows()[1]!.ariaDisabled).toBe('true')
  expect(rows()[1]!.ariaSelected).toBe('true')
  expect(rows()[3]!.ariaDisabled).toBe('true')
  // Playwright waits for aria-disabled to clear. Dispatch directly to exercise the handler guard.
  rows()[1]!.click()
  expect(rows()[1]!.ariaSelected).toBe('true')
  expect(actions()).toHaveLength(1)
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(actions()[0])
  await userEvent.keyboard('{Backspace}{Backspace}')
  expect(document.activeElement).toBe(input())
  expect(actions()).toHaveLength(0)
  expect(document.querySelectorAll('[data-tag]')).toHaveLength(2)
  expect(rows()[3]!.ariaDisabled).not.toBe('true')
})
test('CBX3: minimum blocks submission until selection is valid', async () => {
  await render(<Limits />)
  const submit = document.querySelector<HTMLButtonElement>(
    'button[type=submit]',
  )!
  await userEvent.click(submit)
  expect(input().getAttribute('aria-invalid')).toBe('true')
  expect(document.activeElement).toBe(input())
  expect(document.querySelector('output')).toBeNull()
  await userEvent.click(rows()[1]!)
  await userEvent.keyboard('{Escape}')
  await userEvent.click(submit)
  expect(document.querySelector('output')).not.toBeNull()
})

test('Variants keeps the canvas and labels in place when multiple selection expands', async () => {
  const { container } = await render(
    <div style={{ width: 300 }}>
      <Variants />
    </div>,
  )
  const grid = container.querySelector<HTMLElement>('[data-variant-grid]')!
  const fields = grid.querySelectorAll<HTMLInputElement>('[role=combobox]')
  const layout = () => [
    grid.offsetHeight,
    grid.scrollLeft,
    ...Array.from(grid.children, child => child.getBoundingClientRect().top),
  ]
  const initial = layout()
  expect(grid.scrollWidth).toBe(grid.clientWidth)
  await userEvent.click(fields[1]!)
  expect(grid.querySelectorAll('[data-tag]').length).toBeGreaterThan(1)
  expect(layout()).toEqual(initial)
  await userEvent.click(fields[0]!)
  expect(layout()).toEqual(initial)
})

test('Overflow reserves three tag rows before focus and keeps the story height on blur', async () => {
  const { container } = await render(<Overflow />)
  const field = input()
  const layout = () => [
    container.offsetHeight,
    field.closest('[data-field-frame]')!.getBoundingClientRect().top,
  ]
  const initial = layout()
  await userEvent.click(field)
  expect(container.querySelectorAll('[data-tag]').length).toBe(15)
  expect(layout()).toEqual(initial)
  field.blur()
  await expect.poll(() => container.querySelector('[data-tag]')).toBeNull()
  expect(layout()).toEqual(initial)
})
