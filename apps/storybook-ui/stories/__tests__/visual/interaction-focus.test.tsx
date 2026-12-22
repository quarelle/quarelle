import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../standards/interaction.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { FocusOrder } = composeStories(stories)
async function openSettings() {
  const { container } = await render(<FocusOrder />)
  const [before, after] = container.querySelectorAll('input')
  const trigger = container.querySelector('button')!
  before!.focus()
  await userEvent.tab()
  expect(document.activeElement).toBe(trigger)
  await userEvent.keyboard('{Enter}')
  await expect
    .poll(() => document.activeElement?.getAttribute('role'))
    .toBe('combobox')
  const input = document.activeElement as HTMLInputElement
  const done = input
    .closest('[role=dialog]')!
    .querySelector('[data-popup-footer] button')!
  expect(input.getAttribute('aria-expanded')).toBe('true')
  return { before: before!, after: after!, trigger, input, done }
}

test('Tab crosses the open list once and leaves the non-modal panel in order', async ({
  onTestFinished,
}) => {
  const loops: string[] = []
  const record = (event: ErrorEvent) => {
    if (event.message.includes('ResizeObserver')) loops.push(event.message)
  }
  window.addEventListener('error', record)
  onTestFinished(() => window.removeEventListener('error', record))
  const { input, done, after, trigger } = await openSettings()
  await userEvent.tab()
  expect(document.activeElement).toBe(done)
  expect(input.getAttribute('aria-expanded')).toBe('false')
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  expect(document.activeElement).toBe(input)
  await userEvent.keyboard('x{Tab}')
  expect(document.activeElement?.closest('[data-tag]')).toBeNull()
  expect(document.activeElement?.tagName).toBe('BUTTON')
  expect(document.activeElement).not.toBe(done)
  await userEvent.tab()
  expect(document.activeElement).toBe(done)
  await userEvent.tab()
  await expect.poll(() => document.activeElement).toBe(after)
  await expect.poll(() => trigger.getAttribute('aria-expanded')).toBe('false')
  expect(loops).toEqual([])
})

test('Arrow navigation preserves input focus and Escape returns one level at a time', async () => {
  const { input, trigger } = await openSettings()
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(input)
  expect(
    document
      .getElementById(input.getAttribute('aria-activedescendant')!)
      ?.getAttribute('role'),
  ).toBe('option')
  await userEvent.keyboard('{Escape}')
  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(input)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(trigger)
  expect(trigger.matches(':focus-visible')).toBe(true)
})

test('Deleting the focused tag moves to its neighbor then back to the search field', async () => {
  const { input } = await openSettings()
  const tags = () =>
    input.closest('[role=dialog]')!.querySelectorAll('[data-tag] button')
  const [first, last] = tags()
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{Backspace}')
  expect(document.activeElement).toBe(input)
  expect(tags()).toHaveLength(0)
})

test('Choosing an option keeps the panel open and outside clicks keep their destination', async () => {
  const { input, trigger, before } = await openSettings()
  await userEvent.click(document.querySelectorAll('[role=option]')[2]!)
  expect(document.activeElement).toBe(input)
  expect(trigger.textContent).toContain('(3)')
  await userEvent.click(before)
  await expect.poll(() => trigger.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(before)
})
