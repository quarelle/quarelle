import { afterEach, expect, test, vi } from 'vitest'
import { commands } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  TextField,
  NumberField,
  DecimalField,
  Select,
  Combobox,
} from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const reduce = (
  commands as unknown as { reducedMotion: (value: boolean) => Promise<void> }
).reducedMotion
afterEach(() => reduce(false))
const heights = () =>
  document
    .getAnimations()
    .filter(a =>
      (a.effect as KeyframeEffect).getKeyframes().some(k => 'height' in k),
    )
const example = (error?: string, description?: string) => (
  <div style={{ width: 200 }}>
    <TextField
      label="Name"
      error={error}
      description={description}
      defaultValue="Anna"
    />
    <button>Save</button>
  </div>
)
test('FHM1: messages move the next action without delaying accessible feedback', async () => {
  const view = await render(example(undefined, 'Hint'))
  expect(heights()).toHaveLength(0)
  const input = view.container.querySelector('input')!
  input.focus()
  input.setSelectionRange(1, 3)
  const top = () =>
    view.container.querySelector('button')!.getBoundingClientRect().top
  const start = top()
  await view.rerender(example('Invalid', 'Hint'))
  const alert = view.container.querySelector('[role=alert]')!
  expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(alert.id)
  const motion = heights()[0]!
  motion.pause()
  motion.currentTime = 50
  const middle = top()
  expect(middle).toBeGreaterThan(start)
  motion.finish()
  expect(top()).toBeGreaterThan(middle)
  expect(document.activeElement).toBe(input)
  expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3])
  await view.rerender(example(undefined, 'Hint'))
  expect(view.container.querySelector('[role=alert]')).toBeNull()
  expect(input.getAttribute('aria-describedby')).not.toContain(alert.id)
  heights()[0]!.finish()
  expect(top()).toBe(start)
  await view.rerender(example())
  heights()[0]!.finish()
  expect(top()).toBeLessThan(start)
})
test('changing motion preference settles message height without touching application effects', async () => {
  const view = await render(example())
  const input = view.container.querySelector('input')!
  const button = view.container.querySelector('button')!
  input.focus()
  const app = button.animate({ opacity: [0.8, 1] }, 1000)
  app.pause()
  await view.rerender(example('Invalid'))
  const motion = heights()[0]!
  motion.pause()
  motion.currentTime = 20
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const middle = button.offsetTop
  await reduce(true)
  await expect.poll(() => motion.playState).toBe('finished')
  expect(button.offsetTop).toBeGreaterThan(middle)
  expect(document.activeElement).toBe(input)
  expect(app.playState).toBe('paused')
  app.cancel()
  await view.rerender(example())
  expect(heights()).toHaveLength(0)
  await reduce(false)
  // WebKit может применить CSS до обновления MediaQueryList, который читает animateUi.
  await expect.poll(() => preference.matches).toBe(false)
  await view.rerender(example('Invalid'))
  expect(heights()).toHaveLength(1)
})

test('FHM2: numeric and selection fields animate their own validation messages', async () => {
  const options = [
    { label: 'A', value: 'a' },
    { label: 'B', value: 'b' },
  ]
  const fields = (invalid: boolean) => {
    const props = {
      options,
      multiple: true as const,
      value: ['a', 'b'],
      maxSelected: invalid ? 1 : 2,
      onValueChange: vi.fn(),
    }
    return (
      <div>
        <NumberField label="Number" value={3} max={invalid ? 2 : 4} />
        <DecimalField label="Decimal" value="3" max={invalid ? '2' : '4'} />
        <Select label="Select" {...props} />
        <Combobox label="Search" {...props} />
      </div>
    )
  }
  const view = await render(fields(false))
  await view.rerender(fields(true))
  expect(view.container.querySelectorAll('[role=alert]')).toHaveLength(4)
  expect(heights()).toHaveLength(4)
  heights().forEach(a => a.finish())
  await view.rerender(fields(false))
  expect(view.container.querySelectorAll('[role=alert]')).toHaveLength(0)
  expect(heights()).toHaveLength(4)
})
test('FHM3: an interrupted message starts at the displayed height and reduced motion skips it', async () => {
  const view = await render(example())
  await view.rerender(example(undefined, 'Long hint '.repeat(12)))
  const motion = heights()[0]!
  motion.pause()
  motion.currentTime = 55
  const visible = ((motion.effect as KeyframeEffect).target as HTMLElement)
    .offsetHeight
  expect(visible).toBeGreaterThan(0)
  await view.rerender(example(undefined, 'Short'))
  expect(
    (heights()[0]!.effect as KeyframeEffect).getKeyframes()[0]!.height,
  ).toBe(visible + 'px')
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  await reduce(true)
  await expect.poll(() => preference.matches).toBe(true)
  await view.rerender(example('Invalid'))
  expect(heights()).toHaveLength(0)
})
