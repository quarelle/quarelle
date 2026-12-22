import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  DateRangeField,
  type CalendarRange,
  type DateRangeFieldProps,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const period = { from: '2026-03-12', to: '2026-03-16' }
const empty = { from: null, to: null }
function Form({
  initial = period,
  ...props
}: Partial<DateRangeFieldProps> & { initial?: CalendarRange }) {
  const [value, setValue] = useState<CalendarRange>(initial)
  const [replacement, setReplacement] = useState(props.value)
  if (replacement !== props.value) {
    setReplacement(props.value)
    if (props.value) setValue(props.value)
  }
  return (
    <>
      <div style={{ width: 190 }}>
        <DateRangeField
          locale="ru-RU"
          label="Booking"
          onValueChange={setValue}
          {...props}
          value={value}
        />
      </div>
      <output>{JSON.stringify(value)}</output>
      <button id="outside">Next</button>
    </>
  )
}
const result = () => JSON.parse(document.querySelector('output')!.textContent!)
const part = (i: number) =>
  document.querySelectorAll<HTMLElement>('[data-segment]')[i]
const button = (i = 0) =>
  document.querySelectorAll<HTMLButtonElement>('[role=group] button')[i]
const day = (n: number) =>
  document.querySelector<HTMLButtonElement>(
    '[data-day="2026-03-' + n + '"] button',
  )!
const keys = (text: string) => userEvent.keyboard(text)
const leave = () => document.getElementById('outside')!.focus()

test('DRF1: select two dates in the same popup, restore focus, localize both ends', async () => {
  const commit = vi.fn()
  const view = await render(
    <Form initial={empty} month="2026-03" onValueCommitted={commit} />,
  )
  await userEvent.click(button())
  await expect.poll(() => day(12)).not.toBeNull()
  await userEvent.click(day(12))
  expect(result()).toEqual(empty)
  await userEvent.click(day(16))
  await expect.poll(result).toEqual(period)
  expect(commit).not.toHaveBeenCalled()
  await expect.poll(() => document.activeElement === part(3)).toBe(true)
  await keys('{Enter}')
  leave()
  expect(commit).toHaveBeenCalledExactlyOnceWith(period)
  await view.rerender(<Form locale="en-US" />)
  expect(part(0).dataset.segment).toBe('month')
  expect(part(3).dataset.segment).toBe('month')
})

test('Escape keeps the edited range until pressed outside the calendar', async () => {
  const save = vi.fn()
  await render(<Form onValueCommitted={save} />)
  part(0).focus()
  await keys('{ArrowUp}')
  await userEvent.click(button())
  await expect
    .poll(() => document.activeElement?.closest('[data-day]'))
    .not.toBeNull()
  await keys('{Escape}')
  await expect.poll(() => document.activeElement).toBe(button())
  expect(result()).toEqual({ ...period, from: '2026-03-13' })
  await keys('{Escape}')
  expect(result()).toEqual(period)
  expect(save).not.toHaveBeenCalled()
})
test('a changed end date discards partial typing at the start', async () => {
  const save = vi.fn()
  const view = await render(<Form onValueCommitted={save} />)
  const day = part(0)!
  day.focus()
  await keys('1')
  const replacement = { ...period, to: '2026-03-28' }
  await view.rerender(<Form value={replacement} onValueCommitted={save} />)
  expect(document.activeElement).toBe(day)
  await keys('2{Enter}')
  expect(save).toHaveBeenCalledExactlyOnceWith({
    ...replacement,
    from: '2026-03-02',
  })
})
test('DRF2: partial edits, Escape, clear and either open boundary', async () => {
  const commit = vi.fn()
  const v = await render(<Form onValueCommitted={commit} />)
  part(0).focus()
  await keys('1{Escape}2')
  expect(part(0).textContent).toBe('02')
  await keys('{Escape}{ArrowUp}')
  part(3).focus()
  await keys('{ArrowUp}{Escape}')
  expect(result()).toEqual(period)
  await keys('{Delete}{ArrowRight}{Delete}{ArrowRight}{Delete}{Enter}')
  expect(result()).toEqual(period)
  expect(commit).not.toHaveBeenCalled()
  await v.rerender(<Form allowOpenRange onValueCommitted={commit} />)
  part(0).focus()
  await keys('{Delete}{ArrowRight}{Delete}{ArrowRight}{Delete}{Enter}')
  expect(commit).toHaveBeenLastCalledWith({ ...period, from: null })
  await userEvent.click(button(1))
  leave()
  expect(commit).toHaveBeenLastCalledWith(empty)
  part(0).focus()
  await keys('12032026{Enter}')
  expect(commit).toHaveBeenLastCalledWith({ ...period, to: null })
})
test('DRF3: reject reversed dates, unavailable interior days and excluded intervals', async () => {
  const commit = vi.fn()
  await render(
    <Form
      isDateDisabled={d => d.endsWith('-11')}
      isRangeDisabled={v => v.to.endsWith('-17')}
      onValueCommitted={commit}
    />,
  )
  for (const [i, text] of [
    [0, '18'],
    [0, '10'],
    [3, '17'],
    [0, '3102'],
  ] as const) {
    part(i).focus()
    await keys(text)
    expect(result()).toEqual(period)
    leave()
    expect(commit).not.toHaveBeenCalled()
  }
})
test('DRF4: defer commit for a requested month and ignore cancelled replies', async () => {
  const commit = vi.fn()
  const change = vi.fn()
  const form = (month: string, loading = false) => (
    <Form
      month={month}
      loading={loading}
      onMonthChange={change}
      onValueCommitted={commit}
    />
  )
  const v = await render(form('2026-03'))
  part(1).focus()
  await keys('1{Enter}')
  expect(change).toHaveBeenCalledWith('2026-01')
  await keys('{Escape}')
  part(4).focus()
  await keys('{ArrowUp}{Enter}')
  expect(change).toHaveBeenCalledWith('2026-04')
  await v.rerender(form('2026-04', true))
  expect(commit).not.toHaveBeenCalled()
  await keys('{Escape}')
  await v.rerender(form('2026-04'))
  expect(result()).toEqual(period)
  part(4).focus()
  await keys('{ArrowUp}{Enter}')
  await expect.poll(() => commit.mock.calls.length).toBe(1)
  expect(commit).toHaveBeenCalledWith({ ...period, to: '2026-04-16' })
})
test('DRF5: six accessible segments scroll into view and respect locks', async () => {
  const v = await render(<Form />)
  expect(part(0).getAttribute('aria-label')).not.toBe(
    part(3).getAttribute('aria-label'),
  )
  part(2).focus()
  await keys('{ArrowRight}{ArrowRight}{ArrowRight}')
  expect(document.activeElement).toBe(part(5))
  expect(part(5).parentElement!.scrollLeft).toBeGreaterThan(0)
  for (const props of [
    { readOnly: true },
    { pending: true },
    { disabled: true },
  ]) {
    await v.rerender(<Form {...props} />)
    expect(part(0).tabIndex).toBe('disabled' in props ? -1 : 0)
    part(0).focus()
    await keys('{ArrowUp}')
    expect(result()).toEqual(period)
  }
})
