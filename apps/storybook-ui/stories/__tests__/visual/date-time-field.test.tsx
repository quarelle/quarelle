import { useState } from 'react'
import { expect, onTestFinished, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  DateTimeField,
  UiLocaleProvider,
  type DateTimeFieldProps,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const original = '2026-03-12T14:30'

function Form({
  initial = original,
  change,
  lang = 'ru',
  ...props
}: Partial<DateTimeFieldProps> & {
  lang?: string
  initial?: string | null
  change?: (v: string | null) => void
}) {
  const [value, setValue] = useState(initial)
  const [replacement, setReplacement] = useState(props.value)
  if (replacement !== props.value) {
    setReplacement(props.value)
    if (props.value !== undefined) setValue(props.value)
  }
  return (
    <UiLocaleProvider lang={lang}>
      <DateTimeField
        label="Meeting"
        locale="ru-RU"
        step={15}
        onValueChange={v => {
          change?.(v)
          setValue(v)
        }}
        {...props}
        value={value}
      />
      <output>{value}</output>
      <button id="outside">Next</button>
    </UiLocaleProvider>
  )
}
const part = (key: string) =>
  document.querySelector<HTMLElement>('[data-segment="' + key + '"]')!
const result = () => document.querySelector('output')!.textContent
const trigger = () =>
  document.querySelector<HTMLButtonElement>('[role=group] button')!
const day = (d: number) =>
  document.querySelector<HTMLButtonElement>(
    '[data-day="2026-03-' + d + '"] button',
  )!
const option = (col: string, n: string) =>
  Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      'div[aria-label="' + col + '"] button',
    ),
  ).find(el => el.textContent === n)!
