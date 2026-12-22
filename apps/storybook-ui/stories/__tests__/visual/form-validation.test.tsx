import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  Form,
  TextField,
  TextArea,
  NumberField,
  Select,
  Combobox,
  PhoneField,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

test('UFM1: click, Enter and requestSubmit validate inline before submitting', async () => {
  const ref = createRef<HTMLFormElement>()
  const submit = vi.fn((e: React.FormEvent<HTMLFormElement>) =>
    e.preventDefault(),
  )
  await render(
    <Form ref={ref} aria-label="Profile" onSubmit={submit}>
      <TextField name="email" label="Email" type="email" required />
      <TextArea name="bio" label="Bio" required />
      <button type="submit">Save</button>
    </Form>,
  )
  const form = ref.current!
  const email = form.querySelector('input')!
  const bio = form.querySelector('textarea')!
  expect(form.noValidate).toBe(true)
  expect(form.getAttribute('aria-label')).toBe('Profile')
  await userEvent.click(form.querySelector('button')!)
  expect(form.querySelectorAll('[role=alert]')).toHaveLength(2)
  expect(document.activeElement).toBe(email)
  await userEvent.fill(email, 'name@')
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(email)
  await userEvent.fill(email, 'name@example.com')
  form.requestSubmit()
  expect(document.activeElement).toBe(bio)
  expect(submit).not.toHaveBeenCalled()
  await userEvent.fill(bio, 'Hello')
  form.requestSubmit()
  expect(submit).toHaveBeenCalledTimes(1)
  expect(new FormData(form).get('email')).toBe('name@example.com')
})

test('UFM2: checkValidity keeps focus, submit focuses the first visible target only', async () => {
  const props = {
    multiple: true as const,
    required: true,
    options: [{ label: 'A', value: 'a' }],
    value: [],
    onValueChange: vi.fn(),
  }
  const submit = vi.fn()
  const view = await render(
    <Form onSubmit={submit}>
      <Select {...props} label="Teams" />
      <Combobox {...props} label="People" />
      <NumberField label="Count" value={-1} min={0} />
      <PhoneField label="Phone" required />
      <button type="submit">Save</button>
    </Form>,
  )
  const form = view.container.querySelector('form')!
  const submitButton = form.querySelector<HTMLButtonElement>('[type=submit]')!
  submitButton.focus()
  expect(form.checkValidity()).toBe(false)
  expect(document.activeElement).toBe(submitButton)
  const focused = vi.fn()
  form.addEventListener('focusin', focused)
  form.requestSubmit()
  expect(document.activeElement).toBe(form.querySelector('button'))
  expect(focused).toHaveBeenCalledTimes(1)
  await expect.poll(() => form.querySelectorAll('[role=alert]').length).toBe(4)
  expect(submit).not.toHaveBeenCalled()
})

test('UFM3: draft, reset and explicit validation bypass', async () => {
  const submit = vi.fn((event: React.FormEvent<HTMLFormElement>) =>
    event.preventDefault(),
  )
  const example = (skip: boolean) => (
    <Form onSubmit={submit} noValidate={skip}>
      <TextField label="Name" required />
      <button type="submit" formNoValidate>
        Draft
      </button>
      <button type="reset">Reset</button>
    </Form>
  )
  const view = await render(example(false))
  const form = view.container.querySelector('form')!
  await userEvent.click(form.querySelector('button')!)
  expect(submit).toHaveBeenCalledTimes(1)
  expect(form.querySelector('[role=alert]')).toBeNull()
  form.requestSubmit()
  await expect.poll(() => form.querySelector('[role=alert]')).toBeTruthy()
  await userEvent.click(form.querySelector<HTMLButtonElement>('[type=reset]')!)
  await expect.poll(() => form.querySelector('[role=alert]')).toBeNull()
  await view.rerender(example(true))
  form.requestSubmit()
  expect(submit).toHaveBeenCalledTimes(2)
})

test('named controls cannot shadow validation or the form control collection', async () => {
  const submit = vi.fn((e: React.FormEvent) => e.preventDefault())
  const view = await render(
    <Form onSubmit={submit}>
      <TextField name="checkValidity" label="First" required />
      <TextField id="elements" label="Second" required />
      <button>Submit</button>
    </Form>,
  )
  const form = view.container.querySelector('form')!
  const [first, second] = form.querySelectorAll('input')
  await userEvent.click(form.querySelector('button')!)
  expect(submit).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(first)
  await userEvent.fill(first!, 'A')
  form.requestSubmit()
  expect(submit).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(second)
  await userEvent.fill(second!, 'B')
  form.requestSubmit()
  expect(submit).toHaveBeenCalledOnce()
})

test('skip unreachable invalid fields but keep them in validation', async () => {
  const submit = vi.fn((e: React.FormEvent) => e.preventDefault())
  const view = await render(
    <Form onSubmit={submit}>
      <div hidden>
        <TextField label="Hidden" required />
      </div>
      <TextField label="Visible" required />
      <button>Submit</button>
    </Form>,
  )
  const form = view.container.querySelector('form')!
  const visible = form.querySelectorAll('input')[1]!
  const button = form.querySelector('button')!
  await userEvent.click(button)
  expect(document.activeElement).toBe(visible)
  await userEvent.fill(visible, 'ok')
  await userEvent.click(button)
  expect(submit).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(button)
})
