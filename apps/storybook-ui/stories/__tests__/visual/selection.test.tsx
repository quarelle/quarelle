import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { selectionModel } from '../../../../../libs/ui/selection-model/src'
import { useState } from 'react'
import {
  CheckboxGroup,
  RadioGroup,
  ListBox,
  Form,
  Field,
  EmptyState,
} from '@quarelle/ui'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'
import * as lists from '../../UI.ListBox.stories'
import * as groups from '../../UI.CheckboxGroup.stories'

const { ListBoxPlayground, ListBoxVirtualized, ListBoxLimits, ListBoxSearch } =
  composeStories(lists)
const { CheckboxGroupExactCount, CheckboxGroupDynamicLimits } =
  composeStories(groups)
const options = [0, false, 2, 1, '1'].map((value, index) => ({
  value,
  label: 'Warehouse ' + (index + 1),
  disabled: index === 2,
}))
type Key = (typeof options)[number]['value']
function Checks({
  initial = [0],
  minSelected,
  maxSelected,
}: {
  initial?: Key[]
  minSelected?: number
  maxSelected?: number
}) {
  const [value, onValueChange] = useState(initial)
  return (
    <CheckboxGroup<Key>
      aria-label="Warehouses"
      {...{ value, onValueChange, minSelected, maxSelected }}
    >
      {Item =>
        options.map(({ value, label, disabled }) => (
          <Item key={label} value={value} disabled={disabled}>
            {label}
          </Item>
        ))
      }
    </CheckboxGroup>
  )
}

function SelectionForm({
  group = false,
  initial = [0],
  minSelected,
  maxSelected,
}: {
  group?: boolean
  initial?: Key[]
  minSelected?: number
  maxSelected?: number
}) {
  const [value, onValueChange] = useState(initial)
  const [saved, save] = useState(false)
  return (
    <Form
      onSubmit={event => {
        event.preventDefault()
        save(true)
      }}
    >
      {group ? (
        <Checks {...{ initial, minSelected, maxSelected }} />
      ) : (
        <ListBox<Key>
          multiple
          label="Warehouses"
          {...{ options, value, onValueChange, minSelected, maxSelected }}
        />
      )}
      <button type="submit">Apply</button>
      {saved && <output>Applied</output>}
    </Form>
  )
}

const warehouses = Array.from({ length: 10000 }, (_, i) => ({
  value: i,
  label: 'Warehouse ' + (i + 1),
}))
function FilteredList({ limited = false }) {
  const [query, setQuery] = useState('')
  const [value, onValueChange] = useState(limited ? [0] : [0, 3])
  const visible = warehouses.filter(o => o.label.includes(query))
  return (
    <UiCanvas>
      <div style={{ display: 'grid', width: 280, gap: 8 }}>
        <Field
          type="search"
          aria-label="Search"
          value={query}
          onChange={e => setQuery(e.currentTarget.value)}
        />
        {visible.length ? (
          <ListBox
            multiple
            virtualized
            label="Warehouses"
            options={visible}
            maxSelected={limited ? 2 : undefined}
            {...{ value, onValueChange, query }}
          />
        ) : (
          <EmptyState title="No warehouses" />
        )}
      </div>
    </UiCanvas>
  )
}

const boxes = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role="checkbox"]'))
const list = () => document.querySelector<HTMLElement>('[role="listbox"]')!
const rows = () =>
  Array.from(list().querySelectorAll<HTMLElement>('[role="option"]'))
const current = () =>
  document.getElementById(list().getAttribute('aria-activedescendant')!)
const selected = () =>
  rows().filter(el => el.getAttribute('aria-selected') === 'true')

for (const virtual of [false, true])
  for (const multiple of [false, true]) {
    test(`ListBox virtual=${virtual} multiple=${multiple} uses the full row`, async () => {
      await render(
        virtual ? (
          <ListBoxVirtualized />
        ) : (
          <ListBoxPlayground multiple={multiple} />
        ),
      )
      const list =
        document.querySelectorAll<HTMLElement>('[role=listbox]')[
          virtual && multiple ? 1 : 0
        ]!
      const rows = Array.from(
        list.querySelectorAll<HTMLElement>('[role=option]'),
      )
      const row = rows[1]!
      expect(row.offsetHeight).toBe(32)
      expect(row.offsetWidth).toBe(list.clientWidth)
      await userEvent.click(row, {
        position: { x: row.offsetWidth - 4, y: 16 },
      })
      expect(row.getAttribute('aria-selected')).toBe('true')
      expect(list.querySelector('[data-readonly]')).toBeNull()
      for (const option of rows) {
        const mark = option.querySelector('[data-popup-item-mark="checked"]')
        expect(!!mark).toBe(option.getAttribute('aria-selected') === 'true')
        if (mark)
          expect(
            option.getBoundingClientRect().right -
              mark.getBoundingClientRect().right,
          ).toBeLessThan(20)
      }
    })
  }

