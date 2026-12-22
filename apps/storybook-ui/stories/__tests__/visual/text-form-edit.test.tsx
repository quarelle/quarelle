import { afterEach, expect, test, vi } from 'vitest'
import { useState } from 'react'
import { userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import {
  CheckboxGroup,
  Form,
  PhoneField,
  Popover,
  TextArea,
  TextField,
} from '@quarelle/ui'
import { normalize } from '../../../../../libs/ui/field/src/phone/phoneAdapter'

afterEach(cleanup)

test.each(['group', 'text', 'area'])(
  'UIREV4: %s resets FormData before the next render',
  async kind => {
    const submit = vi.fn()
    const { container } = await render(
      <Form
        onSubmit={event => {
          event.preventDefault()
          submit(new FormData(event.currentTarget).getAll('key'))
        }}
      >
        {kind === 'group' ? (
          <CheckboxGroup aria-label="Letters" defaultValue={['a']} name="key">
            <CheckboxGroup.Item value="a">A</CheckboxGroup.Item>
            <CheckboxGroup.Item value="b">B</CheckboxGroup.Item>
          </CheckboxGroup>
        ) : kind === 'text' ? (
          <TextField label="Name" defaultValue="a" name="key" />
        ) : (
          <TextArea label="Name" defaultValue="a" name="key" />
        )}
      </Form>,
    )
    const form = container.querySelector('form')!
    if (kind === 'group') {
      for (const box of form.querySelectorAll<HTMLElement>('[role=checkbox]'))
        await userEvent.click(box)
    } else
      await userEvent.fill(
        form.querySelector<HTMLInputElement>('input,textarea')!,
        'b',
      )
    const entries = () => new FormData(form).getAll('key')
    expect(entries()).toEqual(['b'])
    form.addEventListener('reset', e => e.preventDefault(), { once: true })
    form.reset()
    expect(entries()).toEqual(['b'])
    form.reset()
    const data = entries()
    form.requestSubmit()
    expect(data).toEqual(['a'])
    expect(submit).toHaveBeenCalledExactlyOnceWith(['a'])
  },
)

test('Immediate submission checks the restored limits rather than the previous validation errors', async () => {
  const submit = vi.fn()
  const { container } = await render(
    <Form
      onSubmit={event => {
        event.preventDefault()
        submit()
      }}
    >
      <TextArea name="bio" defaultValue="long" minLength={3} label="Bio" />
      <CheckboxGroup
        name="channel"
        aria-label="Channels"
        required
        defaultValue={['mail']}
      >
        <CheckboxGroup.Item value="mail">Mail</CheckboxGroup.Item>
      </CheckboxGroup>
    </Form>,
  )
  const form = container.querySelector('form')!
  await userEvent.fill(form.querySelector('textarea')!, 'x')
  await userEvent.click(form.querySelector('[role=checkbox]')!)
  form.requestSubmit()
  expect(submit).not.toHaveBeenCalled()
  form.reset()
  form.requestSubmit()
  expect(submit).toHaveBeenCalledTimes(1)
})

test('Immediate reset and submission preserve controlled values and key order', async () => {
  const submit = vi.fn()
  const { container } = await render(
    <Form
      onSubmit={event => {
        event.preventDefault()
        submit(Array.from(new FormData(event.currentTarget).values()))
      }}
    >
      <TextField name="name" label="Name" value="Name" />
      <TextArea name="notes" label="Notes" value="Notes" />
      <CheckboxGroup
        name="channel"
        aria-label="Channels"
        value={['chat', 'mail']}
      >
        <CheckboxGroup.Item value="mail">Mail</CheckboxGroup.Item>
        <CheckboxGroup.Item value="chat">Chat</CheckboxGroup.Item>
      </CheckboxGroup>
    </Form>,
  )
  const form = container.querySelector('form')!
  form.reset()
  form.requestSubmit()
  expect(submit).toHaveBeenCalledExactlyOnceWith([
    'Name',
    'Notes',
    'chat',
    'mail',
  ])
})

test('Clicking reset from the country popup discards the number', async () => {
  const commit = vi.fn()
  const { container } = await render(
    <Form>
      <button type="reset">Reset</button>
      <PhoneField
        label="Phone"
        name="entry"
        defaultValue={initial}
        onValueCommitted={commit}
      />
    </Form>,
  )
  await userEvent.fill(control(), next)
  await userEvent.click(container.querySelector('[role=combobox]')!)
  await expect.poll(() => document.querySelector('[role=listbox]')).toBeTruthy()
  await userEvent.click(container.querySelector('button[type=reset]')!)
  await expect.poll(value).toBe(initial)
  expect(commit).not.toHaveBeenCalled()
})

test('Synchronous owner transformation retains the Escape target', async () => {
  const commit = vi.fn()
  function Editor() {
    const [phone, setPhone] = useState(initial)
    return (
      <Form onSubmit={event => event.preventDefault()}>
        <PhoneField
          label="Phone"
          name="entry"
          value={phone}
          onValueChange={raw => setPhone(raw === next ? '+33142345678' : raw)}
          onValueCommitted={commit}
        />
      </Form>
    )
  }
  await render(<Editor />)
  await userEvent.fill(control(), next)
  expect(value()).toBe('+33142345678')
  await userEvent.keyboard('{Escape}')
  expect(value()).toBe(initial)
  await userEvent.fill(control(), next)
  await userEvent.keyboard('{Enter}')
  expect(commit.mock.calls).toEqual([['+33142345678']])
})

test('Reset preserves readOnly and disabled controlled values', async () => {
  const change = vi.fn()
  const { container } = await render(
    <Form>
      {['readOnly', 'disabled'].map(mode => (
        <PhoneField
          key={mode}
          label={mode}
          name={mode}
          value={initial}
          readOnly={mode === 'readOnly'}
          disabled={mode === 'disabled'}
          onValueChange={change}
        />
      ))}
      <button type="reset">Reset</button>
    </Form>,
  )
  await userEvent.click(container.querySelector('button[type=reset]')!)
  await new Promise(resolve => setTimeout(resolve, 0))
  expect(change).not.toHaveBeenCalled()
  expect(
    [...container.querySelectorAll<HTMLInputElement>('input[type=tel]')].map(
      n => normalize(n.value),
    ),
  ).toEqual([initial, initial])
  expect([...new FormData(control().form!).entries()]).toEqual([
    ['readOnly', initial],
  ])
})
const initial = '+12025550123'
const next = '+442079460958'
const control = () =>
  document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    'input[name="entry"]:not([type=hidden]),textarea,input[type=tel]',
  )!
