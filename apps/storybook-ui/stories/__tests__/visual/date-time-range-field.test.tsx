import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  DateTimeRangeField,
  UiLocaleProvider,
  type DateTimeRangeFieldProps,
  type DateTimeRange,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const period = { from: '2026-03-12T14:30', to: '2026-03-16T18:00' }
const empty = { from: null, to: null }
function Form({
  initial = period,
  width = 460,
  lang = 'ru',
  ...props
}: Partial<DateTimeRangeFieldProps> & {
  initial?: DateTimeRange
  width?: number
  lang?: string
}) {
  const [value, setValue] = useState(initial)
  const [replacement, setReplacement] = useState(props.value)
  if (replacement !== props.value) {
    setReplacement(props.value)
    if (props.value) setValue(props.value)
  }
  return (
    <UiLocaleProvider lang={lang}>
      <button id="outside">Outside</button>
      <div style={{ width }}>
        <DateTimeRangeField
          label="Booking"
          onValueChange={setValue}
          locale="ru-RU"
          step={15}
          {...props}
          value={value}
        />
      </div>
      <output>{JSON.stringify(value)}</output>
    </UiLocaleProvider>
  )
}
const result = () => JSON.parse(document.querySelector('output')!.textContent!)
const part = (i: number) =>
  document.querySelectorAll<HTMLElement>('[data-segment]')[i]
const trigger = () =>
  document.querySelector<HTMLButtonElement>('[role=group] button')!
const keys = (text: string) => userEvent.keyboard(text)
const leave = () => userEvent.click(document.getElementById('outside')!)
const day = (n: number) =>
  document.querySelector<HTMLButtonElement>(
    '[data-day="2026-03-' + n + '"] button',
  )!
async function open() {
  await userEvent.click(trigger())
  await expect.poll(() => day(12)).not.toBeNull()
}
async function clock(index: number) {
  await userEvent.click(
    document.querySelectorAll<HTMLButtonElement>(
      '[data-popup-surface] button[aria-haspopup=dialog]',
    )[index],
  )
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .not.toBeNull()
}
function option(column: string, value: string) {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      '[data-time-columns] [aria-label="' + column + '"] button',
    ),
  ).find(e => e.textContent === value)!
}
async function time(i: number, h: string, m: string) {
  await clock(i)
  await userEvent.click(option('Часы', h))
  await userEvent.click(option('Минуты', m))
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .toBeNull()
}
test('provider language preserves unfinished end hours without committing', async () => {
  const save = vi.fn()
  const sample = (lang: 'ru' | 'en') => (
    <UiLocaleProvider lang={lang} locale="ru-RU">
      <Form lang={undefined} locale={undefined} onValueCommitted={save} />
    </UiLocaleProvider>
  )
  const view = await render(sample('ru'))
  part(8)!.focus()
  await keys('1')
  await view.rerender(sample('en'))
  expect(document.activeElement).toBe(part(8))
  expect(save).not.toHaveBeenCalled()
  await keys('2{Enter}')
  expect(save).toHaveBeenCalledExactlyOnceWith({
    ...period,
    to: '2026-03-16T12:00',
  })
})