function IndependentSelection() {
  const [one, setOne] = useState<Key | null>(0)
  const [many, setMany] = useState<Key[]>([0, 1])
  return (
    <UiCanvas>
      <RadioGroup<Key> aria-label="Warehouse" defaultValue={0}>
        {Item =>
          options.map(({ value, label, disabled }) => (
            <Item key={label} value={value} disabled={disabled}>
              {label}
            </Item>
          ))
        }
      </RadioGroup>
      <Checks initial={[0, 1]} />
      <ListBox<Key>
        label="Warehouse"
        options={options}
        value={one}
        onValueChange={setOne}
      />
      <ListBox<Key>
        label="Warehouses"
        multiple
        options={options}
        value={many}
        onValueChange={setMany}
      />
    </UiCanvas>
  )
}
test('SLP7: compare independent selection on the same options', async () => {
  await render(<IndependentSelection />)
  const radios = Array.from(
    document.querySelectorAll<HTMLElement>('[role="radio"]'),
  )
  const lists = Array.from(
    document.querySelectorAll<HTMLElement>('[role="listbox"]'),
  )
  expect(radios).toHaveLength(5)
  expect(boxes()).toHaveLength(5)
  expect(lists).toHaveLength(2)
  const checked = (controls: HTMLElement[]) =>
    controls.map(c => c.getAttribute('aria-checked') === 'true')
  const picked = (el: HTMLElement) =>
    Array.from(
      el.querySelectorAll('[role="option"]'),
      o => o.getAttribute('aria-selected') === 'true',
    )
  expect(checked(radios)).toEqual(picked(lists[0]!))
  expect(checked(boxes())).toEqual(picked(lists[1]!))
  await userEvent.click(radios[1]!)
  await userEvent.click(boxes()[1]!)
  expect(checked(radios)).toEqual([false, true, false, false, false])
  expect(checked(boxes())).toEqual([true, true, false, true, false])
  expect(picked(lists[0]!)).toEqual([true, false, false, false, false])
  expect(picked(lists[1]!)).toEqual([true, false, false, true, false])
})

test('SLP1: Tab skips disabled and typed keys stay distinct', async () => {
  await render(
    <UiCanvas>
      <Checks />
    </UiCanvas>,
  )
  const checks = boxes()
  checks[0]!.focus()
  await userEvent.keyboard('{Tab} {Tab}')
  expect(document.activeElement).toBe(checks[3])
  await userEvent.click(checks[3]!.parentElement!.querySelector('label')!)
  expect(checks.map(c => c.getAttribute('aria-checked'))).toEqual([
    'true',
    'true',
    'false',
    'true',
    'false',
  ])
  await userEvent.click(checks[4]!)
  expect(checks[3]!.getAttribute('aria-checked')).toBe('true')
  expect(checks[4]!.getAttribute('aria-checked')).toBe('true')
})

test('SLP2: virtual single selection keeps row geometry and keyboard behavior', async () => {
  await render(<ListBoxVirtualized />)
  list().focus()
  expect(boxes()).toHaveLength(0)
  expect(list().hasAttribute('aria-multiselectable')).toBe(false)
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
  expect(current()?.getAttribute('aria-posinset')).toBe('4')
  await userEvent.keyboard('{End}')
  await expect
    .poll(() => current()?.getAttribute('aria-posinset'))
    .toBe('10000')
  expect(current()?.getAttribute('aria-selected')).toBe('false')
  await userEvent.keyboard(' ')
  expect(current()?.getAttribute('aria-selected')).toBe('true')
  await userEvent.keyboard('{Home}')
  await expect.poll(() => current()?.getAttribute('aria-posinset')).toBe('1')
  expect(document.activeElement).toBe(list())
  await userEvent.keyboard('{Enter}')
  expect(selected()).toEqual([current()])
})

test('SLP3: focus, selection, disabled and activation are independent', async () => {
  await render(<ListBoxPlayground disableSecond />)
  list().focus()
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(current()).toBe(rows()[3])
  expect(selected()).toEqual([rows()[0]])
  await userEvent.keyboard('{Enter}')
  expect(selected()).toEqual([rows()[3]])
  expect(rows()[1]!.getAttribute('aria-disabled')).toBe('true')
  rows()[1]!.click()
  expect(selected()).toEqual([rows()[3]])
  await userEvent.keyboard('{Home} ')
  expect(selected()).toEqual([rows()[0]])
})

