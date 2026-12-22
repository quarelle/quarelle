import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Form, RadioGroup, Segments, type RadioGroupProps } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

test('RGK1: scoped items preserve key types, refs and canceled changes', async () => {
  // @ts-expect-error Plain items are string-only.
  const plain = <RadioGroup.Item value={1} />
  // @ts-expect-error Named numeric groups require a serializer.
  const missing: RadioGroupProps<number> = { name: 'id', children: () => null }
  // @ts-expect-error Narrow keys require scoped items.
  const narrow: RadioGroupProps<'a' | 'b'>['children'] = (
    <RadioGroup.Item value="z" />
  )
  // @ts-expect-error Plain JSX cannot populate a number group.
  const mixed: RadioGroupProps<number>['children'] = (
    <RadioGroup.Item value="2" />
  )
  void [plain, missing, narrow, mixed]
  const ref = createRef<HTMLSpanElement>()
  const serialize = vi.fn(String)
  const change = vi.fn()
  await render(
    <RadioGroup<number>
      aria-label="Mode"
      defaultValue={0}
      getFormValue={serialize}
      onValueChange={(key, event) => {
        change(key)
        event.cancel()
      }}
    >
      {Item => {
        // @ts-expect-error A number group cannot receive a string.
        const wrong = <Item value="1" />
        void wrong
        return (
          <div>
            <Item value={0}>Zero</Item>
            <Item value={1} ref={ref}>
              One
            </Item>
          </div>
        )
      }}
    </RadioGroup>,
  )
  await userEvent.click(ref.current!)
  expect(change).toHaveBeenCalledWith(1)
  expect(ref.current?.getAttribute('aria-checked')).toBe('false')
  expect(serialize).not.toHaveBeenCalled()
})

test('RGK2: native form values, reset and event keys stay distinct', async () => {
  type Key = number | string | boolean
  const change = vi.fn()
  const keys = [1, '1', false, 0, true, 'true']
  const view = await render(
    <>
      <Form id="owner" />
      <RadioGroup<Key>
        aria-label="Mode"
        name="mode"
        form="owner"
        defaultValue={false}
        getFormValue={key => typeof key + ':' + key}
        onValueChange={change}
      >
        {Item =>
          keys.map((key, i) => (
            <Item key={i} value={key}>
              {'Option ' + i}
            </Item>
          ))
        }
      </RadioGroup>
    </>,
  )
  const options = view.getByRole('radio').elements()
  for (const [i, key] of keys.entries()) {
    await userEvent.click(options[i]!)
    expect(change.mock.lastCall?.[0]).toBe(key)
    expect(data()).toEqual([['mode', typeof key + ':' + key]])
  }
  form().reset()
  expect(data()).toEqual([['mode', 'boolean:false']])
  await expect.poll(() => options[2]?.getAttribute('aria-checked')).toBe('true')
  expect(change).toHaveBeenCalledTimes(keys.length)
})

const items = ['a', 'b', 'c']
const radio = (key: string) =>
  document.querySelector<HTMLElement>(
    '[role="radio"][aria-label="' + key + '"]',
  )!
const form = () => document.querySelector('form')!
const data = () => Array.from(new FormData(form()).entries())
const alert = () => document.querySelector('[role=alert]')
const options = items.map(value => (
  <RadioGroup.Item key={value} value={value} aria-label={value} />
))
const noop = () => {}

test.each(['radio', 'segments'])(
  '%s keeps focus local and enters on the current selection',
  async kind => {
    const change = vi.fn()
    const tree = (value: string, list = items) => (
      <Form>
        <button type="button">Before</button>
        {kind === 'radio' ? (
          <RadioGroup
            name="pick"
            aria-label="Mode"
            value={value}
            onValueChange={change}
          >
            {list.map(k => (
              <RadioGroup.Item key={k} value={k} aria-label={k} />
            ))}
          </RadioGroup>
        ) : (
          <Segments
            aria-label="Mode"
            value={value}
            options={list.map(k => ({ value: k, label: k }))}
            onValueChange={change}
          />
        )}
        <button>After</button>
      </Form>
    )
    const view = await render(tree('a'))
    const buttons = document.querySelectorAll('button')
    const get = (k: string) =>
      view.getByRole('radio', { name: k, exact: true }).element() as HTMLElement
    buttons[0]!.focus()
    await view.rerender(tree('b'))
    expect(document.activeElement).toBe(buttons[0])
    form().reset()
    expect(data()).toEqual(kind === 'radio' ? [['pick', 'b']] : [])
    expect(
      Array.from(
        document.querySelectorAll<HTMLInputElement>('input[type=radio]'),
        i => i.checked,
      ),
    ).toEqual([false, true, false])
    await userEvent.tab()
    expect(document.activeElement).toBe(get('b'))
    await view.rerender(tree('a', ['a', 'c']))
    await expect.poll(() => document.activeElement).toBe(get('a'))
    await view.rerender(tree('a', ['c']))
    await expect.poll(() => document.activeElement).toBe(get('c'))
    buttons[1]!.focus()
    await view.rerender(tree('b', ['a', 'b']))
    expect(document.activeElement).toBe(buttons[1])
    expect(change).not.toHaveBeenCalled()
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(get('b'))
    await userEvent.keyboard('{ArrowLeft}')
    expect(change.mock.calls.map(args => args[0])).toEqual(['a'])
  },
)

