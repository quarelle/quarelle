import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Combobox } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const reduce = (
  commands as unknown as { reducedMotion: (value: boolean) => Promise<void> }
).reducedMotion
afterEach(() => reduce(false))
const options = Array.from({ length: 10 }, (_, value) => ({
  value,
  label: 'Warehouse ' + value,
}))
function Demo({ count }: { count: number }) {
  const [values, set] = useState(options.slice(0, count).map(o => o.value))
  return (
    <div style={{ width: 245 }}>
      <Combobox<number>
        multiple
        label="Warehouses"
        options={options}
        value={values}
        onValueChange={set}
      />
      <button>Next</button>
    </div>
  )
}
async function setup(count: number) {
  const view = await render(<Demo count={count} />)
  const input =
    view.container.querySelector<HTMLInputElement>('[role=combobox]')!
  const frame = input.parentElement!
  frame.style.setProperty('--qrl-comp-motion-duration', '2s')
  const resize = () =>
    frame
      .getAnimations()
      .find(a =>
        (a.effect as KeyframeEffect).getKeyframes().some(k => 'height' in k),
      )
  const tags = () =>
    Array.from(frame.querySelectorAll<HTMLElement>('[data-tag]'))
  return { input, frame, resize, tags }
}
const frames = async () => {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
}
test('CBM1: focus and blur resize the frame without animating the entire selection', async () => {
  const { input, frame, resize, tags } = await setup(3)
  const start = frame.offsetHeight
  await userEvent.click(input)
  const grow = resize()!
  grow.pause()
  grow.currentTime = 650
  await frames()
  expect(tags()).toHaveLength(3)
  expect(tags().every(tag => !tag.getAnimations().length)).toBe(true)
  expect(input.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    frame.getBoundingClientRect().bottom,
  )
  const middle = frame.offsetHeight
  expect(middle).toBeGreaterThan(start)
  const gap = () =>
    document.querySelector('[data-popup-surface]')!.getBoundingClientRect()
      .top - frame.getBoundingClientRect().bottom
  await expect.poll(() => Math.abs(gap() - 4)).toBeLessThanOrEqual(1)
  grow.finish()
  await frames()
  expect(frame.offsetHeight).toBeGreaterThan(middle)
  await userEvent.keyboard('{Tab}')
  expect(tags()).toHaveLength(0)
  expect(frame.querySelector('[data-motion-copy]')).toBeNull()
  resize()!.finish()
  expect(frame.offsetHeight).toBe(start)
})

test('CBM2: adding and removing tags interrupts from the displayed height and cleans up copies', async () => {
  const { input, frame, resize, tags } = await setup(1)
  await userEvent.click(input)
  await userEvent.click(
    document.querySelectorAll<HTMLElement>('[role=option]')[1]!,
  )
  const grow = resize()!
  grow.pause()
  grow.currentTime = 700
  await frames()
  expect(tags()[1]!.getAnimations().length).toBeGreaterThan(0)
  const height = frame.offsetHeight
  await userEvent.click(tags()[0]!.querySelector('button')!)
  expect(tags()).toHaveLength(1)
  const copy = frame.querySelector<HTMLElement>('[data-motion-copy=exit]')!
  expect(copy.inert).toBe(true)
  expect(copy.querySelector('button')).toBeNull()
  expect((resize()!.effect as KeyframeEffect).getKeyframes()[0]!.height).toBe(
    height + 'px',
  )
  await userEvent.keyboard('{Backspace}')
  expect(copy.isConnected).toBe(false)
  expect(tags()).toHaveLength(0)
  expect(document.activeElement).toBe(input)
  frame.getAnimations({ subtree: true }).forEach(a => a.finish())
  await expect.poll(() => frame.querySelector('[data-motion-copy]')).toBeNull()
})

test('CBM3: reduced motion preserves scrolling and keyboard access past three rows', async () => {
  await reduce(true)
  const { input, frame, resize, tags } = await setup(10)
  await userEvent.click(input)
  expect(frame.scrollHeight).toBeGreaterThan(frame.clientHeight)
  expect(frame.scrollTop).toBeGreaterThan(0)
  expect(resize()).toBeUndefined()
  await userEvent.keyboard('{Backspace}{Backspace}')
  expect(tags()).toHaveLength(9)
  expect(frame.querySelector('[data-motion-copy]')).toBeNull()
  expect(tags().every(tag => !tag.getAnimations().length)).toBe(true)
  expect(resize()).toBeUndefined()
})