test('SLP4: multiple uses one accessible target per option', async () => {
  await render(<ListBoxPlayground multiple />)
  expect(boxes()).toHaveLength(0)
  expect(list().getAttribute('aria-multiselectable')).toBe('true')
  list().focus()
  expect(selected()).toEqual([rows()[0], rows()[2]])
  await userEvent.keyboard('{ArrowDown} {End}{Enter}{ArrowUp} ')
  expect(selected()).toEqual([rows()[0], rows()[1], rows()[3]])
  await userEvent.click(rows()[1]!)
  expect(selected()).toEqual([rows()[0], rows()[3]])
})

test('SLP5: active option stays mounted and scrolls into view', async () => {
  await render(<ListBoxVirtualized />)
  const list = () =>
    document.querySelector<HTMLElement>(
      '[role=listbox][aria-multiselectable=true]',
    )!
  const rows = () =>
    Array.from(list().querySelectorAll<HTMLElement>('[role=option]'))
  const current = () =>
    document.getElementById(list().getAttribute('aria-activedescendant')!)
  list().focus()
  await userEvent.keyboard('{End}')
  await expect
    .poll(() => current()?.getAttribute('aria-posinset'))
    .toBe('10000')
  expect(current()?.getAttribute('aria-setsize')).toBe('10000')
  await expect
    .poll(
      () =>
        current()!.getBoundingClientRect().bottom <=
        list().getBoundingClientRect().bottom,
    )
    .toBe(true)
  expect(rows().length).toBeLessThan(40)
  list().scrollTop = 0
  await expect.poll(() => rows()[0]?.getAttribute('aria-posinset')).toBe('1')
  expect(current()?.getAttribute('aria-posinset')).toBe('10000')
  await userEvent.keyboard('{Home}')
  expect(current()).toBe(rows()[0])
})

test('SLP6: search keeps focus and restores hidden selections', async () => {
  await render(<FilteredList />)
  const input = document.querySelector('input[type="search"]')!
  await userEvent.fill(input, '10000')
  await expect.poll(() => rows().length).toBe(1)
  expect(document.activeElement).toBe(input)
  await userEvent.click(rows()[0]!)
  await userEvent.fill(input, '999999')
  expect(list()).toBeNull()
  expect(document.activeElement).toBe(input)
  await userEvent.fill(input, '')
  await expect.poll(() => selected().length).toBe(2)
  expect(selected()[0]?.getAttribute('aria-posinset')).toBe('1')
  await userEvent.fill(input, '10000')
  expect(selected()).toHaveLength(1)
})

const forms = () => Array.from(document.querySelectorAll('form'))
const apply = (form: HTMLFormElement) =>
  form.querySelector<HTMLButtonElement>('button[type=submit]')!
const error = (form: HTMLFormElement) => form.querySelector('[role=alert]')
const applied = (form: HTMLFormElement) => form.querySelector('output')

test('SLP8: validate the whole group on exit and focus an invalid field on submit', async () => {
  await render(
    <UiCanvas>
      <SelectionForm group minSelected={2} />
      <SelectionForm minSelected={2} />
    </UiCanvas>,
  )
  const [group, box] = forms() as [HTMLFormElement, HTMLFormElement]
  boxes()[0]!.focus()
  await userEvent.keyboard('{Tab}')
  expect(error(group)).toBeNull()
  await userEvent.click(apply(group))
  expect(error(group)).not.toBeNull()
  expect(document.activeElement).toBe(boxes()[0])
  expect(applied(group)).toBeNull()
  await userEvent.click(boxes()[1]!)
  expect(error(group)).toBeNull()
  apply(group).focus()
  await userEvent.keyboard('{Enter}')
  expect(applied(group)).not.toBeNull()
  list().focus()
  await userEvent.keyboard('{Tab}')
  expect(error(box)).not.toBeNull()
  await userEvent.click(apply(box))
  expect(document.activeElement).toBe(list())
  await userEvent.keyboard('{ArrowDown} ')
  expect(error(box)).toBeNull()
  await userEvent.click(apply(box))
  expect(applied(box)).not.toBeNull()
})

test('SLP9: cap unique keys, retain disabled items and allow removal', async () => {
  expect(selectionModel([1, '1', false, 0, 1], { maxSelected: 4 }).count).toBe(
    4,
  )
  const keys = selectionModel([NaN, 0, 1], { required: true, minSelected: 2 })
  expect(keys.min).toBe(2)
  expect(keys.toggle(NaN)).toEqual([0, 1])
  expect(keys.toggle(-0)).toEqual([NaN, 1])
  expect(keys.count).toBe(3)
  expect(selectionModel([], { required: true }).error).toBe('minimum')
  for (const limits of [
    { minSelected: -1 },
    { maxSelected: 1.5 },
    { maxSelected: 0 },
    { minSelected: 2, maxSelected: 1 },
  ]) {
    expect(() => selectionModel([], limits)).toThrow(RangeError)
  }
  await render(
    <UiCanvas>
      <SelectionForm group maxSelected={2} />
      <SelectionForm maxSelected={2} />
    </UiCanvas>,
  )
  await userEvent.click(boxes()[1]!)
  expect(boxes()[3]!.getAttribute('aria-disabled')).toBe('true')
  await userEvent.click(boxes()[0]!)
  expect(boxes()[3]!.getAttribute('aria-disabled')).not.toBe('true')
  expect(boxes()[2]!.getAttribute('aria-disabled')).toBe('true')
  list().focus()
  await userEvent.keyboard('{ArrowDown} ')
  expect(current()).toBe(rows()[1])
  expect(rows()[3]!.getAttribute('aria-disabled')).toBe('true')
  await userEvent.keyboard('{End}{Enter} ')
  expect(selected()).toHaveLength(2)
  await userEvent.keyboard('{Home} {End} ')
  expect(selected()).toEqual([rows()[1], rows()[4]])
})