test.each(['a', undefined])(
  'RadioGroup resets its external form to %s without emitting a change',
  async initial => {
    const change = vi.fn()
    await render(
      <>
        <form id="owner">
          <button type="reset">Reset</button>
        </form>
        <RadioGroup
          form="owner"
          aria-label="Mode"
          name="pick"
          defaultValue={initial}
          onValueChange={change}
        >
          {options}
        </RadioGroup>
      </>,
    )
    await userEvent.click(radio('b'))
    expect(data()).toEqual([['pick', 'b']])
    form().addEventListener('reset', e => e.preventDefault(), { once: true })
    await userEvent.click(document.querySelector('button')!)
    expect(data()).toEqual([['pick', 'b']])
    form().reset()
    expect(data()).toEqual(initial ? [['pick', initial]] : [])
    await expect
      .poll(() => radio('b').getAttribute('aria-checked'))
      .toBe('false')
    expect(change).toHaveBeenCalledTimes(1)
    await userEvent.click(radio('c'))
    expect(data()).toEqual([['pick', 'c']])
  },
)

test.each(['pick', undefined])(
  'Form validates required group %s once before later fields',
  async name => {
    const send = vi.fn()
    await render(
      <Form
        lang="ru"
        onSubmit={e => {
          e.preventDefault()
          send()
        }}
      >
        <span id="hint">Format</span>
        <RadioGroup
          aria-label="Mode"
          aria-describedby="hint"
          required
          name={name}
        >
          <RadioGroup.Item value="a" disabled aria-label="a" />
          {options.slice(1)}
        </RadioGroup>
        <input required id="after" />
      </Form>,
    )
    form().requestSubmit()
    await expect.poll(() => alert()?.textContent).toContain('Выберите')
    expect(document.activeElement).toBe(radio('b'))
    const group = document.querySelector('[role=radiogroup]')!
    expect(group.getAttribute('aria-describedby')).toBe('hint ' + alert()!.id)
    expect(group.getAttribute('aria-invalid')).toBe('true')
    await userEvent.keyboard(' ')
    expect(alert()).toBeNull()
    expect(group.getAttribute('aria-describedby')).toBe('hint')
    form().requestSubmit()
    expect(document.activeElement?.id).toBe('after')
    expect(send).not.toHaveBeenCalled()
    await userEvent.keyboard('ok')
    form().requestSubmit()
    expect(send).toHaveBeenCalledTimes(1)
    expect(data()).toEqual(name ? [[name, 'b']] : [])
    form().reset()
    form().requestSubmit()
    expect(send).toHaveBeenCalledTimes(1)
    await expect
      .poll(() => radio('b').getAttribute('aria-checked'))
      .toBe('false')
    expect(alert()).toBeNull()
  },
)

test('required ignores a disabled selection, explains readOnly and skips a disabled group', async () => {
  const send = vi.fn()
  const tree = (mode: string) => (
    <Form
      onSubmit={e => {
        e.preventDefault()
        send()
      }}
    >
      <RadioGroup
        required
        name="pick"
        aria-label="Mode"
        value="a"
        readOnly={mode === 'read'}
        disabled={mode === 'off'}
      >
        <RadioGroup.Item value="a" disabled aria-label="a" />
        {options.slice(1)}
      </RadioGroup>
    </Form>
  )
  const view = await render(tree('on'))
  form().requestSubmit()
  await expect.poll(() => alert()).toBeTruthy()
  expect(document.activeElement).toBe(radio('b'))
  await view.rerender(tree('read'))
  form().requestSubmit()
  expect(send).not.toHaveBeenCalled()
  expect(alert()?.textContent).toContain('read-only')
  await view.rerender(tree('off'))
  expect(alert()).toBeNull()
  form().requestSubmit()
  expect(send).toHaveBeenCalledTimes(1)
})

test('RadioGroup.Item preserves ref and keyboard focus as the label changes', async () => {
  const ref = createRef<HTMLSpanElement>()
  const tree = (caption?: string) => (
    <RadioGroup aria-label="Mode" value="b" onValueChange={noop}>
      <RadioGroup.Item value="b" ref={ref} aria-label="b">
        {caption}
      </RadioGroup.Item>
    </RadioGroup>
  )
  const view = await render(tree('Beta'))
  const node = ref.current!
  node.focus()
  for (const caption of [undefined, 'B']) {
    await view.rerender(tree(caption))
    expect(ref.current).toBe(node)
    expect(document.activeElement).toBe(node)
  }
})
