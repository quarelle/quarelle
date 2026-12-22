import { composeStories } from '@storybook/react-vite'
import { render } from 'vitest-browser-react'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import * as stories from '../../standards/iconography.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { OpticalAlignment } = composeStories(stories)

test('Icon guides preserve the original size and position of every sample', async () => {
  const view = await render(<OpticalAlignment />)
  const grid = view.container.querySelector('[data-variant-grid]')!
  await document.fonts.ready
  const boxes = () =>
    Array.from(grid.querySelectorAll('svg'), icon =>
      icon.getBoundingClientRect().toJSON(),
    )
  const before = boxes()
  expect(new Set(before.map(box => box.width))).toEqual(new Set([12, 14, 16]))
  const toggle = view.container.querySelector(
    '[role=checkbox], input[type=checkbox]',
  )!
  await userEvent.click(toggle)
  expect(boxes()).toEqual(before)
  const guides = grid.querySelectorAll('svg + span')
  expect(guides).toHaveLength(before.length)
  guides.forEach((guide, index) => {
    expect(guide.getBoundingClientRect().toJSON()).toEqual(before[index])
    expect(getComputedStyle(guide).backgroundImage).toContain('linear-gradient')
  })
  await userEvent.click(toggle)
  expect(grid.querySelector('svg + span')).toBeNull()
  expect(boxes()).toEqual(before)
})