async function openTime() {
  await userEvent.click(
    document.querySelector<HTMLButtonElement>(
      '[data-popup-surface] button[aria-haspopup="dialog"]',
    )!,
  )
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .not.toBeNull()
}
async function open() {
  await userEvent.click(trigger())
  await expect.poll(() => day(12)).not.toBeNull()
}
test('DTM1: locale changes preserve local date, time and matching labels', async () => {
  const view = await render(<Form timeZone="Pacific/Kiritimati" />)
  const names = () =>
    Array.from(view.container.querySelectorAll('[aria-label]'), node =>
      node.getAttribute('aria-label'),
    )
  const russian = names()
  expect(russian).toEqual(
    expect.arrayContaining(['День', 'Часы', 'Выбрать дату и время']),
  )
  await view.rerender(<Form locale="RU-ru" timeZone="Pacific/Kiritimati" />)
  expect(names()).toEqual(russian)
  expect(result()).toBe(original)
  expect(part('hours').textContent).toBe('14')
  expect(document.querySelector('[data-segment]')).toBe(part('day'))
  // Региональный формат не меняет язык подписей, его меняет `lang`.
  await view.rerender(<Form locale="en-US" timeZone="America/New_York" />)
  expect(part('period').textContent).toBe('PM')
  expect(names()).toEqual(expect.arrayContaining(['День', 'Часы']))
  await view.rerender(
    <Form lang="en" locale="en-US" timeZone="America/New_York" />,
  )
  expect(names()).toEqual(expect.arrayContaining(['Day', 'Hours']))
  expect(part('hours').textContent).toBe('02')
  expect(part('period').textContent).toBe('PM')
  expect(document.querySelector('[data-segment]')).toBe(part('month'))
  expect(result()).toBe(original)
  part('minutes').focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(result()).toBe('2026-03-12T14:45')
})
test.each(['inline', 'popup'])(
  'external replacement clears the %s clock buffer',
  async location => {
    const save = vi.fn()
    const view = await render(<Form onValueCommitted={save} />)
    if (location === 'popup') await open()
    const hours = document.querySelector<HTMLElement>(
      location === 'popup'
        ? '[role=dialog] [data-segment=hours]'
        : '[data-segment=hours]',
    )!
    hours.focus()
    await userEvent.keyboard('1')
    await view.rerender(
      <Form value="2026-03-22T17:45" onValueCommitted={save} />,
    )
    expect(document.activeElement).toBe(hours)
    await userEvent.keyboard('2{Enter}')
    expect(save).toHaveBeenCalledExactlyOnceWith('2026-03-22T02:45')
  },
)
test('DTM2: calendar and clock share one edit until Escape, Enter or leaving', async () => {
  const save = vi.fn()
  await render(<Form onValueCommitted={save} />)
  await open()
  await userEvent.click(day(17))
  expect(result()).toBe('2026-03-17T14:30')
  await openTime()
  await userEvent.click(option('Минуты', '45'))
  expect(result()).toBe('2026-03-17T14:45')
  expect(save).not.toHaveBeenCalled()
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .toBeNull()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger())
  expect(result()).toBe('2026-03-17T14:45')
  await userEvent.keyboard('{Escape}')
  expect(result()).toBe(original)
  part('year').focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(part('hours'))
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(part('year'))
  part('hours').focus()
  await userEvent.keyboard('1645{Enter}')
  expect(save.mock.calls).toEqual([['2026-03-12T16:45']])
  await userEvent.click(
    document.querySelectorAll<HTMLButtonElement>('[role=group] button')[1]!,
  )
  expect(result()).toBe('')
  await userEvent.click(document.getElementById('outside')!)
  expect(save.mock.calls).toEqual([['2026-03-12T16:45'], [null]])
})
test('DTM3: both input orders, no default midnight, blocked hour and minute, manual checks', async () => {
  const change = vi.fn(),
    save = vi.fn()
  const blocked = (d: string, t: string) =>
    d === '2026-03-12' && (t.startsWith('13:') || t === '14:15')
  await render(
    <Form
      initial={null}
      change={change}
      isTimeDisabled={blocked}
      onValueCommitted={save}
    />,
  )
  part('day').focus()
  await userEvent.keyboard('12032026')
  expect(change).not.toHaveBeenCalled()
  expect(part('hours').getAttribute('data-empty')).not.toBeNull()
  await userEvent.keyboard('1415')
  expect(change).not.toHaveBeenCalled()
  expect(document.querySelector('[role=alert]')).not.toBeNull()
  await open()
  await openTime()
  expect(option('Часы', '13').disabled).toBe(true)
  expect(option('Часы', '14').disabled).toBe(false)
  expect(option('Минуты', '15').disabled).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect
    .poll(() => document.querySelector('[data-time-columns]'))
    .toBeNull()
  expect(day(12)).not.toBeNull()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger())
  await userEvent.keyboard('{Escape}')
  expect(save).not.toHaveBeenCalled()
  part('hours').focus()
  await userEvent.keyboard('1430')
  expect(change).not.toHaveBeenCalled()
  part('day').focus()
  await userEvent.keyboard('12032026{Enter}')
  expect(change.mock.calls).toEqual([[original]])
  expect(save.mock.calls).toEqual([[original]])
})
test('DTM4: validate the new pair after loading and prevent edits while saving', async () => {
  const save = vi.fn(),
    request = vi.fn()
  const props = { onValueCommitted: save, onMonthChange: request }
  const v = await render(<Form {...props} month="2026-03" />)
  part('month').focus()
  await userEvent.keyboard('04{Enter}')
  expect(request).toHaveBeenCalledWith('2026-04')
  await v.rerender(<Form {...props} month="2026-04" loading />)
  expect(save).not.toHaveBeenCalled()
  const blocked = vi.fn(() => true)
  await v.rerender(<Form {...props} month="2026-04" isTimeDisabled={blocked} />)
  expect(blocked).toHaveBeenCalledWith('2026-04-12', '14:30')
  expect(result()).toBe(original)
  expect(save).not.toHaveBeenCalled()
  part('month').focus()
  await userEvent.keyboard('05{Enter}{Escape}')
  await v.rerender(<Form {...props} month="2026-05" />)
  expect(save).not.toHaveBeenCalled()
  part('month').focus()
  await userEvent.keyboard('06{Enter}')
  await v.rerender(<Form {...props} month="2026-06" />)
  await expect.poll(() => save.mock.calls).toEqual([['2026-06-12T14:30']])
  await v.rerender(<Form pending />)
  part('minutes').focus()
  await userEvent.keyboard('{ArrowUp}{Enter}')
  expect(save).toHaveBeenCalledTimes(1)
  expect(document.querySelector('[aria-busy=true]')).not.toBeNull()
})
test('DTM5: focus in a narrow field, readOnly and disabled, calendar hints', async () => {
  const v = await render(
    <div style={{ width: 155 }}>
      <Form readOnly />
    </div>,
  )
  part('minutes').focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(result()).toBe(original)
  expect(part('minutes').getBoundingClientRect().right).toBeLessThanOrEqual(
    trigger().getBoundingClientRect().left,
  )
  await v.rerender(<Form disabled />)
  expect(part('hours').tabIndex).toBe(-1)
  await v.rerender(
    <Form
      getDateTooltip={() => 'Fully booked'}
      isDateDisabled={d => d.endsWith('-13')}
    />,
  )
  await open()
  await userEvent.hover(day(13))
  await expect
    .poll(
      () =>
        document.querySelector('[data-tooltip-popup][data-open]')?.textContent,
    )
    .toBe('Fully booked')
  expect(day(13).disabled).toBe(true)
})