test('a changed start date discards partial typing in the end time', async () => {
  const save = vi.fn()
  const view = await render(<Form onValueCommitted={save} />)
  const hour = part(8)!
  hour.focus()
  await keys('1')
  const replacement = { ...period, from: '2026-03-11T14:30' }
  await view.rerender(<Form value={replacement} onValueCommitted={save} />)
  expect(document.activeElement).toBe(hour)
  await keys('2{Enter}')
  expect(save).toHaveBeenCalledExactlyOnceWith({
    ...replacement,
    to: '2026-03-16T02:00',
  })
})
test('DTR1: a single edit across a calendar and both nested clocks', async () => {
  const commit = vi.fn()
  await render(
    <Form initial={empty} month="2026-03" onValueCommitted={commit} />,
  )
  await open()
  await userEvent.click(day(12))
  await userEvent.click(day(16))
  expect(result()).toEqual(empty)
  await time(0, '14', '30')
  expect(result()).toEqual(empty)
  await time(1, '18', '00')
  expect(result()).toEqual(period)
  expect(commit).not.toHaveBeenCalled()
  await leave()
  await expect.poll(() => commit.mock.calls).toEqual([[period]])
})
test('DTR2: switch locale, wrap narrow ranges and cross endpoints with arrows', async () => {
  const v = await render(<Form />)
  expect(part(0).getBoundingClientRect().top).toBe(
    part(5).getBoundingClientRect().top,
  )
  part(4).focus()
  await keys('{ArrowRight}')
  expect(document.activeElement).toBe(part(5))
  await keys('{ArrowLeft}')
  expect(document.activeElement).toBe(part(4))
  await v.rerender(<Form width={280} locale="en-US" />)
  expect(part(6).getBoundingClientRect().top).toBeGreaterThan(
    part(0).getBoundingClientRect().top,
  )
  expect(part(5).textContent).toBe('PM')
  expect(part(11).textContent).toBe('PM')
})
test('DTR3: one day, open interval, incomplete clock and escape', async () => {
  const commit = vi.fn()
  await render(
    <Form initial={empty} allowOpenRange onValueCommitted={commit} />,
  )
  part(0).focus()
  await keys('1203202614{Enter}')
  expect(commit).not.toHaveBeenCalled()
  part(0).focus()
  await keys('120320261430{Enter}')
  expect(commit).toHaveBeenLastCalledWith({ ...period, to: null })
  part(5).focus()
  await keys('120320261530{Enter}')
  expect(commit).toHaveBeenLastCalledWith({ ...period, to: '2026-03-12T15:30' })
  await open()
  await clock(1)
  await userEvent.click(option('Часы', '16'))
  await keys('{Escape}')
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .toBeNull()
  expect(day(12)).not.toBeNull()
  expect(result().to).toBe('2026-03-12T16:30')
  await keys('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger())
  expect(result().to).toBe('2026-03-12T16:30')
  await keys('{Escape}')
  expect(result().to).toBe('2026-03-12T15:30')
  expect(commit).toHaveBeenCalledTimes(2)
})
test('DTR4: endpoint restrictions in lists and manual entry, order and whole interval', async () => {
  const commit = vi.fn()
  await render(
    <Form
      isTimeDisabled={(_, t, { position, range }) =>
        position === 'to' && !!range.from && t.startsWith('17:')
      }
      isRangeDisabled={r => r.to.endsWith('19:00')}
      onValueCommitted={commit}
    />,
  )
  await open()
  await clock(1)
  expect(option('Часы', '17').disabled).toBe(true)
  await keys('{Escape}')
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .toBeNull()
  await keys('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger())
  for (const text of ['17', '19']) {
    part(8).focus()
    await keys(text + '{Enter}')
    expect(result()).toEqual(period)
  }
  part(5).focus()
  await keys('11{Enter}')
  expect(commit).not.toHaveBeenCalled()
})
test('DTR5: delayed month validation, saving and locks', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  const form = (month: string, loading = false) => (
    <Form
      month={month}
      loading={loading}
      onMonthChange={change}
      onValueCommitted={commit}
    />
  )
  const v = await render(form('2026-03'))
  part(6).focus()
  await keys('{ArrowUp}{Enter}')
  expect(change).toHaveBeenCalledWith('2026-04')
  await v.rerender(form('2026-04', true))
  expect(commit).not.toHaveBeenCalled()
  await v.rerender(form('2026-04'))
  await expect
    .poll(() => commit.mock.calls)
    .toEqual([[{ ...period, to: '2026-04-16T18:00' }]])
  for (const state of [
    { pending: true },
    { readOnly: true },
    { disabled: true },
  ]) {
    await v.rerender(<Form {...state} />)
    expect(part(0).tabIndex).toBe('disabled' in state ? -1 : 0)
    part(0).focus()
    await keys('{ArrowUp}')
    expect(result().from).toBe(period.from)
  }
})

test('A partial clock survives a visit to the calendar without publishing midnight', async () => {
  const commit = vi.fn()
  await render(
    <Form initial={empty} month="2026-03" onValueCommitted={commit} />,
  )
  await open()
  const times = document.querySelectorAll<HTMLElement>(
    '[data-popup-surface] [data-segment=hours]',
  )
  times[0].focus()
  await keys('14')
  await userEvent.click(day(12))
  await userEvent.click(day(12))
  expect(part(3).textContent).toBe('14')
  expect(part(4).hasAttribute('data-empty')).toBe(true)
  expect(result()).toEqual(empty)
  document
    .querySelector<HTMLElement>('[data-popup-surface] [data-segment=minutes]')!
    .focus()
  await keys('30')
  times[1].focus()
  await keys('1545{Enter}')
  expect(commit.mock.calls).toEqual([
    [{ from: period.from, to: '2026-03-12T15:45' }],
  ])
  await leave()
  expect(commit).toHaveBeenCalledTimes(1)
})
