import { useState } from 'react'
import { test, expect, vi } from 'vitest'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useUiComponent } from '@quarelle/core'
import {
  Checkbox,
  CheckboxGroup as Group,
  type CheckboxProps,
  type CheckboxGroupProps,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

function Choices() {
  return (
    <>
      <div>
        <Group.Item value="a">Alpha</Group.Item>
      </div>
      <Group.Item value="b" disabled>
        Beta
      </Group.Item>
      <Group.Item value="c">Gamma</Group.Item>
    </>
  )
}
const boxes = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role=checkbox]'))
const form = () => document.querySelector('form')!
const values = () => new FormData(form()).getAll('source')

test('UIKB22: replacing the checkbox adapter preserves group state and form values', async () => {
  const First = (props: CheckboxProps) => (
    <Checkbox {...props} className="first-adapter" />
  )
  const Second = (props: CheckboxProps) => (
    <Checkbox {...props} className="second-adapter" />
  )
  function PluginProbe() {
    const component = useUiComponent('Checkbox', Checkbox)
    return (
      <span
        data-plugin={
          component === First
            ? 'first'
            : component === Second
              ? 'second'
              : 'stock'
        }
      />
    )
  }
  const change = vi.fn()
  const tree = (adapter?: typeof First) => (
    <form>
      <UiComponentsProvider components={{ Checkbox: adapter }}>
        <PluginProbe />
        <Group<number>
          name="source"
          aria-label="Sources"
          getFormValue={String}
          onValueChange={change}
        >
          {Item => <Item value={0}>Archive</Item>}
        </Group>
      </UiComponentsProvider>
    </form>
  )
  const view = await render(tree(First))
  expect(form().querySelector('[data-plugin=first]')).toBeTruthy()
  expect(form().querySelector('.first-adapter')).toBeTruthy()
  await userEvent.tab()
  expect(boxes()[0]).toHaveFocus()
  await userEvent.keyboard(' ')
  expect(change).toHaveBeenCalledWith([0])
  await view.rerender(tree(Second))
  expect(form().querySelector('[data-plugin=second]')).toBeTruthy()
  expect(form().querySelector('.second-adapter')).toBeTruthy()
  expect(boxes()[0]).toBeChecked()
  expect(values()).toEqual(['0'])
  await view.rerender(tree())
  expect(form().querySelector('[data-plugin=stock]')).toBeTruthy()
  expect(form().querySelector('.second-adapter')).toBeNull()
  expect(boxes()[0]).toBeChecked()
  expect(values()).toEqual(['0'])
  expect(change).toHaveBeenCalledTimes(1)
  await userEvent.click(boxes()[0]!)
  expect(values()).toEqual([])
})

test('CBG1: nested items, tab and controlled selection', async () => {
  const change = vi.fn()
  await render(
    <Group aria-label="Sources" value={['a']} onValueChange={change}>
      <Choices />
    </Group>,
  )
  boxes()[0]!.focus()
  await userEvent.keyboard('{Tab} ')
  expect(document.activeElement).toBe(boxes()[2])
  expect(change).toHaveBeenCalledWith(['a', 'c'])
  expect(boxes()[2]!.getAttribute('aria-checked')).toBe('false')
  await userEvent.click(boxes()[0]!.parentElement!.querySelector('label')!)
  expect(change).toHaveBeenLastCalledWith([])
})

test('CBG2: validation blocks submit, keeps focus and recovers at exact count', async () => {
  const submit = vi.fn()
  await render(
    <form
      onSubmit={event => {
        event.preventDefault()
        submit()
      }}
    >
      <Group
        aria-label="Sources"
        minSelected={2}
        maxSelected={2}
        defaultValue={['a']}
      >
        <Choices />
      </Group>
      <button>Apply</button>
    </form>,
  )
  const button = document.querySelector('button')!
  boxes()[0]!.focus()
  await userEvent.keyboard('{Tab}')
  expect(document.querySelector('[role=alert]')).toBeNull()
  await userEvent.click(button)
  expect(submit).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(boxes()[0])
  expect(document.querySelector('[role=alert]')).not.toBeNull()
  await userEvent.click(boxes()[2]!)
  expect(document.querySelector('[role=alert]')).toBeNull()
  await userEvent.click(button)
  expect(submit).toHaveBeenCalledOnce()
  await userEvent.click(boxes()[0]!)
  expect(form().checkValidity()).toBe(false)
})

test('CBG3: serialized keys and form reset retain initial values', async () => {
  type Key = string | number | boolean
  // @ts-expect-error Numeric keys require an explicit serializer in a named group.
  const invalid: CheckboxGroupProps<number> = {
    name: 'source',
    value: [1],
    children: () => null,
    'aria-label': 'Sources',
  }
  void invalid
  await render(
    <form>
      <Group<Key>
        name="source"
        aria-label="Sources"
        defaultValue={[0, false, 1, '1', 1]}
        getFormValue={key => typeof key + '-' + String(key)}
      >
        {Item => (
          <>
            <Item value={false}>False</Item>
            <Item value={0}>Zero</Item>
          </>
        )}
      </Group>
      <button type="reset">Reset</button>
    </form>,
  )
  const initial = ['number-0', 'boolean-false', 'number-1', 'string-1']
  expect(values()).toEqual(initial)
  await userEvent.click(boxes()[0]!)
  expect(values()).not.toContain('boolean-false')
  await userEvent.click(document.querySelector('button')!)
  await expect.poll(values).toEqual(initial)
  await expect.poll(() => boxes()[0]!.getAttribute('aria-checked')).toBe('true')
})

