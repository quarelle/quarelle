import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { composeStories } from '@storybook/react-vite'
import { Calendar, UiLocaleProvider, type CalendarRange } from '@quarelle/ui'
import * as stories from '../../UI.Calendar.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { CalendarLoading, CalendarToday, CalendarLocale } =
  composeStories(stories)
const day = (iso: string) =>
  document.querySelector<HTMLButtonElement>(`[data-day="${iso}"] button`)!
const march = (d: number) => day('2026-03-' + d)
const chosen = (el: HTMLElement) =>
  el.closest('[role=gridcell]')?.getAttribute('aria-selected')
const next = () =>
  document.querySelector<HTMLButtonElement>('[aria-label="Next month"]')!

test('CALP5: range joins the endpoints and rounds exposed week and month edges', async () => {
  const view = await render(
    <Calendar
      locale="en-GB"
      mode="range"
      month="2026-03"
      value={{ from: '2026-03-12', to: '2026-03-17' }}
      onValueChange={() => {}}
    />,
  )
  const cell = (d: number) => getComputedStyle(march(d).closest('td')!)
  const radius = getComputedStyle(march(12)).borderTopLeftRadius
  expect(parseFloat(radius)).toBeGreaterThan(0)
  expect(cell(12).backgroundColor).toBe(cell(13).backgroundColor)
  expect(cell(17).backgroundColor).toBe(cell(16).backgroundColor)
  expect(cell(13).backgroundColor).not.toBe(cell(11).backgroundColor)
  expect(cell(13).borderRadius).toBe('0px')
  expect(cell(15).borderTopRightRadius).toBe(radius)
  expect(cell(16).borderBottomLeftRadius).toBe(radius)
  await view.unmount()
  await render(
    <Calendar
      locale="en-GB"
      mode="range"
      month="2026-04"
      value={{ from: '2026-03-31', to: '2026-04-04' }}
      onValueChange={() => {}}
    />,
  )
  expect(
    getComputedStyle(day('2026-04-01').closest('td')!).borderTopLeftRadius,
  ).toBe(radius)
})

test('CALP1: first day, inclusive range and required single selection', async () => {
  const change = vi.fn()
  const view = await render(
    <Calendar
      mode="single"
      required
      value="2026-03-15"
      onValueChange={change}
    />,
  )
  await userEvent.click(march(15))
  expect(change).not.toHaveBeenCalledWith(null)
  await userEvent.click(march(16))
  expect(change).toHaveBeenLastCalledWith('2026-03-16')
  await view.unmount()
  function Range() {
    const [value, setValue] = useState<CalendarRange>({ from: null, to: null })
    return (
      <Calendar
        mode="range"
        month="2026-03"
        value={value}
        onValueChange={v => {
          change(v)
          setValue(v)
        }}
        isDateDisabled={d => d === '2026-03-18'}
      />
    )
  }
  await render(<Range />)
  await userEvent.click(march(14))
  expect(change).toHaveBeenLastCalledWith({ from: '2026-03-14', to: null })
  await userEvent.click(march(16))
  expect(change).toHaveBeenLastCalledWith({
    from: '2026-03-14',
    to: '2026-03-16',
  })
  for (const day of [14, 15, 16]) expect(chosen(march(day))).toBe('true')
  for (const day of [13, 17]) expect(chosen(march(day))).not.toBe('true')
  await userEvent.click(march(20))
  expect(change).toHaveBeenLastCalledWith({ from: '2026-03-20', to: null })
})
test('calendar inherits the time zone and honors a local override', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(new Date('2026-03-19T01:30:00Z'))
    const sample = (timeZone?: string) => (
      <UiLocaleProvider timeZone="America/New_York">
        <Calendar
          mode="single"
          timeZone={timeZone}
          month="2026-03"
          value={null}
          onValueChange={() => {}}
        />
      </UiLocaleProvider>
    )
    const view = await render(sample())
    const today = () =>
      view.container.querySelector('[data-today]')?.getAttribute('data-day')
    expect(today()).toBe('2026-03-18')
    await view.rerender(sample('UTC'))
    expect(today()).toBe('2026-03-19')
  } finally {
    vi.useRealTimers()
  }
})

