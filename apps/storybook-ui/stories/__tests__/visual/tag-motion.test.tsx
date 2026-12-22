import { composeStories } from '@storybook/react-vite'
import { afterEach, expect, test } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TagGroup, type TagItem } from '@quarelle/ui'
import * as stories from '../../Motion.dev.stories'

const { TagGroupComparison } = composeStories(stories)
const reducedMotion = (
  commands as unknown as { reducedMotion: (reduce: boolean) => Promise<void> }
).reducedMotion
afterEach(() => reducedMotion(false))
const stage = () =>
  document.querySelector<HTMLElement>('[data-motion-stage] > [role=group]')!
const buttons = () =>
  Array.from(stage().querySelectorAll<HTMLButtonElement>('[data-tag] button'))
const restore = () =>
  document.querySelector<HTMLButtonElement>(
    'button:not([data-tag] button):not([role=radio])',
  )!
const copies = () =>
  stage().querySelectorAll('[inert][data-motion-copy="exit"]')
const mode = (index: number) =>
  document.querySelectorAll<HTMLElement>('[role=radio]')[index]!
const moving = () =>
  stage()
    .getAnimations({ subtree: true })
    .filter(
      animation =>
        animation instanceof Animation &&
        !(animation instanceof CSSTransition) &&
        !(animation instanceof CSSAnimation),
    )

test('TGM1: the original leaves keyboard navigation immediately and the copy cannot receive focus', async () => {
  await render(<TagGroupComparison />)
  expect(moving()).toHaveLength(0)
  const [first, second] = buttons()
  first!.focus()
  await userEvent.keyboard('{Delete}')
  expect(first!.isConnected).toBe(false)
  expect(document.activeElement).toBe(second)
  expect(copies()).toHaveLength(1)
  expect(copies()[0]?.parentElement?.getAttribute('aria-hidden')).toBe('true')
  const copy = copies()[0]!
  expect(copy.querySelector('button')).toBeNull()
  const exit = copy.getAnimations()[0]!
  const slide = second!.closest('[data-tag]')!.getAnimations()[0]!
  const base = exit.effect!.getComputedTiming().duration as number
  expect(base).toBeGreaterThan(0)
  for (const animation of [exit, slide]) {
    animation.pause()
    animation.currentTime = base / 2
  }
  expect(Number(getComputedStyle(copy).opacity)).toBeCloseTo(0.5, 1)
  expect(copy.getBoundingClientRect().width).toBeLessThan(
    (copy as HTMLElement).offsetWidth,
  )
  const neighbor = second!.closest('[data-tag]')!
  const start = neighbor.getBoundingClientRect().left
  slide.currentTime = base
  const midway = neighbor.getBoundingClientRect().left
  slide.finish()
  expect(midway).toBeLessThan(start)
  expect(midway).toBeGreaterThan(neighbor.getBoundingClientRect().left)
  restore().click()
  await expect.poll(() => buttons().length).toBe(7)
  expect(copies()).toHaveLength(0)
})

test('TGM2: wrapped tags avoid diagonal crossings and the container resizes without stale effects on rapid removal', async () => {
  await render(<TagGroupComparison />)
  const host = stage()
  host.style.setProperty('--qrl-comp-motion-duration', '0.5s')
  const rows = new Set(
    buttons().map(button => button.offsetParent!.getBoundingClientRect().top),
  )
  expect(rows.size).toBeGreaterThan(1)
  const top = buttons()[0]!.getBoundingClientRect().top
  const wrapping = buttons().find(
    button => button.getBoundingClientRect().top > top,
  )!
  const tag = wrapping.closest<HTMLElement>('[data-tag]')!
  const width = tag.getBoundingClientRect().width
  const neighbor = buttons()[1]!.closest<HTMLElement>('[data-tag]')!
  buttons()[0]!.click()
  await expect.poll(() => buttons().length).toBe(6)
  expect(
    neighbor
      .getAnimations()
      .some(animation =>
        (animation.effect as KeyframeEffect)
          .getKeyframes()
          .some(frame => String(frame.transform).includes('translate')),
      ),
  ).toBe(true)
  expect(tag.getBoundingClientRect().width).toBe(width)
  expect(
    tag
      .getAnimations()
      .some(animation =>
        (animation.effect as KeyframeEffect)
          .getKeyframes()
          .some(frame => frame.opacity === '0'),
      ),
  ).toBe(true)
  expect(getComputedStyle(tag).transform).toBe('none')
  wrapping.focus()
  expect(getComputedStyle(tag).opacity).toBe('1')
  let resized = host.getAnimations().length > 0
  while (buttons().length > 1) {
    const size = buttons().length
    buttons()[0]!.click()
    await expect.poll(() => buttons().length).toBe(size - 1)
    resized ||= host.getAnimations().length > 0
    expect(copies().length).toBeLessThanOrEqual(1)
  }
  expect(resized).toBe(true)
  await expect.poll(() => moving().length, { timeout: 2500 }).toBe(0)
  expect(copies()).toHaveLength(0)
})

