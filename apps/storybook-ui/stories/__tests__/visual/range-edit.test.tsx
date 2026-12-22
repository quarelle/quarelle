import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  Form,
  DateRangeField,
  DateTimeRangeField,
  type CalendarRange,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const period = (timed: boolean) => ({
  from: '2026-03-12' + (timed ? 'T09:15' : ''),
  to: '2026-03-18' + (timed ? 'T11:30' : ''),
})
function Editor({
  timed,
  initial = period(timed),
  accept,
  change,
  commit,
  submit,
  loading,
  cancel,
  isDateDisabled,
  locale = 'en-GB',
}: {
  timed: boolean
  initial?: CalendarRange
  accept?: (range: CalendarRange) => CalendarRange
  change?: (range: CalendarRange) => void
  commit?: (range: CalendarRange) => void
  submit?: () => void
  loading?: boolean
  cancel?: boolean
  isDateDisabled?: (day: string) => boolean
  locale?: string
}) {
  const [value, setValue] = useState<CalendarRange>(initial)
  const [month, setMonth] = useState('2026-03')
  const Field = timed ? DateTimeRangeField : DateRangeField
  return (
    <Form
      style={{ display: 'flex', gap: 12, alignItems: 'center' }}
      onReset={e => {
        if (cancel) e.preventDefault()
      }}
      onSubmit={e => {
        e.preventDefault()
        submit?.()
      }}
    >
      <Field
        label="Booking"
        locale={locale}
        value={{ ...value }}
        onValueChange={v => {
          change?.(v)
          setValue(accept ? accept(v) : v)
        }}
        onValueCommitted={commit}
        allowOpenRange
        month={month}
        onMonthChange={setMonth}
        loading={loading}
        isDateDisabled={isDateDisabled}
      />
      <button type="reset">Reset</button>
    </Form>
  )
}
const form = () => document.querySelector('form')!
const reset = () => form().querySelector<HTMLButtonElement>('[type=reset]')!
const part = (i = 0) =>
  form().querySelectorAll<HTMLElement>('[data-segment]')[i]!
