import { afterEach, expect, test, vi } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Combobox, Select } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const reduce = (
  commands as unknown as { reducedMotion: (value: boolean) => Promise<void> }
).reducedMotion
afterEach(() => reduce(false))

const props = {
  label: 'City',
  options: Array.from({ length: 20 }, (_, i) => ({
    value: i,
    label: i ? 'City ' + i : 'Omsk',
  })),
  value: null,
  onValueChange: vi.fn(),
}
const panel = () => document.querySelector<HTMLElement>('[data-popup-surface]')!
const heightMotion = () =>
  panel()
    .getAnimations()
    .find(animation =>
      (animation.effect as KeyframeEffect)
        .getKeyframes()
        .some(frame => 'height' in frame),
    )
const frames = async () => {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
}

async function openField(select: boolean) {
  await render(
    <div style={{ position: 'fixed', bottom: 86, width: 250 }}>
      {select ? <Select {...props} searchable /> : <Combobox {...props} />}
    </div>,
  )
  await userEvent.click(
    document.querySelector<HTMLElement>(select ? 'button' : '[role=combobox]')!,
  )
  await expect.poll(() => panel()?.dataset.side).toBe('top')
  await Promise.allSettled(
    panel()
      .getAnimations()
      .map(a => a.finished),
  )
  const input = document.querySelector<HTMLInputElement>(
    select ? 'input[type=search]' : '[role=combobox]',
  )!
  expect(document.activeElement).toBe(input)
  expect(heightMotion()).toBeUndefined()
  return input
}

test('ASL11: search stays anchored through short and empty results and clearing', async () => {
  const input = await openField(true)
  const height = panel().offsetHeight
  const top = input.getBoundingClientRect().top
  for (const text of ['Omsk', 'unknown', '']) {
    await userEvent.fill(input, text)
    await frames()
    expect(panel().dataset.side).toBe('top')
    expect(panel().offsetHeight).toBe(height)
    expect(input.getBoundingClientRect().top).toBeCloseTo(top, 0)
    expect(document.activeElement).toBe(input)
  }
})

test('Combobox changes height from its visible size, keeping the near edge fixed', async () => {
  const input = await openField(false)
  const popup = panel()
  const bottom = popup.getBoundingClientRect().bottom
  const full = popup.offsetHeight
  popup.style.setProperty('--qrl-comp-motion-duration', '2s')
  await userEvent.fill(input, 'Omsk')
  const shrink = heightMotion()!
  shrink.pause()
  shrink.currentTime = 800
  await frames()
  const halfway = popup.offsetHeight
  expect(halfway).toBeLessThan(full)
  expect(halfway).toBeGreaterThan(50)
  expect(popup.getBoundingClientRect().bottom).toBeCloseTo(bottom, 0)
  await userEvent.fill(input, '')
  const grow = heightMotion()!
  expect((grow.effect as KeyframeEffect).getKeyframes()[0]!.height).toBe(
    halfway + 'px',
  )
  grow.finish()
  await frames()
  expect(popup.offsetHeight).toBe(full)
  expect(document.activeElement).toBe(input)
  expect(popup.dataset.side).toBe('top')
  await userEvent.fill(input, 'Omsk')
  heightMotion()!.finish()
  await frames()
  expect(popup.dataset.side).toBe('top')
  expect(popup.getBoundingClientRect().bottom).toBeCloseTo(bottom, 0)
  expect(popup.offsetHeight).toBeLessThan(halfway)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(props.onValueChange).toHaveBeenCalledWith(0)
})

test('Closing mid-transition preserves the visible height until reopening', async () => {
  const input = await openField(false)
  const popup = panel()
  const full = popup.offsetHeight
  popup.style.transition = 'opacity 1s linear'
  popup.style.setProperty('--qrl-comp-motion-duration', '2s')
  await userEvent.fill(input, 'Omsk')
  const shrink = heightMotion()!
  shrink.pause()
  shrink.currentTime = 800
  await frames()
  const height = popup.offsetHeight
  expect(height).toBeLessThan(full)
  await userEvent.keyboard('{Escape}')
  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(popup.isConnected).toBe(true)
  expect(popup.offsetHeight).toBe(height)
  await userEvent.click(input)
  await expect.poll(() => panel()?.offsetHeight).toBe(full)
})

test('Reduced motion switches results immediately without changing side', async () => {
  await reduce(true)
  const input = await openField(false)
  const full = panel().offsetHeight
  for (const text of ['Omsk', 'unknown', '']) {
    await userEvent.fill(input, text)
    await frames()
    expect(heightMotion()).toBeUndefined()
    expect(panel().dataset.side).toBe('top')
    if (text) expect(panel().offsetHeight).toBeLessThan(full)
    else expect(panel().offsetHeight).toBe(full)
  }
})