test('Closing the picker by clicking outside accepts one edit, even on a non-focusable target', async () => {
  const save = vi.fn()
  await render(
    <>
      <p id="blank">Outside</p>
      <button id="before">Before</button>
      <Form onValueCommitted={save} />
    </>,
  )
  await open()
  await userEvent.click(day(17))
  await userEvent.click(document.getElementById('blank')!)
  await expect.poll(() => save.mock.calls).toEqual([['2026-03-17T14:30']])
  await expect.poll(() => document.querySelector('[role=dialog]')).toBeNull()
  await open()
  await userEvent.click(day(18))
  await userEvent.click(document.getElementById('before')!)
  await expect
    .poll(() => save.mock.calls)
    .toEqual([['2026-03-17T14:30'], ['2026-03-18T14:30']])
})

test('Picking a day in an empty field leaves time blank until both clock columns are set', async () => {
  const change = vi.fn()
  await render(<Form initial={null} change={change} month="2026-03" />)
  await open()
  await userEvent.click(day(12))
  expect(part('hours').hasAttribute('data-empty')).toBe(true)
  expect(part('minutes').hasAttribute('data-empty')).toBe(true)
  await openTime()
  await userEvent.click(option('Часы', '14'))
  expect(change).not.toHaveBeenCalled()
  await userEvent.click(option('Минуты', '30'))
  expect(change.mock.calls).toEqual([[original]])
})

test('DTM6: a single divider spans the popup between calendar and time on both layouts', async () => {
  const viewport = { width: innerWidth, height: innerHeight }
  onTestFinished(() => page.viewport(viewport.width, viewport.height))
  await page.viewport(900, 720)
  await render(<Form />)
  await open()
  const clock = document.querySelector<HTMLElement>(
    '[data-popup-surface] > :first-child > :last-child',
  )!
  expect(clock.querySelector('[data-segment="hours"]')).not.toBeNull()
  const divider = clock.previousElementSibling as HTMLElement
  const calendar = divider.previousElementSibling as HTMLElement
  const surface = clock.closest<HTMLElement>('[data-popup-surface]')!
  expect(divider.offsetHeight).toBe(1)
  expect(divider.offsetWidth).toBe(surface.clientWidth)
  await page.viewport(350, 640)
  await expect.poll(() => divider.offsetHeight).toBe(1)
  expect(divider.offsetWidth).toBe(surface.clientWidth)
  expect(divider.offsetTop - calendar.offsetTop - calendar.offsetHeight).toBe(8)
  expect(clock.offsetTop - divider.offsetTop - divider.offsetHeight).toBe(8)
})
