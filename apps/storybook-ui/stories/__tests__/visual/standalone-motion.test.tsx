import { expect, onTestFinished, test } from 'vitest'
import { commands } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  Button,
  ListItem,
  NavigationItem,
  Skeleton,
  Spinner,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const { reducedMotion } = commands as unknown as {
  reducedMotion: (reduce: boolean) => Promise<void>
}

test('standalone loading indicators remain visible when motion stops', async () => {
  const { container } = await render(
    <>
      <Spinner label="Loading" />
      <Skeleton />
    </>,
  )
  const spinner = container.querySelector('[data-spinner]')!
  const skeleton = container.querySelector('[data-skeleton]')!
  const arc = () => getComputedStyle(spinner, '::after').backgroundImage
  const wave = () => getComputedStyle(skeleton, '::after')
  expect(arc()).not.toBe('none')
  expect(getComputedStyle(spinner).animationName).toContain('spinnerTurn')
  expect(wave().animationIterationCount).toBe('infinite')

  await reducedMotion(true)
  onTestFinished(() => reducedMotion(false))
  await expect
    .poll(() => container.getAnimations({ subtree: true }).length)
    .toBe(0)
  expect(arc()).not.toBe('none')
  expect(getComputedStyle(skeleton).backgroundColor).not.toBe(
    'rgba(0, 0, 0, 0)',
  )
  expect(wave().animationIterationCount).not.toBe('infinite')
})

test('standalone rows retain the geometry and transitions of themed rows', async () => {
  const rows = (
    <>
      <NavigationItem title="Settings" onAction={() => {}} />
      <ListItem title="Report" onAction={() => {}}>
        June
      </ListItem>
    </>
  )
  const { container } = await render(
    <>
      <div>{rows}</div>
      <div className="qrl-theme">{rows}</div>
    </>,
  )
  const [standalone, themed] = container.children
  for (const selector of ['button', '[data-list-item]']) {
    const row = standalone!.querySelector<HTMLElement>(selector)!
    const reference = themed!.querySelector<HTMLElement>(selector)!
    const style = getComputedStyle(row)
    expect(row.offsetHeight).toBe(reference.offsetHeight)
    expect(style.paddingLeft).toBe(getComputedStyle(reference).paddingLeft)
    expect(style.transitionDuration).toBe(
      getComputedStyle(reference).transitionDuration,
    )
    expect(parseFloat(style.transitionDuration)).toBeGreaterThan(0)
  }
})

test('UIKB39: an unrelated scrolling container cannot pause pending buttons', async () => {
  const { container } = await render(
    <div className="data-grid__container" data-scrolling="">
      <Button pending>Save</Button>
    </div>,
  )
  const indicator = container.querySelector('[data-pending-spinner]')!
  expect(getComputedStyle(indicator).animationPlayState).not.toContain('paused')
  await reducedMotion(true)
  onTestFinished(() => reducedMotion(false))
  await expect.poll(() => indicator.getAnimations().length).toBe(0)
})