const value = () => new FormData(control().form!).get('entry')
for (const Field of [TextField, TextArea, PhoneField]) {
  const label =
    Field === TextField
      ? 'TextField'
      : Field === TextArea
        ? 'TextArea'
        : 'PhoneField'
  test(
    'TFE1: ' +
      label +
      ' respects canceled reset and skips commit on direct reset',
    async () => {
      const commit = vi.fn()
      let cancel = true
      const { container } = await render(
        <Form
          onReset={event => {
            if (cancel) event.preventDefault()
          }}
        >
          <Field
            label={label}
            name="entry"
            defaultValue={initial}
            onValueCommitted={commit}
          />
          <button type="reset">Reset</button>
        </Form>,
      )
      const button = container.querySelector('button[type=reset]')!
      await userEvent.fill(control(), next)
      await userEvent.click(button)
      expect(value()).toBe(next)
      expect(commit).not.toHaveBeenCalled()
      control().form!.reset()
      await new Promise(resolve => setTimeout(resolve, 0))
      expect(value()).toBe(next)
      control().focus()
      cancel = false
      await userEvent.click(button)
      await expect.poll(value).toBe(initial)
      expect(commit).not.toHaveBeenCalled()
      await userEvent.fill(control(), next)
      await userEvent.keyboard('{Tab}')
      if (Field === PhoneField) await userEvent.keyboard('{Tab}')
      expect(commit.mock.calls).toEqual([[next]])
    },
  )
  test('TFE2: ' + label + ' handles Escape before Popover', async () => {
    const commit = vi.fn()
    await render(
      <Popover defaultOpen>
        <Popover.Trigger>
          <button>Open</button>
        </Popover.Trigger>
        <Popover.Content label="Edit">
          <Popover.Body>
            <Field
              name="entry"
              label={label}
              defaultValue={initial}
              onValueCommitted={commit}
            />
          </Popover.Body>
        </Popover.Content>
      </Popover>,
    )
    await expect.poll(control).toBeTruthy()
    await userEvent.fill(control(), next)
    if (Field === PhoneField) {
      await userEvent.click(document.querySelector('[role=combobox]')!)
      await expect
        .poll(() => document.querySelector('[role=listbox]'))
        .toBeTruthy()
      await userEvent.keyboard('{Escape}')
      await expect
        .poll(() => document.querySelector('[role=listbox]'))
        .toBeNull()
      expect(normalize(control().value)).toBe(next)
    }
    await userEvent.keyboard('{Escape}')
    expect(normalize(control().value)).toBe(initial)
    expect(document.querySelector('[role=dialog][data-open]')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect.poll(control).toBeNull()
    expect(commit).not.toHaveBeenCalled()
  })
}
test('TFE3: ignored phone edits never reach submission or commit', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const { container } = await render(
    <Form>
      <PhoneField
        name="entry"
        label="Phone"
        value={initial}
        onValueChange={change}
        onValueCommitted={commit}
      />
      <button type="reset">Reset</button>
    </Form>,
  )
  await userEvent.fill(control(), next)
  expect(change).toHaveBeenCalledWith(next, 'GB')
  expect(normalize(control().value)).toBe(initial)
  expect(value()).toBe(initial)
  control().blur()
  expect(commit).not.toHaveBeenCalled()
  change.mockClear()
  await userEvent.click(container.querySelector('button[type=reset]')!)
  expect(change).not.toHaveBeenCalled()
  expect(value()).toBe(initial)
})
test('TFE4: rejected paste blocks submission until Escape or correction', async () => {
  const submit = vi.fn()
  await render(
    <Form
      onSubmit={event => {
        event.preventDefault()
        submit()
      }}
    >
      <PhoneField label="Phone" name="entry" defaultValue={initial} />
    </Form>,
  )
  const form = control().form!
  for (const correct of [false, true]) {
    const paste = new ClipboardEvent('paste', {
      clipboardData: new DataTransfer(),
      bubbles: true,
      cancelable: true,
    })
    // Firefox creates its own DataTransfer for synthetic clipboard events.
    paste.clipboardData!.setData('text/plain', initial + ' ext 456')
    control().dispatchEvent(paste)
    await expect.poll(() => control().getAttribute('aria-invalid')).toBe('true')
    form.requestSubmit()
    expect(submit).not.toHaveBeenCalled()
    expect(value()).toBeNull()
    expect(document.activeElement).toBe(control())
    if (correct) await userEvent.fill(control(), next)
    else await userEvent.keyboard('{Escape}')
    expect(value()).toBe(correct ? next : initial)
    form.requestSubmit()
    expect(submit).toHaveBeenCalledOnce()
    submit.mockClear()
  }
})
