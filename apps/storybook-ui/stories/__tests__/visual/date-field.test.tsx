import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { DateField, type DateFieldProps } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const start = '2026-03-12'
function Form(props: Partial<DateFieldProps>) {
  const [value, setValue] = useState<string | null>(start)
  const [replacement, setReplacement] = useState(props.value)
  if (replacement !== props.value) {
    setReplacement(props.value)
    if (props.value !== undefined) setValue(props.value)
  }
  return (
    <>
      <DateField
        label="Meeting"
        locale="ru-RU"
        onValueChange={setValue}
        {...props}
        value={value}
      />
      <output>{value}</output>
      <button>After</button>
    </>
  )
}
const part = (key: string) =>
  document.querySelector<HTMLElement>('[data-segment="' + key + '"]')!
const result = () => document.querySelector('output')!.textContent
const trigger = () =>
  document.querySelector<HTMLButtonElement>('[role=group] button')!
const after = () =>
  document.querySelector<HTMLButtonElement>(
    'button:last-child:not([aria-label])',
  )!
test('a replaced date starts a fresh digit sequence in the focused segment', async () => {
  const save = vi.fn()
  const view = await render(<Form onValueCommitted={save} />)
  const day = part('day')
  day.focus()
  await userEvent.keyboard('1')
  await view.rerender(<Form value="2026-03-22" onValueCommitted={save} />)
  expect(document.activeElement).toBe(day)
  expect(save).not.toHaveBeenCalled()
  await userEvent.keyboard('2{Enter}')
  expect(save).toHaveBeenCalledExactlyOnceWith('2026-03-02')
})
test('DTF1: locale changes segment order without changing date', async () => {
  const v = await render(<Form />)
  expect(document.querySelector('[data-segment]')).toBe(part('day'))
  await v.rerender(<Form locale="en-US" />)
  expect(document.querySelector('[data-segment]')).toBe(part('month'))
  expect(result()).toBe(start)
})
test('Escape closes the calendar before restoring the original day', async () => {
  const save = vi.fn()
  await render(<Form onValueCommitted={save} />)
  part('day').focus()
  await userEvent.keyboard('{ArrowUp}')
  await userEvent.click(trigger())
  await expect
    .poll(() => document.activeElement?.closest('[data-day]'))
    .not.toBeNull()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger())
  expect(result()).toBe('2026-03-13')
  await userEvent.keyboard('{Escape}')
  expect(result()).toBe(start)
  expect(save).not.toHaveBeenCalled()
})
test('DTF2: pick returns focus, Escape restores, Enter and blur accept once', async () => {
  const save = vi.fn()
  await render(<Form onValueCommitted={save} />)
  await userEvent.click(trigger())
  const day = () =>
    document.querySelector<HTMLButtonElement>('[data-day="2026-03-18"] button')!
  await expect.poll(day).not.toBeNull()
  await userEvent.click(day())
  await expect.poll(result).toBe('2026-03-18')
  await expect.poll(() => document.querySelector('[role=dialog]')).toBeNull()
  expect(save).not.toHaveBeenCalled()
  expect(
    document.querySelector('[role=group]')!.contains(document.activeElement),
  ).toBe(true)
  await userEvent.keyboard('{Escape}')
  expect(result()).toBe(start)
  part('day').focus()
  await userEvent.keyboard('{ArrowUp}{Enter}')
  expect(save).toHaveBeenCalledWith('2026-03-13')
  await userEvent.click(after())
  expect(save).toHaveBeenCalledTimes(1)
  await userEvent.click(
    document.querySelectorAll<HTMLButtonElement>('[role=group] button')[1]!,
  )
  expect(result()).toBe('')
  await userEvent.click(after())
  expect(save).toHaveBeenLastCalledWith(null)
})
test('DTF3: reject partial, unavailable and impossible dates, accept leap day', async () => {
  const save = vi.fn()
  await render(
    <Form onValueCommitted={save} isDateDisabled={d => d.endsWith('-13')} />,
  )
  part('day').focus()
  await userEvent.keyboard('13{Enter}')
  expect(result()).toBe(start)
  part('day').focus()
  await userEvent.keyboard('{Delete}{Enter}')
  expect(save).not.toHaveBeenCalled()
  part('day').focus()
  await userEvent.keyboard('29022026{Enter}')
  expect(save).not.toHaveBeenCalled()
  part('day').focus()
  await userEvent.keyboard('29022024{Enter}')
  expect(save).toHaveBeenCalledWith('2024-02-29')
})
test('DTF4: recheck the requested month before accepting, ignore canceled edits', async () => {
  const save = vi.fn(),
    request = vi.fn()
  const props = { onValueCommitted: save, onMonthChange: request }
  const v = await render(<Form {...props} month="2026-03" />)
  part('month').focus()
  await userEvent.keyboard('04{Enter}')
  expect(request).toHaveBeenCalledWith('2026-04')
  await v.rerender(<Form {...props} month="2026-04" loading />)
  expect(save).not.toHaveBeenCalled()
  await v.rerender(
    <Form {...props} month="2026-04" isDateDisabled={() => true} />,
  )
  expect(result()).toBe(start)
  expect(save).not.toHaveBeenCalled()
  await v.rerender(<Form {...props} month="2026-04" />)
  part('month').focus()
  await userEvent.keyboard('05{Enter}{Escape}')
  await v.rerender(<Form {...props} month="2026-05" />)
  expect(save).not.toHaveBeenCalled()
  part('month').focus()
  await userEvent.keyboard('06')
  await userEvent.click(after())
  await v.rerender(<Form {...props} month="2026-06" />)
  await expect.poll(() => save.mock.calls).toEqual([['2026-06-12']])
  await v.rerender(<Form {...props} pending />)
  expect(document.querySelector('[aria-busy=true]')).not.toBeNull()
  part('day').focus()
  await userEvent.keyboard('{ArrowUp}{Enter}')
  expect(save).toHaveBeenCalledTimes(1)
})
test('DTF5: readOnly can receive focus, disabled skips the field, narrow segments scroll', async () => {
  const v = await render(<Form readOnly />)
  await userEvent.tab()
  expect(document.activeElement).toBe(part('day'))
  await userEvent.keyboard('{ArrowUp}')
  expect(result()).toBe(start)
  await v.rerender(<Form disabled />)
  expect(part('day').tabIndex).toBe(-1)
  await v.rerender(
    <div style={{ width: 130 }}>
      <Form />
    </div>,
  )
  const segments = part('year').parentElement!
  expect(segments.scrollWidth).toBeGreaterThan(segments.clientWidth)
  part('year').focus()
  expect(segments.scrollLeft).toBeGreaterThan(0)
  expect(part('year').getBoundingClientRect().right).toBeLessThanOrEqual(
    trigger().getBoundingClientRect().left,
  )
})