test('RGK3: unnamed groups keep original keys without serializing them', async () => {
  const serialize = vi.fn(String)
  const change = vi.fn()
  await render(
    <Group<boolean>
      aria-label="Sources"
      getFormValue={serialize}
      onValueChange={change}
    >
      {Item => <Item value={false}>False</Item>}
    </Group>,
  )
  await userEvent.click(boxes()[0]!)
  expect(change).toHaveBeenCalledWith([false])
  expect(serialize).not.toHaveBeenCalled()
})

test('CBG5: typed items keep the declared key type through selection and submission', async () => {
  // @ts-expect-error The plain item accepts strings only.
  const plain = <Group.Item value={1}>One</Group.Item>
  // @ts-expect-error Narrow keys require the scoped Item.
  const narrow: CheckboxGroupProps<'a' | 'b'>['children'] = <Choices />
  // @ts-expect-error Numeric groups cannot receive ordinary string items.
  const wrong: CheckboxGroupProps<number>['children'] = <Choices />
  void [plain, narrow, wrong]
  const changed = vi.fn()
  await render(
    <form>
      <Group<number>
        name="source"
        aria-label="Numbers"
        getFormValue={key => key.toFixed()}
        onValueChange={keys => changed(keys)}
      >
        {Item => {
          // @ts-expect-error This item requires a number.
          const bad = <Item value="1">One</Item>
          void bad
          return (
            <div>
              <Item value={1}>One</Item>
            </div>
          )
        }}
      </Group>
    </form>,
  )
  await userEvent.click(boxes()[0]!)
  expect(changed).toHaveBeenCalledWith([1])
  expect(values()).toEqual(['1'])
})

test('CBG4: disabled and read-only groups retain their values', async () => {
  const change = vi.fn()
  const group = (props: { disabled?: boolean; readOnly?: boolean }) => (
    <form>
      <Group
        {...props}
        aria-label="Sources"
        name="source"
        defaultValue={['a']}
        onValueChange={change}
      >
        <Choices />
      </Group>
    </form>
  )
  const screen = await render(group({ disabled: true }))
  boxes()[0]!.click()
  expect(change).not.toHaveBeenCalled()
  expect(values()).toEqual([])
  await screen.rerender(group({ readOnly: true }))
  expect(values()).toEqual(['a'])
  expect(boxes()).toHaveLength(0)
  await screen.rerender(group({}))
  await userEvent.click(boxes()[2]!)
  expect(values()).toEqual(['a', 'c'])
})

test('CheckboxGroup uses the provided checkbox adapter and returns focus on invalid submit', async () => {
  await render(
    <form>
      <UiComponentsProvider
        components={{
          Checkbox: ({
            checked,
            disabled,
            onCheckedChange,
          }: import('@quarelle/ui').CheckboxProps) => (
            <input
              type="checkbox"
              checked={checked}
              disabled={disabled}
              onChange={event =>
                onCheckedChange?.(event.target.checked, event.nativeEvent)
              }
            />
          ),
        }}
      >
        <Group aria-label="Sources" name="source" required>
          <Choices />
        </Group>
      </UiComponentsProvider>
      <button>Apply</button>
    </form>,
  )
  await userEvent.click(document.querySelector('button')!)
  const first = document.querySelector<HTMLInputElement>(
    'input[type=checkbox]',
  )!
  expect(document.activeElement).toBe(first)
  await userEvent.click(first)
  expect(values()).toEqual(['a'])
})

test('CBG6: reset preserves controlled checked inputs and the next click or Space', async () => {
  const changed = vi.fn()
  let cancel = false
  let clear = false
  function Example() {
    const [value, setValue] = useState(['a'])
    return (
      <form
        onReset={event => {
          if (cancel) event.preventDefault()
          if (clear) setValue([])
        }}
      >
        <Group
          aria-label="Sources"
          name="source"
          value={value}
          onValueChange={next => {
            changed(next)
            setValue(next)
          }}
        >
          <Choices />
        </Group>
        <button type="reset">Reset</button>
      </form>
    )
  }
  await render(<Example />)
  const reset = () => userEvent.click(document.querySelector('button')!)
  const native = () =>
    Array.from(
      form().querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
      input => input.checked,
    )
  await userEvent.click(boxes()[0]!)
  await userEvent.click(boxes()[2]!)
  await reset()
  expect(values()).toEqual(['c'])
  await expect.poll(native).toEqual([false, false, true])
  expect(changed).toHaveBeenCalledTimes(2)
  boxes()[2]!.focus()
  await userEvent.keyboard(' ')
  expect(values()).toEqual([])
  await reset()
  await userEvent.click(boxes()[0]!)
  expect(values()).toEqual(['a'])
  cancel = true
  await reset()
  expect(values()).toEqual(['a'])
  cancel = false
  clear = true
  await reset()
  expect(values()).toEqual([])
  await expect.poll(native).toEqual([false, false, false])
  expect(changed).toHaveBeenCalledTimes(4)
})

test('CBG7: static labels describe the current selection in the group language', async () => {
  const group = (lang: string, key: string) => (
    <Group aria-label="Sources" lang={lang} readOnly value={[key]}>
      <Choices />
    </Group>
  )
  const screen = await render(group('en', 'a'))
  const names = () =>
    Array.from(document.querySelectorAll('[role=img]'), node =>
      node.getAttribute('aria-label'),
    )
  expect(names()).toEqual([
    'Alpha, checked',
    'Beta, unchecked',
    'Gamma, unchecked',
  ])
  await screen.rerender(group('ru', 'c'))
  expect(names()).toEqual([
    'Alpha, не выбрано',
    'Beta, не выбрано',
    'Gamma, выбрано',
  ])
})
