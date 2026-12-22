import { composeStories } from '@storybook/react-vite'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { expect, test } from 'vitest'
import { Skeleton } from '@quarelle/ui'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { MaterialSkeleton } from '../../../../../apps/storybook-grid/stories/demos/MaterialInitialSkeleton'
import * as stories from '../../../../../apps/storybook-ui/stories/UI.Skeleton.stories'
import '../../../../../libs/ui/theme/src/theme.css'

const { SkeletonVariants, SkeletonRoles } = composeStories(stories)

test('SKL1: defaults follow the host and text token without an extra focus stop', async () => {
  const view = await render(
    <div className="qrl-theme" style={{ width: 210 }}>
      <Skeleton />
    </div>,
  )
  const el = view.container.querySelector<HTMLElement>('[data-skeleton]')!
  expect(el.offsetWidth).toBe(210)
  expect(el.offsetHeight).toBe(14)
  expect(el.tabIndex).toBe(-1)
  expect(el.getAttribute('aria-hidden')).toBe('true')
  el.parentElement!.style.width = '128px'
  el.parentElement!.style.setProperty('--qrl-comp-skeleton-text-height', '18px')
  expect(el.offsetWidth).toBe(128)
  expect(el.offsetHeight).toBe(18)
})

test('SKL2: three shapes, wave and static, circle diameter, adapter', async () => {
  const view = await render(<SkeletonVariants />)
  const items = [
    ...view.container.querySelectorAll<HTMLElement>('[data-skeleton]'),
  ]
  expect(items).toHaveLength(6)
  for (const [i, item] of items.entries()) {
    expect(getComputedStyle(item).borderTopLeftRadius).toBe(
      ['4px', '0px', '50%'][Math.floor(i / 2)],
    )
    expect(item.hasAttribute('data-qrl-skeleton-wave')).toBe(i % 2 === 0)
    expect(getComputedStyle(item, '::after').animationName === 'none').toBe(
      i % 2 === 1,
    )
  }
  await view.rerender(
    <div style={{ width: 160, display: 'flex', flexDirection: 'column' }}>
      <Skeleton shape="circle" width="25%" height={60} />
      <Skeleton shape="circle" height={28} />
      <Skeleton shape="circle" />
      <Skeleton
        shape="rectangle"
        width={80}
        style={{ width: 90, height: 30, borderRadius: 6 }}
      />
    </div>,
  )
  const sizes = [
    ...view.container.querySelectorAll<HTMLElement>('[data-skeleton]'),
  ]
  expect(sizes.map(el => [el.offsetWidth, el.offsetHeight])).toEqual([
    [40, 40],
    [28, 28],
    [14, 14],
    [90, 30],
  ])
  expect(getComputedStyle(sizes[3]!).borderTopLeftRadius).toBe('6px')
  await view.rerender(
    <UiComponentsProvider components={{ Skeleton: MaterialSkeleton }}>
      <Skeleton shape="circle" height={28} />
    </UiComponentsProvider>,
  )
  const adapted = view.container.querySelector<HTMLElement>(
    '[data-testid="product-skeleton"]',
  )!
  expect([adapted.offsetWidth, adapted.offsetHeight]).toEqual([28, 28])
  expect(getComputedStyle(adapted).borderTopLeftRadius).toBe('50%')
})

test('SKL3: loading preserves the profile and action positions', async () => {
  const view = await render(<SkeletonRoles />)
  const profile = view.container.querySelector<HTMLElement>('[aria-busy]')!
  const button = view.container.querySelector('button')!
  const geometry = () => [
    profile.offsetWidth,
    profile.offsetHeight,
    button.offsetTop,
  ]
  const before = geometry()
  expect(profile.querySelectorAll('[data-skeleton]')).toHaveLength(3)
  await userEvent.click(button)
  expect(profile.getAttribute('aria-busy')).toBe('false')
  expect(profile.querySelector('[data-skeleton]')).toBeNull()
  expect(geometry()).toEqual(before)
  await userEvent.click(button)
  expect(profile.getAttribute('aria-busy')).toBe('true')
  expect(geometry()).toEqual(before)
})