async function pick(day: number) {
  await userEvent.click(
    form().querySelector<HTMLButtonElement>('[aria-haspopup=dialog]')!,
  )
  const target = () =>
    document.querySelector<HTMLButtonElement>(
      '[data-day="2026-03-' + day + '"] button',
    )
  await expect.poll(target).toBeTruthy()
  await userEvent.click(target()!)
}
for (const timed of [false, true]) {
  const name = timed ? 'date and time' : 'date'
  const count = timed ? 5 : 3
  const original = period(timed)
  test('RFE1: reject or transform a controlled ' + name + ' pair', async () => {
    for (const accept of [
      () => original,
      () => ({ ...original, from: original.from.replace('-12', '-14') }),
    ]) {
      const change = vi.fn(),
        commit = vi.fn()
      const view = await render(
        <Editor {...{ timed, accept, change, commit }} />,
      )
      part().focus()
      await userEvent.keyboard('{ArrowUp}{Enter}')
      form().requestSubmit()
      expect(change).toHaveBeenCalledTimes(1)
      if (accept() === original) expect(commit).not.toHaveBeenCalled()
      else expect(commit).toHaveBeenCalledExactlyOnceWith(accept())
      expect(part().textContent).toBe(accept().from.slice(8, 10))
      await view.unmount()
    }
  })
  test('RFE2: reset and late month response ' + name, async () => {
    const commit = vi.fn(),
      change = vi.fn()
    const props = { timed, commit, change }
    const view = await render(<Editor {...props} loading />)
    part(count + 1).focus()
    await userEvent.keyboard('{ArrowUp}{Enter}')
    form().reset()
    await view.rerender(<Editor {...props} />)
    await expect.poll(() => part(count + 1).textContent).toBe('03')
    expect(change).not.toHaveBeenCalled()
    expect(commit).not.toHaveBeenCalled()
  })
  test('reset while the calendar is open ' + name, async () => {
    const commit = vi.fn()
    await render(<Editor timed={timed} commit={commit} />)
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
  test('reset press, cancelled reset and Tab ' + name, async () => {
    const commit = vi.fn()
    const view = await render(<Editor timed={timed} commit={commit} cancel />)
    part().focus()
    await userEvent.keyboard('{ArrowUp}')
    await userEvent.click(reset())
    expect(commit).not.toHaveBeenCalled()
    part().focus()
    await userEvent.keyboard('{Delete}')
    form().requestSubmit()
    await userEvent.click(reset())
    expect(form().matches(':invalid')).toBe(true)
    await view.rerender(<Editor timed={timed} commit={commit} />)
    await userEvent.click(reset())
    await expect.poll(() => form().matches(':valid')).toBe(true)
    expect(form().querySelector('[role=alert]')).toBeNull()
    expect(part().textContent).toBe('13')
    part().focus()
    await userEvent.keyboard('{ArrowUp}')
    reset().focus()
    expect(commit).toHaveBeenCalledTimes(1)
  })
  test(
    'RFE4: complete either open ' + name + ' boundary in both directions',
    async () => {
      for (const onlyEnd of [true, false]) {
        for (const day of [12, 18, 22]) {
          const anchor = '2026-03-18' + (timed ? 'T11:30' : '')
          const initial = onlyEnd
            ? { from: null, to: anchor }
            : { from: anchor, to: null }
          const view = await render(<Editor timed={timed} initial={initial} />)
          await pick(day)
          expect(part().textContent).toBe(day === 12 ? '12' : '18')
          expect(part(count).textContent).toBe(day === 22 ? '22' : '18')
          if (timed) {
            expect(part(onlyEnd ? 8 : 3).textContent).toBe('11')
            expect(part(onlyEnd ? 9 : 4).textContent).toBe('30')
            expect(part(onlyEnd ? 3 : 8).hasAttribute('data-empty')).toBe(true)
          }
          await view.unmount()
        }
      }
    },
  )
}
test('interior exclusion restarts from clicked date for an open start', async () => {
  await render(
    <Editor
      timed={false}
      initial={{ from: null, to: '2026-03-18' }}
      isDateDisabled={day => day === '2026-03-15'}
    />,
  )
  await pick(12)
  expect(part().textContent).toBe('12')
  expect(part(3).hasAttribute('data-empty')).toBe(true)
})
test('RFE3: malformed values are not open ends', async () => {
  for (const [timed, to, missing] of [
    [false, '2026-03-xx', 3],
    [false, '2026-03-18-bad', -1],
    [true, '2026-03-18X10:30', -1],
    [true, '2026-03-18T9:30', 8],
    [true, '2026-03-18T23:60', 9],
  ] as const) {
    const submit = vi.fn(),
      change = vi.fn()
    const view = await render(
      <Editor
        {...{ timed, submit, change }}
        initial={{ ...period(timed), to }}
      />,
    )
    form().requestSubmit()
    expect(submit, to).not.toHaveBeenCalled()
    expect(change).not.toHaveBeenCalled()
    expect(part().textContent).toBe('12')
    if (missing >= 0)
      expect(part(missing).getAttribute('aria-valuenow')).toBeNull()
    if (missing === 9) expect(part(8).textContent).toBe('23')
    await expect.poll(() => form().querySelector('[role=alert]')).toBeTruthy()
    await view.unmount()
  }
})
test('RFE5: focus the differing part of an earlier end time', async () => {
  for (const [locale, from, to, index] of [
    ['en-GB', '09:15', '08:45', 8],
    ['en-GB', '09:15', '09:05', 9],
    ['en-US', '21:15', '09:15', 11],
  ] as const) {
    const view = await render(
      <Editor
        timed
        locale={locale}
        initial={{ from: '2026-03-12T' + from, to: '2026-03-12T' + to }}
      />,
    )
    form().requestSubmit()
    expect(document.activeElement).toBe(part(index))
    await view.unmount()
  }
})
test('RFE6: one inclusive scan per interval, refresh availability with the same dates', async () => {
  let calls = 0,
    blocked = false
  const props = {
    timed: false,
    initial: { from: '1900-01-01', to: '2100-12-31' },
    isDateDisabled: (d: string) => {
      calls++
      return blocked && d === '1900-01-04'
    },
  }
  const view = await render(<Editor {...props} />)
  // React StrictMode runs memo calculations twice in the browser suite.
  const passes = calls / 73414
  expect([1, 2]).toContain(passes)
  calls = 0
  part().focus()
  await userEvent.keyboard('{ArrowUp}{Enter}')
  expect(calls).toBe(73413 * passes)
  await view.rerender(<Editor {...props} loading />)
  blocked = true
  calls = 0
  await view.rerender(<Editor {...props} />)
  expect(calls).toBe(3 * passes)
  expect(form().matches(':invalid')).toBe(true)
  await view.rerender(<Editor {...props} isDateDisabled={() => false} />)
  expect(form().matches(':valid')).toBe(true)
})
