import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Form, TimeField, DateField, DateTimeField } from '@quarelle/ui'

const initial = { time: '09:15', date: '2026-03-12', both: '2026-03-12T09:15' }
type Kind = keyof typeof initial
function Editor({
  kind,
  change,
  commit,
  accept,
  raw,
  loading,
  cancel,
  submit,
}: {
  kind: Kind
  change?: (v: string | null) => void
  commit?: (v: string | null) => void
  accept?: (v: string | null) => string | null
  raw?: string
  loading?: boolean
  cancel?: boolean
  submit?: () => void
}) {
  const [value, set] = useState<string | null>(raw ?? initial[kind])
  const [month, setMonth] = useState('2026-03')
  const info = {
    label: 'Test',
    locale: 'en-GB',
    onValueCommitted: commit,
    onValueChange: (v: string | null) => {
      change?.(v)
      set(accept ? accept(v) : v)
    },
  }
  const DateControl = kind === 'date' ? DateField : DateTimeField
  return (
    <Form
      style={{ display: 'flex', alignItems: 'center', gap: 16 }}
      onSubmit={e => {
        e.preventDefault()
        submit?.()
      }}
      onReset={e => {
        if (cancel) e.preventDefault()
      }}
    >
      {kind === 'time' ? (
        <TimeField {...info} value={value ?? ''} />
      ) : (
        <DateControl
          {...info}
          month={month}
          onMonthChange={setMonth}
          loading={loading}
          value={value}
        />
      )}
      <button type="reset">Reset</button>
    </Form>
  )
}
const form = () => document.querySelector('form')!
const part = (i = 0) =>
  form().querySelectorAll<HTMLElement>('[data-segment]')[i]!
const reset = () => form().querySelector<HTMLButtonElement>('[type=reset]')!
for (const kind of ['time', 'date', 'both'] as const) {
  test(
    'SEG1: reset discards drafts without accepting on blur ' + kind,
    async () => {
      const commit = vi.fn()
      const view = await render(<Editor kind={kind} commit={commit} cancel />)
      part().focus()
      await userEvent.keyboard('{ArrowUp}')
      await userEvent.click(reset())
      expect(commit).not.toHaveBeenCalled()
      part().focus()
      await userEvent.keyboard('{Delete}')
      form().requestSubmit()
      expect(form().matches(':invalid')).toBe(true)
      form().reset()
      await new Promise(resolve => setTimeout(resolve, 10))
      expect(form().matches(':invalid')).toBe(true)
      await view.rerender(<Editor kind={kind} commit={commit} />)
      form().reset()
      await expect.poll(() => form().matches(':valid')).toBe(true)
      expect(form().querySelector('[role=alert]')).toBeNull()
      expect(commit).not.toHaveBeenCalled()
      part().focus()
      await userEvent.keyboard('{ArrowUp}')
      reset().focus()
      expect(commit).toHaveBeenCalledTimes(1)
    },
  )
  test('reset with an open picker does not confirm ' + kind, async () => {
    const commit = vi.fn()
    await render(<Editor kind={kind} commit={commit} />)
    part().focus()
    await userEvent.keyboard('{ArrowUp}')
    await userEvent.click(
      form().querySelector<HTMLButtonElement>('[aria-haspopup=dialog]')!,
    )
    await expect
      .poll(() => document.querySelector('[role=dialog]'))
      .toBeTruthy()
    await userEvent.click(reset())
    await expect.poll(() => document.querySelector('[role=dialog]')).toBeNull()
    expect(commit).not.toHaveBeenCalled()
  })
  test('SEG3: rejected value is not committed ' + kind, async () => {
    const commit = vi.fn(),
      change = vi.fn()
    await render(
      <Editor
        kind={kind}
        accept={() => initial[kind]}
        commit={commit}
        change={change}
      />,
    )
    const start = part().textContent
    part().focus()
    await userEvent.keyboard('{ArrowUp}{Enter}')
    form().requestSubmit()
    expect(part().textContent).toBe(start)
    expect(change).toHaveBeenCalledTimes(1)
    expect(commit).not.toHaveBeenCalled()
  })
  test('commit transformed value once ' + kind, async () => {
    const commit = vi.fn()
    const changed =
      kind === 'time' ? '11:00' : initial[kind].replace('-12', '-16')
    await render(<Editor kind={kind} accept={() => changed} commit={commit} />)
    part().focus()
    await userEvent.keyboard('{ArrowUp}{Enter}')
    form().requestSubmit()
    expect(commit).toHaveBeenCalledExactlyOnceWith(changed)
  })
}
for (const kind of ['date', 'both'] as const) {
  test('SEG2: month response after reset ' + kind, async () => {
    const commit = vi.fn(),
      change = vi.fn()
    const props = { kind, commit, change }
    const view = await render(<Editor {...props} loading />)
    part(1).focus()
    await userEvent.keyboard('{ArrowUp}{Enter}')
    form().reset()
    await view.rerender(<Editor {...props} />)
    await expect.poll(() => part(1).textContent).toBe('03')
    expect(change).not.toHaveBeenCalled()
    expect(commit).not.toHaveBeenCalled()
  })
}
test('SEG4: only malformed parts are blank, Form rejects malformed values', async () => {
  for (const [kind, raw, missing, kept] of [
    ['time', '9:14', 0, 1],
    ['time', '09:60', 1, 0],
    ['date', '2026-xx-yy', 0, 2],
    ['date', '2026-02-31', 0, 1],
    ['date', '2026-03-12T10:00', -1, 2],
    ['both', '2026-03-12T24:15', 3, 4],
    ['both', '2026-03-12T09:15T00:00', -1, 0],
  ] as const) {
    const submit = vi.fn(),
      change = vi.fn()
    const view = await render(<Editor {...{ kind, raw, submit, change }} />)
    if (missing >= 0)
      expect(part(missing).getAttribute('aria-valuenow'), raw).toBeNull()
    expect(part(kept).getAttribute('aria-valuenow'), raw).not.toBeNull()
    form().requestSubmit()
    expect(submit).not.toHaveBeenCalled()
    expect(change).not.toHaveBeenCalled()
    await expect.poll(() => form().querySelector('[role=alert]')).toBeTruthy()
    await view.unmount()
  }
})
test('SEG5: a single available minute keeps its period selectable', async () => {
  const props = {
    label: 'Time',
    locale: 'en-US',
    step: 15,
    value: initial.both,
    onValueChange: vi.fn(),
  }
  const view = await render(
    <DateTimeField {...props} isTimeDisabled={(_, t) => t >= '12:00'} />,
  )
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('[role=group] button')!,
  )
  const picker = () =>
    document.querySelector<HTMLButtonElement>(
      '[data-popup-surface] button[aria-haspopup=dialog]',
    )
  await expect.poll(picker).toBeTruthy()
  await userEvent.click(picker()!)
  const period = (name: string) =>
    Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[data-time-columns] button',
      ),
    ).find(el => el.textContent === name)
  await expect.poll(() => period('PM')?.disabled).toBe(true)
  expect(period('AM')?.disabled).toBe(false)
  await view.rerender(
    <DateTimeField {...props} isTimeDisabled={(_, t) => t !== '23:45'} />,
  )
  expect(period('PM')?.disabled).toBe(false)
  expect(period('AM')?.disabled).toBe(true)
})
