import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../standards/illustrations.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { VisualWeight } = composeStories(stories)

test('Both illustrations keep their actual sizes or give all space back to the titles', async () => {
  const view = await render(<VisualWeight />)
  await document.fonts.ready
  const panels = Array.from(view.container.querySelectorAll('[data-stub]'))
  const pictures = panels.map(panel => panel.querySelector('svg')!)
  const sizes = () =>
    pictures.map(svg => {
      const { width, height } = svg.getBoundingClientRect()
      return [width, height]
    })
  const expected = [
    [160, 160],
    [160, 160],
    [80, 80],
    [80, 80],
  ]
  expect(sizes()).toEqual(expected)
  for (const picture of pictures)
    expect(picture.getAttribute('aria-hidden')).toBe('true')
  const toggle = view.container.querySelector(
    '[role=checkbox],input[type=checkbox]',
  )!
  await userEvent.click(toggle)
  await expect.poll(sizes).toEqual(expected.map(() => [0, 0]))
  for (const panel of panels) {
    const title = panel.querySelector('[data-stub-title]')!
    expect(title.getBoundingClientRect().height).toBeGreaterThan(0)
    expect(panel.scrollHeight).toBeLessThanOrEqual(panel.clientHeight)
    expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth)
  }
  await userEvent.click(toggle)
  await expect.poll(sizes).toEqual(expected)
})
