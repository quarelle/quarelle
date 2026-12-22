import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  Form,
  TimeField,
  DateField,
  DateTimeField,
  DateRangeField,
  DateTimeRangeField,
} from '@quarelle/ui'

const kinds = ['time', 'date', 'dateTime', 'range', 'dateTimeRange'] as const
function Example({
  kind,
  error,
  loading,
  blocked,
  submit,
}: {
  kind: (typeof kinds)[number]
  error?: string
  loading?: boolean
  blocked?: boolean
  submit: (v: unknown) => void
}) {
  const timed = kind === 'dateTime' || kind === 'dateTimeRange'
  const start = timed ? '2026-03-12T10:15' : '2026-03-12'
  const [value, set] = useState<string | null>(
    kind === 'time' ? '10:15' : start,
  )
  const [range, setRange] = useState<{
    from: string | null
    to: string | null
  }>({ from: start, to: timed ? '2026-03-14T10:15' : '2026-03-14' })
  const info = { locale: 'en-GB', label: 'Test', error }
  const calendar = {
    ...info,
    loading,
    isDateDisabled: (d: string) =>
      !!blocked && (d === '2026-03-11' || d === '2026-03-15'),
  }
  const Single = timed ? DateTimeField : DateField
  const Range = timed ? DateTimeRangeField : DateRangeField
  const multiple = kind === 'range' || kind === 'dateTimeRange'
  return (
    <Form
      onSubmit={e => {
        e.preventDefault()
        submit(multiple ? range.from : value)
      }}
    >
      {kind === 'time' ? (
        <TimeField {...info} value={value ?? ''} onValueChange={set} />
      ) : multiple ? (
        <Range {...calendar} value={range} onValueChange={setRange} />
      ) : (
        <Single {...calendar} value={value} onValueChange={set} />
      )}
      <button type="submit">Save</button>
    </Form>
  )
}
function controls(container: HTMLElement) {
  const form = container.querySelector('form')!
  const [first, second] =
    form.querySelectorAll<HTMLElement>('[role=spinbutton]')
  const save = form.querySelector<HTMLButtonElement>('button[type=submit]')!
  return { form, first, second, save }
}
test('SFM1: keep partial edits on blur, correct and undo across all segmented fields', async () => {
  for (const kind of kinds) {
    const submit = vi.fn()
    const view = await render(<Example kind={kind} submit={submit} />)
    const { form, second, save } = controls(view.container)
    second.focus()
    await userEvent.keyboard('{Backspace}')
    await userEvent.click(save)
    expect(submit).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(second)
    expect(second.hasAttribute('data-empty')).toBe(true)
    expect(form.querySelector('[role=alert]')).toBeTruthy()
    await userEvent.keyboard('02')
    expect(form.querySelector('[role=alert]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(second.textContent).toBe(kind === 'time' ? '15' : '03')
    await view.unmount()
  }
})
test('SFM2: external errors and last digit are checked before requestSubmit', async () => {
  for (const kind of kinds) {
    const submit = vi.fn()
    const view = await render(
      <Example kind={kind} error="Server" submit={submit} />,
    )
    const { form, first, save } = controls(view.container)
    save.focus()
    expect(form.checkValidity()).toBe(false)
    expect(document.activeElement).toBe(save)
    form.requestSubmit()
    expect(submit).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(first)
    await view.rerender(<Example kind={kind} submit={submit} />)
    await userEvent.keyboard('2')
    form.requestSubmit()
    expect(submit).toHaveBeenCalledExactlyOnceWith(
      kind === 'time' ? '02:15' : expect.stringContaining('2026-03-02'),
    )
    await view.unmount()
  }
})
test('SFM3: never submit the old day while waiting or after rejection', async () => {
  for (const kind of kinds.slice(1)) {
    const submit = vi.fn()
    const view = await render(<Example kind={kind} loading submit={submit} />)
    const { form, first, save } = controls(view.container)
    first.focus()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.click(save)
    expect(submit).not.toHaveBeenCalled()
    await view.rerender(<Example kind={kind} blocked submit={submit} />)
    form.requestSubmit()
    expect(submit).not.toHaveBeenCalled()
    expect(first.textContent).toBe('11')
    expect(form.querySelector('[role=alert]')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    expect(first.textContent).toBe('12')
    expect(form.checkValidity()).toBe(true)
    const end = form.querySelectorAll<HTMLElement>('[data-segment=day]')[1]
    if (end) {
      end.focus()
      await userEvent.keyboard('{ArrowUp}')
      await userEvent.click(save)
      expect(submit).not.toHaveBeenCalled()
      expect(document.activeElement).toBe(end)
      await userEvent.keyboard('{Escape}')
      expect(end.textContent).toBe('14')
    }
    await view.rerender(<Example kind={kind} loading submit={submit} />)
    await userEvent.keyboard('{ArrowUp}')
    form.requestSubmit()
    await view.rerender(<Example kind={kind} submit={submit} />)
    await expect.poll(() => form.matches(':valid')).toBe(true)
    expect(submit).not.toHaveBeenCalled()
    await userEvent.click(save)
    expect(submit).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining('2026-03-13'),
    )
    await view.unmount()
  }
})