test('CALP2: visible month changes independently of a local day across zones', async () => {
  const value = vi.fn(),
    month = vi.fn()
  for (const zone of ['Pacific/Kiritimati', 'America/Los_Angeles']) {
    const view = await render(
      <Calendar
        mode="single"
        value="2026-03-12"
        locale="en-US"
        timeZone={zone}
        month="2026-03"
        onMonthChange={month}
        onValueChange={value}
      />,
    )
    expect(chosen(march(12))).toBe('true')
    await userEvent.click(next())
    expect(month).toHaveBeenLastCalledWith('2026-04')
    expect(value).not.toHaveBeenCalled()
    march(12).focus()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(value).toHaveBeenLastCalledWith('2026-03-13')
    await view.unmount()
    value.mockClear()
  }
})
test('CALP6: the week sets the width and only months that do not fit use a short name', async () => {
  const { container } = await render(<CalendarLocale />)
  await document.fonts.ready
  const grids = [...container.querySelectorAll('table')]
  expect(grids).toHaveLength(3)
  const captions = [
    ...container.querySelectorAll<HTMLElement>('[role=combobox]'),
  ].filter((_, i) => i % 2 === 0)
  const names = () => captions.map(item => item.innerText.trim())
  const arrows = [...container.querySelectorAll('nav button')]
  expect(arrows).toHaveLength(6)
  const positions = () => arrows.map(button => button.getBoundingClientRect().x)
  expect(grids.map(t => t.offsetWidth)).toEqual([224, 224, 224])
  const start = positions()
  await expect
    .poll(names)
    .toEqual(
      ['ru-RU', 'en-US', 'en-GB'].map(locale =>
        new Intl.DateTimeFormat(locale, { month: 'short' }).format(
          new Date(2026, 8, 1),
        ),
      ),
    )
  await userEvent.click(arrows[0]!)
  await expect.poll(names).toEqual(['август', 'August', 'August'])
  expect(positions()).toEqual(start)
  await userEvent.click(arrows[1]!)
  const calendar = grids[0]!.closest<HTMLElement>('[data-qrl-ui]')!
  calendar.style.setProperty('--qrl-comp-calendar-day-size', '40px')
  await expect.poll(() => names()[0]).toBe('сентябрь')
  expect(grids[0]!.offsetWidth).toBe(280)
  calendar.style.removeProperty('--qrl-comp-calendar-day-size')
  await expect.poll(() => names()[0]).not.toBe('сентябрь')
  expect(positions()).toEqual(start)
})

test('CALP7: localized weeks and full month options share navigation without changing the selected date', async () => {
  const { container } = await render(<CalendarLocale />)
  const grids = [...container.querySelectorAll('table')]
  expect(grids.map(table => table.querySelector('th')?.textContent)).toEqual([
    'пн',
    'Su',
    'Mo',
  ])
  const names = () => grids.map(table => table.getAttribute('aria-label'))
  const september = ['сентябрь 2026 г.', 'September 2026', 'September 2026']
  expect(names()).toEqual(september)
  for (const [i, trigger] of [
    ...container.querySelectorAll<HTMLElement>('[role=combobox]'),
  ]
    .filter((_, j) => j % 2 === 0)
    .entries()) {
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const options = () => document.querySelectorAll('[data-open] [role=option]')
    await expect.poll(() => options().length).toBe(12)
    expect(options()[8]!.textContent?.trim()).toBe(
      i === 0 ? 'сентябрь' : 'September',
    )
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect
      .poll(names)
      .toEqual(['октябрь 2026 г.', 'October 2026', 'October 2026'])
    await expect.poll(() => document.activeElement).toBe(trigger)
    await userEvent.click(container.querySelector('nav button')!)
    await expect.poll(names).toEqual(september)
    expect(
      container.querySelectorAll('[data-day="2026-09-15"][aria-selected=true]'),
    ).toHaveLength(3)
  }
})

test('CALP3: unavailable days and a loading month block selection without blocking navigation', async () => {
  const change = vi.fn(),
    move = vi.fn()
  const props = {
    mode: 'single' as const,
    value: '2026-03-12',
    onValueChange: change,
    month: '2026-03',
    locale: 'en-US',
    onMonthChange: move,
  }
  const view = await render(
    <Calendar {...props} isDateDisabled={date => date === '2026-03-17'} />,
  )
  march(17).click()
  expect(change).not.toHaveBeenCalled()
  await view.rerender(<Calendar {...props} loading />)
  expect(view.container.querySelector('[aria-busy=true]')).not.toBeNull()
  march(16).click()
  expect(change).not.toHaveBeenCalled()
  await userEvent.click(next())
  expect(move).toHaveBeenCalledWith('2026-04')
  await view.unmount()
  const demo = await render(<CalendarLoading />)
  const forward = () =>
    demo.container.querySelectorAll<HTMLButtonElement>('nav button')[1]!
  await userEvent.click(forward())
  await userEvent.click(forward())
  expect(day('2026-05-12')).not.toBeNull()
  await expect
    .poll(() => demo.container.querySelector('[aria-busy=true]'), {
      timeout: 3200,
    })
    .toBeNull()
  expect(day('2026-05-12')).not.toBeNull()
  expect(day('2026-05-13').disabled).toBe(true)
})
test('CALP4: today is distinct from focus and selection', async () => {
  const demo = await render(<CalendarToday />)
  const today = demo.container.querySelector<HTMLElement>(
    '[data-today] button',
  )!
  expect(getComputedStyle(today).textDecorationLine).toContain('underline')
  expect(chosen(today)).not.toBe('true')
  today.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).not.toBe(today)
  expect(demo.container.querySelector('[aria-selected=true]')).toBeNull()
  await userEvent.keyboard('{Enter}')
  expect(demo.container.querySelector('[aria-selected=true]')).not.toBeNull()
})
