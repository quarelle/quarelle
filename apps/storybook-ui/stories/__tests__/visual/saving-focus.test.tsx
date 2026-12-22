import { expect, test, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  Combobox,
  DateField,
  DateTimeField,
  DateRangeField,
  DateTimeRangeField,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const day = '2026-03-12'
const time = day + 'T10:00'
const period = { from: day, to: '2026-03-15' }
const timed = { from: time, to: period.to + 'T12:00' }
const fields = ['date', 'time', 'range', 'timed range'] as const
const group = () => document.querySelector<HTMLElement>('[role=group]')!
const picker = () => group().querySelector('button')!
const dialog = () => document.querySelector('[role=dialog]')

test.each(fields)(
  '%s keeps the picker focused and opens immediately after saving',
  async kind => {
    const onValueChange = vi.fn()
    function view(pending: boolean) {
      const props = {
        label: 'Meeting',
        locale: 'en-US',
        pending,
        onValueChange,
      }
      switch (kind) {
        case 'date':
          return <DateField {...props} value={day} />
        case 'time':
          return <DateTimeField {...props} value={time} />
        case 'range':
          return <DateRangeField {...props} value={period} />
        case 'timed range':
          return <DateTimeRangeField {...props} value={timed} />
      }
    }
    const screen = await render(view(false))
    const trigger = picker()
    const segment = group().querySelector<HTMLElement>('[data-segment]')!
    const clear = group().querySelectorAll('button')[1]!
    clear.focus()
    await screen.rerender(view(true))
    expect(document.activeElement).toBe(segment)
    expect(clear.isConnected).toBe(false)
    await screen.rerender(view(false))
    expect(document.activeElement).toBe(segment)
    trigger.focus()
    await screen.rerender(view(true))
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute('aria-disabled')).toBe('true')
    expect(trigger.querySelector('[data-pending-spinner]')).not.toBeNull()
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(trigger, { force: true })
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(trigger)
    await screen.rerender(view(false))
    expect(picker()).toBe(trigger)
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute('aria-disabled')).not.toBe('true')
    trigger.click()
    await expect.poll(dialog).not.toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
  },
)

test('Finishing a save respects other locks and leaves external focus alone', async () => {
  const view = (pending: boolean, lock?: 'disabled' | 'readOnly') => (
    <>
      <DateField
        label="Meeting"
        value={day}
        onValueChange={() => {}}
        pending={pending}
        disabled={lock === 'disabled'}
        readOnly={lock === 'readOnly'}
        error={pending ? undefined : 'Unavailable'}
      />
      <button id="outside">After</button>
    </>
  )
  const screen = await render(view(false))
  const outside = document.getElementById('outside')!
  group().querySelectorAll('button')[1]!.focus()
  outside.focus()
  for (const lock of ['readOnly', 'disabled'] as const) {
    await screen.rerender(view(true))
    await screen.rerender(view(false, lock))
    expect(document.activeElement).toBe(outside)
    expect(
      picker().disabled || picker().getAttribute('aria-disabled') === 'true',
    ).toBe(true)
    picker().click()
    expect(dialog()).toBeNull()
  }
  await screen.rerender(view(false))
  picker().focus()
  await userEvent.keyboard('{Enter}')
  await expect.poll(dialog).not.toBeNull()
})

test('Saving returns focus from single Combobox clear without opening the list or changing selection', async () => {
  const onValueChange = vi.fn()
  const view = (pending: boolean) => (
    <>
      <Combobox
        label="City"
        lang="en"
        options={[{ value: 'o', label: 'Omsk' }]}
        value="o"
        pending={pending}
        onValueChange={onValueChange}
      />
      <button id="outside">After</button>
    </>
  )
  const screen = await render(view(false))
  const input = document.querySelector<HTMLInputElement>('[role=combobox]')!
  document
    .querySelector<HTMLButtonElement>('[aria-label="Clear selection"]')!
    .focus()
  await screen.rerender(view(true))
  expect(document.activeElement).toBe(input)
  expect(input.value).toBe('Omsk')
  expect(input.getAttribute('aria-expanded')).toBe('false')
  const outside = document.getElementById('outside')!
  outside.focus()
  await screen.rerender(view(false))
  await screen.rerender(view(true))
  expect(document.activeElement).toBe(outside)
  expect(onValueChange).not.toHaveBeenCalled()
})
