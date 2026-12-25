import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TimeField } from '@quarelle/ui'
import { composeStories } from '@storybook/react-vite'
import * as stories from '../../UI.TimeField.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { TimeFieldVariants, TimeFieldOverflow } = composeStories(stories)
function Editor({
  initial = '09:15',
  commit,
  step = 15,
}: {
  initial?: string
  commit: (v: string) => void
  step?: number
}) {
  const [value, setValue] = useState(initial)
  return (
    <div className="qrl-theme" lang="ru">
      <TimeField
        label="Начало"
        value={value}
        onValueChange={setValue}
        onValueCommitted={commit}
        step={step}
        locale="ru-RU"
      />
      <button>Next</button>
      <output>{value}</output>
    </div>
  )
}
test('TMF1: arrows use the picker step, digits allow other minutes', async () => {
  const commit = vi.fn()
  const { container } = await render(<Editor commit={commit} />)
  const minutes = container.querySelector<HTMLElement>('[aria-label="Минуты"]')!
  minutes.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(container.querySelector('output')).toHaveTextContent('09:30')
  await userEvent.keyboard('37')
  expect(container.querySelector('output')).toHaveTextContent('09:37')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{ArrowDown}')
  expect(container.querySelector('output')).toHaveTextContent('09:30')
  await userEvent.keyboard('{Enter}')
  await userEvent.click(container.querySelector('button:not([aria-haspopup])')!)
  expect(commit).toHaveBeenCalledExactlyOnceWith('09:30')
})
test('TMF2: picker and segments share a session, Escape rolls back and leaving commits once', async () => {
  const commit = vi.fn()
  const { container } = await render(<Editor commit={commit} />)
  const hours = container.querySelector<HTMLElement>('[data-segment=hours]')!
  const outside = container.querySelector('button:not([aria-haspopup])')!
  hours.focus()
  await userEvent.keyboard('{ArrowUp}{ArrowRight}{ArrowUp}{Escape}')
  expect(container.querySelector('output')).toHaveTextContent('09:15')
  await userEvent.keyboard('{ArrowUp}')
  await userEvent.click(container.querySelector('[aria-haspopup]')!)
  await expect
    .poll(() => document.querySelector('[role=dialog] [aria-pressed=true]'))
    .not.toBeNull()
  expect(commit).not.toHaveBeenCalled()
  const item = Array.from(
    document.querySelectorAll('[role=dialog] button'),
  ).find(el => el.textContent === '11')!
  await userEvent.click(item)
  expect(commit).not.toHaveBeenCalled()
  const minute = Array.from(
    document.querySelectorAll('[role=dialog] button'),
  ).find(el => el.textContent === '45')!
  await userEvent.click(minute)
  await expect
    .poll(() => document.activeElement?.hasAttribute('aria-haspopup'))
    .toBe(true)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.click(outside)
  await expect.poll(() => commit.mock.calls).toEqual([['11:45']])
})
test('Escape dismisses the clock before rolling back the time', async () => {
  const commit = vi.fn()
  const { container } = await render(<Editor commit={commit} />)
  container.querySelector<HTMLElement>('[data-segment=hours]')!.focus()
  await userEvent.keyboard('{ArrowUp}')
  const trigger = container.querySelector<HTMLElement>('[aria-haspopup]')!
  await userEvent.click(trigger)
  await expect
    .poll(() => document.activeElement?.closest('[data-time-columns]'))
    .not.toBeNull()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger)
  expect(container.querySelector('output')).toHaveTextContent('10:15')
  await userEvent.keyboard('{Escape}')
  expect(container.querySelector('output')).toHaveTextContent('09:15')
  expect(commit).not.toHaveBeenCalled()
})

