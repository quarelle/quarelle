import { afterEach, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import { Calendar, UiLocaleProvider } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

afterEach(cleanup)
const single = {
  mode: 'single' as const,
  value: '2026-03-12',
  locale: 'en-US',
  onValueChange: vi.fn(),
}
const day = (iso: string) =>
  document.querySelector<HTMLButtonElement>('[data-day="' + iso + '"] button')!
const grid = () =>
  document.querySelector('[role=grid]')!.getAttribute('aria-label')
const selected = () =>
  Array.from(
    document.querySelectorAll<HTMLElement>('[data-day][aria-selected=true]'),
    e => e.dataset.day,
  )
const monthTrigger = () =>
  document.querySelector<HTMLButtonElement>('[role=combobox]')!
test('CALP8: navigation respects local bounds and DST', async () => {
  const change = vi.fn(),
    move = vi.fn()
  const field = (month: string) => (
    <Calendar
      {...single}
      month={month}
      onMonthChange={move}
      timeZone="America/Los_Angeles"
      onValueChange={change}
    />
  )
  const view = await render(field('1900-01'))
  const nav = () =>
    view.container.querySelectorAll<HTMLButtonElement>('nav button')
  expect(nav()[0]!.ariaDisabled).toBe('true')
  day('1900-01-01').focus()
  await userEvent.keyboard('{PageUp}')
  expect(move).not.toHaveBeenCalled()
  await view.rerender(field('2100-12'))
  expect(nav()[1]!.ariaDisabled).toBe('true')
  day('2100-12-31').focus()
  await userEvent.keyboard('{PageDown}')
  expect(move).not.toHaveBeenCalled()
  await view.rerender(field('2026-03'))
  await userEvent.click(day('2026-03-08'))
  expect(change.mock.calls).toEqual([['2026-03-08']])
})
test('CALP9: invalid inputs never select normalized dates or publish changes', async () => {
  const change = vi.fn(),
    move = vi.fn()
  const props = { ...single, onValueChange: change, onMonthChange: move }
  const view = await render(<Calendar {...props} month="2026-13" />)
  expect(grid()).toBe('March 2026')
  await view.rerender(
    <Calendar {...props} month="2024-02" value="2024-02-29" />,
  )
  expect(selected()).toEqual(['2024-02-29'])
  for (const value of [
    '2024-02-30',
    '2024-2-01',
    '2024-02-01x',
    '0099-02-03',
    'bad',
  ]) {
    await view.rerender(<Calendar {...props} month="2026-00" value={value} />)
    expect(grid()).toBe('February 2024')
    expect(selected()).toEqual([])
  }
  for (const value of [
    { from: '2026-03-12', to: '2026-02-31' },
    { from: '2026-02-31', to: '2026-03-12' },
  ]) {
    await view.rerender(
      <Calendar {...props} mode="range" month="2026-03" value={value} />,
    )
    expect(selected()).toEqual(['2026-03-12'])
  }
  expect(change).not.toHaveBeenCalled()
  expect(move).not.toHaveBeenCalled()
})
test('CALP10: repair focus only inside the loading grid', async () => {
  const change = vi.fn()
  const field = (loading: boolean, blocked: (date: string) => boolean) => (
    <>
      <Calendar
        {...single}
        onValueChange={change}
        loading={loading}
        isDateDisabled={blocked}
      />
      <button id="outside">After</button>
    </>
  )
  const free = () => false
  const view = await render(field(false, free))
  const outside = view.container.querySelector('#outside')!
  for (const right of [true, false]) {
    await view.rerender(field(false, free))
    day('2026-03-12').focus()
    await view.rerender(field(true, free))
    await view.rerender(
      field(false, d => d === '2026-03-12' || (!right && d === '2026-03-13')),
    )
    const target = day(right ? '2026-03-13' : '2026-03-11')
    await expect.poll(() => document.activeElement === target).toBe(true)
    expect(target.tabIndex).toBe(0)
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(outside)
  }
  await view.rerender(field(true, free))
  await view.rerender(field(false, () => true))
  expect(document.activeElement).toBe(outside)
  await view.rerender(field(false, free))
  day('2026-03-12').focus()
  await view.rerender(field(true, free))
  await view.rerender(field(false, () => true))
  expect(document.activeElement).toBe(monthTrigger())
  expect(change).not.toHaveBeenCalled()
})
test('CALP11: stop at a blocked leap day and restart from the clicked edge', async () => {
  const change = vi.fn(),
    seen: string[] = []
  const props = {
    mode: 'range' as const,
    month: '2026-03',
    timeZone: 'America/Los_Angeles',
    value: { from: '1900-01-01', to: null },
    onValueChange: change,
  }
  await render(
    <Calendar
      {...props}
      isDateDisabled={d => {
        if (d.startsWith('2000-')) seen.push(d)
        return d === '2000-02-29'
      }}
    />,
  )
  await userEvent.click(day('2026-03-31'))
  expect(change.mock.calls).toEqual([[{ from: '2026-03-31', to: null }]])
  expect(seen).toHaveLength(60)
  expect(seen.at(-1)).toBe('2000-02-29')
})
test('CALP12: dates follow the region independently of command translations', async () => {
  const view = await render(<Calendar {...single} locale="de-DE" />)
  const lang = () => monthTrigger().closest('[lang]')!.getAttribute('lang')
  expect(lang()).toBe('de-DE')
  expect(grid()).toBe('März 2026')
  expect(view.container.querySelector('th')?.ariaLabel).toBe('Montag')
  expect(day(single.value).ariaLabel).toContain('12. März 2026')
  expect(monthTrigger().ariaLabel).toBe('Month')
  await view.rerender(
    <UiLocaleProvider lang="ru" messages={{ selectedDay: 'Отмечено' }}>
      <Calendar {...single} />
    </UiLocaleProvider>,
  )
  expect(lang()).toBe('en-US')
  expect(grid()).toBe('March 2026')
  expect(monthTrigger().ariaLabel).toBe('Месяц')
  expect(view.container.querySelector('th')?.ariaLabel).toBe('Sunday')
  expect(day(single.value).ariaLabel).toContain('Отмечено')
  expect(selected()).toEqual([single.value])
  expect(single.onValueChange).not.toHaveBeenCalled()
})

test('localized dates keep the visible month and the calendar day across time zones', async () => {
  const props = {
    ...single,
    value: '2026-03-01',
    timeZone: 'Pacific/Kiritimati',
  }
  const view = await render(<Calendar {...props} locale="fr-FR" />)
  expect(day(props.value).ariaLabel).toContain('1 mars 2026')
  await userEvent.click(view.container.querySelectorAll('nav button')[1]!)
  await expect.poll(grid).toBe('avril 2026')
  await view.rerender(<Calendar {...props} locale="ja-JP" />)
  expect(grid()).toBe('2026年4月')
  expect(day('2026-04-01').textContent).toBe('1')
  expect(day('2026-04-01').ariaLabel).toContain('2026年4月1日')
})