test('SLP10: replace one of exactly two selected values before applying', async () => {
  await render(
    <UiCanvas>
      <SelectionForm group minSelected={2} maxSelected={2} initial={[0, 1]} />
      <ListBoxLimits />
    </UiCanvas>,
  )
  const [group, box] = forms() as [HTMLFormElement, HTMLFormElement]
  await userEvent.click(boxes()[3]!)
  expect(error(group)).toBeNull()
  await userEvent.click(apply(group))
  expect(error(group)).not.toBeNull()
  await userEvent.click(boxes()[1]!)
  await userEvent.click(apply(group))
  expect(applied(group)).not.toBeNull()
  await userEvent.click(rows()[2]!)
  expect(error(box)).toBeNull()
  await userEvent.click(rows()[3]!)
  expect(selected()).toEqual([rows()[0], rows()[3]])
  await userEvent.click(apply(box))
  expect(applied(box)).not.toBeNull()
})

test('SLP11: reducing the maximum preserves the draft until corrected', async () => {
  const example = (maxSelected: number) => (
    <UiCanvas>
      <SelectionForm group initial={[0, false, 1]} maxSelected={maxSelected} />
      <SelectionForm initial={[0, false, 1]} maxSelected={maxSelected} />
    </UiCanvas>
  )
  const view = await render(example(3))
  expect(forms()).toHaveLength(2)
  await view.rerender(example(2))
  for (const form of forms()) {
    expect(error(form)).not.toBeNull()
    expect(
      form.querySelectorAll('[aria-checked=true],[aria-selected=true]'),
    ).toHaveLength(3)
    await userEvent.click(apply(form))
    expect(applied(form)).toBeNull()
    await userEvent.click(
      form.querySelector<HTMLElement>(
        '[aria-checked=true],[aria-selected=true]',
      )!,
    )
    expect(error(form)).toBeNull()
    await userEvent.click(apply(form))
    expect(applied(form)).not.toBeNull()
  }
})

test('SLP12: hidden selections count toward the cap in a virtual search', async () => {
  await render(<FilteredList limited />)
  const input = document.querySelector<HTMLInputElement>('input[type=search]')!
  await userEvent.fill(input, '10000')
  await userEvent.keyboard('{Tab} ')
  expect(selected()).toHaveLength(1)
  await userEvent.fill(input, '9999')
  expect(rows()[0]!.getAttribute('aria-disabled')).toBe('true')
  await userEvent.keyboard('{Tab}{Enter}')
  expect(selected()).toHaveLength(0)
  await userEvent.fill(input, '')
  list().focus()
  await userEvent.keyboard('{End}')
  await expect.poll(() => current()?.getAttribute('aria-selected')).toBe('true')
  await userEvent.keyboard(' {Home}')
  expect(current()?.getAttribute('aria-selected')).toBe('true')
  expect(rows()[1]!.getAttribute('aria-disabled')).toBeNull()
})

test('CheckboxGroup exact and dynamic limits preserve selected channels', async () => {
  const view = await render(<CheckboxGroupExactCount />)
  const apply = view.container.querySelector('button')!
  await userEvent.click(boxes()[0]!)
  expect(apply.disabled).toBe(true)
  await userEvent.click(boxes()[2]!)
  await userEvent.click(apply)
  expect(view.container.querySelector('output')).not.toBeNull()
  await view.rerender(<CheckboxGroupDynamicLimits />)
  await userEvent.click(view.container.querySelector('button')!)
  expect(view.container.querySelector('[role=alert]')).not.toBeNull()
  await userEvent.click(boxes()[0]!)
  expect(view.container.querySelector('[role=alert]')).toBeNull()
})

test('ListBox Search restores selection after clearing the search', async () => {
  const view = await render(<ListBoxSearch />)
  const input = view.container.querySelector('input[type=search]')!
  await userEvent.fill(input, '999999')
  expect(list()).toBeNull()
  await userEvent.clear(input)
  expect(selected()).toEqual([rows()[0], rows()[2]])
})
