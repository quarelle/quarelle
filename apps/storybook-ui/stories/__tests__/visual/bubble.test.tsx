import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../UI.Bubble.stories'
import { Bubble } from '@quarelle/ui'

test('UIREV10: a status dot never displays counter content', async () => {
  // @ts-expect-error Dot content is invalid in TS and ignored for JS callers.
  const { container } = await render(<Bubble size="dot">{123}</Bubble>)
  expect(container.textContent).toBe('')
})

const { BubbleOverflow, BubbleLimit, BubbleCompact } = composeStories(stories)
const indicators = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>(
    '[data-variant-grid] span[data-qrl-ui]',
  ),
]
const visible = (el: HTMLElement) =>
  (el.querySelector('[aria-hidden]') ?? el).textContent?.replaceAll(
    '\u00a0',
    ' ',
  )

test('BWI1: a narrow row wraps its label without squeezing the count or dot', async () => {
  const { container } = await render(<BubbleOverflow />)
  await document.fonts.ready
  const items = indicators(container)
  expect(items).toHaveLength(4)
  for (const i of [0, 1]) {
    const wide = items[i]!
    const narrow = items[i + 2]!
    const row = narrow.parentElement!
    expect(row.clientWidth).toBe(144)
    expect(row.scrollWidth).toBe(row.clientWidth)
    expect(narrow.offsetWidth).toBe(wide.offsetWidth)
    expect(narrow.offsetHeight).toBe(wide.offsetHeight)
    expect(
      row.firstElementChild!.getBoundingClientRect().height,
    ).toBeGreaterThan(
      wide.previousElementSibling!.getBoundingClientRect().height,
    )
  }
  const count = items[2]!
  const text = count.querySelector('[aria-hidden]')!
  expect(text.getClientRects()).toHaveLength(1)
  const box = count.getBoundingClientRect()
  expect(text.getBoundingClientRect().left).toBeGreaterThanOrEqual(box.left + 4)
  expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(box.right - 4)
  expect(items[3]!.offsetWidth).toBe(6)
})

test('BWI2: both limits are inclusive and localized compact values retain their exact signed count', async () => {
  const limits = await render(<BubbleLimit />)
  expect(indicators(limits.container).map(visible)).toEqual([
    '99',
    '99',
    '99',
    '99+',
    '100',
    '100',
    '99+',
    '999',
    '999',
    '99+',
    '999+',
    '1000',
  ])
  await userEvent.click(limits.container.querySelector('button')!)
  expect(indicators(limits.container).map(visible)).toEqual(
    [-99, -100, -999, -1000].flatMap(value => Array(3).fill(String(value))),
  )
  await limits.unmount()
  const compact = await render(<BubbleCompact />)
  for (const sign of ['', '-']) {
    if (sign) await userEvent.click(compact.container.querySelector('button')!)
    const items = indicators(compact.container)
    expect(items.map(visible)).toEqual(
      ['1,3 тыс.', '1.3K', '2,5 млн', '2.5M'].map(value => sign + value),
    )
    expect(
      items.map(
        item => item.querySelector('span:not([aria-hidden])')?.textContent,
      ),
    ).toEqual(['1250', '1250', '2500000', '2500000'].map(value => sign + value))
  }
})
