import { expect } from 'vitest'
import { userEvent } from 'vitest/browser'

export function expectOverflowOnBothAxes(scroller: Element) {
  expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
}

export function expectInactiveHeaderAction(wrapper: Element) {
  expect(wrapper.getAttribute('data-button-active')).toBe('false')
  expect(getComputedStyle(wrapper).opacity).toBe('0')
}

export async function revealHeaderAction(cell: HTMLElement, wrapper: Element) {
  await userEvent.hover(cell)
  await expect.poll(() => getComputedStyle(wrapper).opacity).toBe('1')
}