test('TimeField: incomplete input rolls back, clearing both segments commits an empty value', async () => {
  const commit = vi.fn()
  const { container } = await render(<Editor commit={commit} />)
  const hours = container.querySelector<HTMLElement>('[data-segment=hours]')!
  hours.focus()
  await userEvent.keyboard('{Delete}')
  expect(hours).toHaveAttribute('data-empty')
  expect(container.querySelector('output')).toHaveTextContent('09:15')
  await userEvent.keyboard('{Enter}')
  expect(container.querySelector('output')).toHaveTextContent('09:15')
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Delete}{ArrowRight}{Delete}{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('')
})
test('a missing segment stays local even when the previous time is restored', async () => {
  const change = vi.fn()
  const commit = vi.fn()
  const { container } = await render(
    <TimeField
      label="Start"
      locale="en-GB"
      value="09:00"
      onValueChange={change}
      onValueCommitted={commit}
    />,
  )
  container.querySelector<HTMLElement>('[data-segment=minutes]')!.focus()
  await userEvent.keyboard('{Backspace}{Escape}{Delete}{ArrowUp}{Enter}')
  expect(change).not.toHaveBeenCalled()
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('{Delete}{ArrowLeft}{Delete}')
  expect(change).toHaveBeenCalledExactlyOnceWith('')
})
test('external time clears digits and a repeated value cannot revive an earlier edit', async () => {
  const change = vi.fn()
  const commit = vi.fn()
  function Clock({ source }: { source: string }) {
    const [edit, setEdit] = useState({ source, time: source })
    return (
      <TimeField
        label="Start"
        locale="en-GB"
        value={edit.source === source ? edit.time : source}
        onValueChange={time => {
          change(time)
          setEdit({ source, time })
        }}
        onValueCommitted={commit}
      />
    )
  }
  const view = await render(<Clock source="09:15" />)
  const hours = view.container.querySelector<HTMLElement>(
    '[data-segment=hours]',
  )!
  hours.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(change).toHaveBeenCalledExactlyOnceWith('10:15')
  await view.rerender(<Clock source="17:45" />)
  await view.rerender(<Clock source="10:15" />)
  await userEvent.keyboard('{Escape}{Enter}')
  expect(change).toHaveBeenCalledTimes(1)
  expect(commit).not.toHaveBeenCalled()
  await userEvent.keyboard('1')
  await view.rerender(<Clock source="18:45" />)
  expect(document.activeElement).toBe(hours)
  await userEvent.keyboard('2{Enter}')
  expect(commit).toHaveBeenCalledExactlyOnceWith('02:45')
})
test('TMF3: read-only keeps keyboard focus, disabled skips it, neither changes', async () => {
  const change = vi.fn()
  const props = { value: '10:00', locale: 'en-GB', onValueChange: change }
  const { container } = await render(
    <>
      <TimeField label="A" disabled {...props} />
      <TimeField
        label="B"
        readOnly
        {...props}
        description="Time"
        error="Check"
      />
      <button>Next</button>
    </>,
  )
  const disabled = container.querySelector('[data-segment=hours]')!
  await userEvent.click(disabled, { force: true })
  expect(document.activeElement).not.toBe(disabled)
  await userEvent.tab()
  expect(document.activeElement).toHaveAttribute('aria-readonly', 'true')
  await userEvent.keyboard('12{ArrowUp}{Delete}{Tab}{Tab}')
  expect(document.activeElement).toHaveTextContent('Next')
  expect(change).not.toHaveBeenCalled()
  expect(
    container.querySelector('[role=group][data-readonly]'),
  ).toHaveAttribute('aria-invalid', 'true')
  for (const button of container.querySelectorAll<HTMLButtonElement>(
    '[aria-haspopup]',
  ))
    button.click()
  expect(document.querySelector('[role=dialog]')).toBeNull()
})
test('TMF4: variants compare the same time and narrow fields keep the picker clear', async () => {
  const view = await render(<TimeFieldVariants />)
  expect(view.container.querySelectorAll('[role=spinbutton]')).toHaveLength(15)
  await view.unmount()
  const narrow = await render(<TimeFieldOverflow />)
  const last = narrow.container.querySelectorAll('[data-segment=period]')[1]!
  const button = narrow.container.querySelectorAll('button')[1]!
  expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(
    button.getBoundingClientRect().left,
  )
})
