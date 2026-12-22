import { composeStories } from '@storybook/react-vite'
import { expect, onTestFinished, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../UI.IconButton.stories'

const { IconButtonLongLabel: LongLabel } = composeStories(stories)

test('IconButton keeps its accessible name and size when long hints wrap near the viewport edge', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(360, 440)
  onTestFinished(() => page.viewport(innerWidth, innerHeight))
  const { container } = await render(<LongLabel />)
  const buttons = container.querySelectorAll('button')
  expect(buttons).toHaveLength(6)
  const hint = () =>
    document.querySelector<HTMLElement>('[data-tooltip-popup][data-open]')
  const longName = buttons[0]!.getAttribute('aria-label')!
  const action = buttons[1]!.getAttribute('aria-label')!
  const file = container.querySelector('span[hidden]')!.textContent!
  expect(longName.length).toBeGreaterThan(action.length)
  expect(file).toMatch(/^\S+\.xlsx$/)
  for (const [i, button] of buttons.entries()) {
    const custom = i % 2 === 1
    const name = custom ? action : longName
    const size = [32, 24, 20][Math.floor(i / 2)]
    expect(button).toHaveAccessibleName(name)
    if (custom) {
      expect(button).toHaveAccessibleDescription(file)
      await userEvent.tab()
      expect(document.activeElement).toBe(button)
    } else {
      await userEvent.hover(button)
    }
    await expect
      .poll(() => hint()?.textContent)
      .toBe(custom ? action + ' — ' + file : longName)
    const popup = hint()!
    await expect
      .poll(() => popup.getBoundingClientRect().width)
      .toBeGreaterThan(0)
    const rect = popup.getBoundingClientRect()
    expect(rect.left).toBeGreaterThanOrEqual(0)
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth)
    expect(popup.scrollWidth).toBe(popup.clientWidth)
    // Measure the text alone, excluding the arrow outside the popup.
    const text = document.createRange()
    text.selectNodeContents(popup.firstChild!)
    expect(text.getClientRects().length).toBeGreaterThan(1)
    expect(text.getBoundingClientRect().top).toBeGreaterThanOrEqual(rect.top)
    expect(text.getBoundingClientRect().bottom).toBeLessThanOrEqual(rect.bottom)
    expect(button.offsetWidth).toBe(size)
    expect(button.offsetHeight).toBe(size)
    expect(button).toHaveAccessibleName(name)
    if (!custom) button.focus()
    await userEvent.keyboard('{Escape}')
    await expect.poll(hint).toBeNull()
    expect(document.activeElement).toBe(button)
  }
  await userEvent.keyboard('{Enter}')
  expect(buttons[5]).toHaveAttribute('aria-pressed', 'true')
  expect(buttons[5]).toHaveAccessibleName(action)
})