test('TGM3: removal is immediate and rollback restores just the rejected tag', async () => {
  await render(<TagGroupComparison />)
  await userEvent.click(mode(1))
  const [first, second, third] = buttons()
  await userEvent.click(first!)
  await userEvent.click(second!)
  expect(buttons()).toHaveLength(5)
  await userEvent.click(mode(2))
  const name = third!.getAttribute('aria-label')
  await userEvent.click(third!)
  expect(buttons()).toHaveLength(4)
  await expect
    .poll(() => document.querySelector('[role=status]')?.textContent, {
      timeout: 3000,
    })
    .toBeTruthy()
  expect(buttons()).toHaveLength(5)
  expect(buttons()[0]!.getAttribute('aria-label')).toBe(name)
  await userEvent.click(mode(0))
  await userEvent.click(buttons()[0]!)
  expect(buttons()).toHaveLength(4)
})

test('TGM4: reduced motion applies the final layout without an exit copy', async () => {
  await reducedMotion(true)
  await render(<TagGroupComparison />)
  await userEvent.click(buttons()[0]!)
  expect(buttons()).toHaveLength(6)
  expect(moving()).toHaveLength(0)
  expect(copies()).toHaveLength(0)
})

test('switching to reduced motion finishes delayed moves and removes tag copies without replay', async () => {
  await render(<TagGroupComparison />)
  const [first, second] = buttons()
  first!.focus()
  await userEvent.keyboard('{Delete}')
  const effects = moving()
  expect(copies()).toHaveLength(1)
  expect(effects.length).toBeGreaterThan(1)
  for (const effect of effects) effect.pause()
  await reducedMotion(true)
  await expect.poll(() => moving().length).toBe(0)
  expect(stage().querySelector('[data-motion-copy]')).toBeNull()
  expect(document.activeElement).toBe(second)
  await reducedMotion(false)
  expect(moving()).toHaveLength(0)
  await userEvent.keyboard('{Delete}')
  expect(moving().length).toBeGreaterThan(0)
})

test('TGM5: public TagGroup animates key changes only and keeps copies out of navigation', async () => {
  const values: TagItem<string | number | boolean>[] = [
    { value: 1, label: 'Number' },
    { value: '1', label: 'String' },
    { value: false, label: 'Fixed', removable: false },
    { value: true, label: 'Boolean' },
  ]
  const renderGroup = (items: typeof values) => (
    <div data-motion-stage="">
      <TagGroup items={items} label="Keys" onRemove={() => undefined} />
    </div>
  )
  const view = await render(renderGroup(values))
  const host = stage()
  host.style.setProperty('--qrl-comp-motion-duration', '1s')
  const [first, second, last] = buttons()
  first!.focus()
  await view.rerender(
    renderGroup(values.map(item => ({ ...item, label: item.label + '!' }))),
  )
  expect(copies()).toHaveLength(0)
  expect(host.getAnimations()).toHaveLength(0)
  await view.rerender(renderGroup(values.slice(1)))
  expect(copies()).toHaveLength(1)
  expect(document.activeElement).toBe(second)
  const copy = copies()[0]!
  await view.rerender(renderGroup(values.slice(1).map(item => ({ ...item }))))
  expect(copies()[0]).toBe(copy)
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(second)
  await view.rerender(renderGroup(values))
  expect(copy.isConnected).toBe(false)
  expect(buttons()).toHaveLength(3)
})
