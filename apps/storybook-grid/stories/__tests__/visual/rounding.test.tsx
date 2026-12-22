import { afterEach, expect, test } from 'vitest'
import { cleanup, render } from 'vitest-browser-react'
import '../../../../../libs/ui/theme/src/theme.css'
import { DATA_GRID_THEME_CLASS } from '../../../../../libs/grid/rendering/src/theme'
import { Field, IconButton, SelectTrigger } from '@quarelle/ui'
import { SearchMatch } from '../../../../../libs/ui/field/src/search/SearchMatch'

afterEach(cleanup)

const radius = (el: Element) => getComputedStyle(el).borderTopLeftRadius

test('RND1: компактный квадрат сохраняет радиус в поле и отдельно', async () => {
  const action = (
    <IconButton shape="square" size="compact" label="Add">
      <svg />
    </IconButton>
  )
  const view = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <Field aria-label="Amount" end={action} />
      {action}
      <IconButton shape="square" label="Save">
        <svg />
      </IconButton>
      <IconButton size="compact" label="Close">
        <svg />
      </IconButton>
    </div>,
  )
  const frame = view.container.querySelector('[data-field-frame]')!
  const buttons = Array.from(view.container.querySelectorAll('button'))
  expect(buttons.map(radius)).toEqual(['4px', '4px', '8px', '50%'])
  expect(radius(frame)).toBe('8px')
  const outer = frame.getBoundingClientRect()
  const inner = buttons[0]!.getBoundingClientRect()
  expect(inner.width).toBe(24)
  expect(outer.right - inner.right).toBe(4)
  expect(inner.top - outer.top).toBe(4)
  frame.parentElement!.style.setProperty('--radius-md', '0px')
  expect(buttons.map(radius)).toEqual(['0px', '0px', '0px', '50%'])
})

test('RND2: рамка значка Ghost равноудалена от краёв', async () => {
  const view = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <SelectTrigger variant="ghost" start={<svg />}>
        Select
      </SelectTrigger>
    </div>,
  )
  const trigger = view.container.querySelector('button')!
  const lead = trigger.querySelector('[data-select-trigger-icon]')!
  expect(radius(lead)).toBe('4px')
  const outer = trigger.getBoundingClientRect()
  const inner = lead.getBoundingClientRect()
  expect(inner.left - outer.left).toBe(4)
  expect(inner.top - outer.top).toBe(4)
})

test('RND4: подсветка ограничена двумя пикселями и поддерживает прямые углы', async () => {
  const view = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <SearchMatch text="June" query="Jun" />
    </div>,
  )
  const match = view.container.querySelector('mark')!
  expect(radius(match)).toBe('2px')
  match.parentElement!.style.setProperty('--radius-sm', '0px')
  expect(radius(match)).toBe('0px')
})
