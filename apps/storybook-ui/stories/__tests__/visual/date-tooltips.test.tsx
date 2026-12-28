import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Calendar, DateField } from '@quarelle/ui'
import { meetingDates } from '../../__mocks__/meetingDates'
import '../../../../../libs/ui/theme/src/theme.css'

const day = (n: number) =>
  document.querySelector<HTMLButtonElement>(
    '[data-day="2026-03-' + n + '"] button',
  )!
const hint = () =>
  document.querySelector('[data-tooltip-popup][data-open]')?.textContent
const dates = meetingDates(false)

test('DTH1: available, selected and disabled days show independent hints in a range', async () => {
  const change = vi.fn()
  await render(
    <Calendar
      mode="range"
      value={{ from: '2026-03-10', to: '2026-03-12' }}
      onValueChange={change}
      {...dates}
    />,
  )
  await userEvent.hover(day(11))
  await expect.poll(hint).toBe('Available after 2 PM')
  expect(getComputedStyle(day(11)).borderRadius).toBe('0px')
  await userEvent.hover(day(12))
  await expect.poll(hint).toBe('Available all day')
  await userEvent.hover(day(13))
  await expect.poll(hint).toBe('Fully booked')
  expect(day(13).disabled).toBe(true)
  day(13).click()
  expect(change).not.toHaveBeenCalled()
  await userEvent.hover(day(14))
  await expect.poll(hint).toBeUndefined()
  expect(day(14).hasAttribute('aria-description')).toBe(false)
})
test('DTH2: keyboard navigation skips disabled dates, loading removes hints and stops requests', async () => {
  const getDateTooltip = vi.fn(dates.getDateTooltip)
  const props = {
    ...dates,
    getDateTooltip,
    value: '2026-03-12',
    onValueChange: vi.fn(),
  }
  const view = await render(<Calendar mode="single" {...props} />)
  day(12).focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(day(14))
  await userEvent.keyboard('{ArrowLeft}')
  await expect.poll(hint).toBe('Available all day')
  expect(day(12).getAttribute('aria-description')).toBe('Available all day')
  getDateTooltip.mockClear()
  await view.rerender(<Calendar mode="single" {...props} loading />)
  await expect.poll(hint).toBeUndefined()
  expect(day(12).hasAttribute('aria-description')).toBe(false)
  expect(getDateTooltip).not.toHaveBeenCalled()
})
test('DTH3: a date field shows hints without committing or preventing selection', async () => {
  const change = vi.fn(),
    commit = vi.fn()
  await render(
    <DateField
      label="Meeting"
      value="2026-03-12"
      onValueChange={change}
      onValueCommitted={commit}
      {...dates}
    />,
  )
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('[role=group] button')!,
  )
  await expect.poll(() => day(13)).not.toBeNull()
  await userEvent.hover(day(13))
  await expect.poll(hint).toBe('Fully booked')
  expect(change).not.toHaveBeenCalled()
  await userEvent.click(day(11))
  expect(change).toHaveBeenCalledWith('2026-03-11')
  expect(commit).not.toHaveBeenCalled()
  await expect.poll(hint).toBeUndefined()
})
test('picking a day with hints returns focus to the date field', async () => {
  const Meeting = () => {
    const [value, setValue] = useState<string | null>('2026-03-12')
    return (
      <DateField
        label="Meeting"
        value={value}
        onValueChange={setValue}
        {...dates}
      />
    )
  }
  await render(<Meeting />)
  await userEvent.click(
    document.querySelector<HTMLButtonElement>('[role=group] button')!,
  )
  await expect.poll(() => day(11)).not.toBeNull()
  await userEvent.click(day(11))
  await expect.poll(() => document.querySelector('[role=dialog]')).toBeNull()
  expect(
    document.querySelector('[role=group]')!.contains(document.activeElement),
  ).toBe(true)
})
