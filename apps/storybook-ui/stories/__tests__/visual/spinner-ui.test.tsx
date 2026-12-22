import { composeStories } from '@storybook/react-vite'
import { render } from 'vitest-browser-react'
import { expect, onTestFinished, test } from 'vitest'
import { page } from 'vitest/browser'
import { Spinner } from '@quarelle/ui'
import * as stories from '../../UI.Spinner.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { SpinnerLongLabel } = composeStories(stories)

test('SPNR1: diameter and shared motion', async () => {
  const view = await render(
    <div className="qrl-theme">
      <Spinner />
      <Spinner size={24} />
    </div>,
  )
  const [first, second] = view.container.querySelectorAll('span')
  expect(first!.offsetWidth).toBe(16)
  expect(second!.offsetHeight).toBe(24)
  expect(getComputedStyle(first!).animationName).toContain('spinnerTurn')
})
test('SPNR2: only a named spinner exposes status', async () => {
  const view = await render(
    <>
      <Spinner />
      <Spinner label="Loading" />
    </>,
  )
  expect(view.container.querySelectorAll('[role=status]')).toHaveLength(1)
  expect(
    view.container.querySelector('[role=status]')?.getAttribute('aria-label'),
  ).toBe('Loading')
  expect(view.container.querySelector('span')?.ariaHidden).toBe('true')
})

test('a long accessible name stays complete without adding visible text or focus stops', async () => {
  const label = 'Preparing OrderSummaryByRegionForJune2026.xlsx'
  const { container } = await render(<Spinner label={label} />)
  const spinner = container.querySelector<HTMLElement>('[role=status]')!
  expect(spinner).toHaveAccessibleName(label)
  expect(spinner.textContent).toBe('')
  expect(spinner.tabIndex).toBe(-1)
  expect(spinner.offsetWidth).toBe(16)
  expect(spinner.offsetHeight).toBe(16)
})

test('a long visible status wraps beside a single decorative spinner at the first line', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(900, 520)
  onTestFinished(() => page.viewport(innerWidth, innerHeight))
  const { container } = await render(<SpinnerLongLabel />)
  await document.fonts.ready
  const rows = [...container.querySelectorAll<HTMLElement>('[role=status]')]
  expect(rows).toHaveLength(2)
  expect(rows.map(row => row.clientWidth)).toEqual([440, 180])
  expect(rows[1]!.textContent).toBe(rows[0]!.textContent)
  expect(rows[1]!.textContent).toMatch(/\S+\.xlsx$/)
  for (const row of rows) {
    const spinner = row.querySelector<HTMLElement>('[data-spinner]')!
    expect(spinner.ariaHidden).toBe('true')
    expect(spinner.offsetWidth).toBe(16)
    expect(spinner.offsetHeight).toBe(16)
    expect(spinner.offsetTop).toBe(
      (row.lastElementChild as HTMLElement).offsetTop,
    )
    expect(row.scrollWidth).toBe(row.clientWidth)
    const text = document.createRange()
    text.selectNodeContents(row.lastElementChild!)
    const lines = text.getClientRects()
    if (row === rows[0]) expect(lines).toHaveLength(1)
    else expect(lines.length).toBeGreaterThan(1)
    expect(text.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      row.getBoundingClientRect().bottom,
    )
  }
})
