import { composeStories } from '@storybook/react-vite'
import { createRef } from 'react'
import { expect, onTestFinished, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { SelectTrigger, type SelectTriggerProps } from '@quarelle/ui'
import * as stories from '../../UI.SelectTrigger.stories'

const { SelectTriggerBusy: Busy, SelectTriggerNarrow: Overflow } =
  composeStories(stories)

test('Overflow keeps the selected name available in Outline and Ghost', async () => {
  // Wide buttons must fit in full with any system font.
  const { innerWidth, innerHeight } = window
  await page.viewport(1000, 650)
  onTestFinished(() => page.viewport(innerWidth, innerHeight))
  const view = await render(<Overflow />)
  const buttons = [...view.container.querySelectorAll('button')]
  expect(buttons).toHaveLength(4)
  const name = buttons[0]!.textContent
  const hint = () => document.querySelector('[data-tooltip-popup]')?.textContent
  const clipped = (button: HTMLButtonElement) => {
    const text = button.querySelector('span:not([aria-hidden])')!
    return text.scrollWidth > text.clientWidth
  }
  for (const [i, button] of buttons.entries()) {
    expect(button.textContent).toBe(name)
    expect(button.getAttribute('aria-label')).toContain(name)
    expect(button.offsetHeight).toBe(buttons[0]!.offsetHeight)
    expect(button.scrollWidth).toBe(button.clientWidth)
    expect(clipped(button)).toBe(i >= 2)
    if (i >= 2) expect(button.offsetWidth).toBe(164)
  }
  buttons[1]!.focus()
  for (const button of buttons.slice(2)) {
    await userEvent.tab()
    expect(document.activeElement).toBe(button)
    await expect.poll(hint).toBe(name)
    expect(button.getAttribute('aria-expanded')).toBe('false')
  }
  await userEvent.keyboard('{Enter}')
  await expect
    .poll(() => buttons[3]!.getAttribute('aria-expanded'))
    .toBe('true')
  await expect.poll(hint).toBeUndefined()
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.poll(() => document.activeElement).toBe(buttons[3])
  await expect
    .poll(() =>
      buttons.every(button => button.textContent !== name && !clipped(button)),
    )
    .toBe(true)
  expect(hint()).toBeUndefined()
})

test('TEX1: hover and focus replace each other without restoring dismissed hints', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(1000, 650)
  onTestFinished(() => page.viewport(innerWidth, innerHeight))
  const { container } = await render(<Overflow />)
  const buttons = container.querySelectorAll('button')
  const before = buttons[1]!,
    outline = buttons[2]!,
    ghost = buttons[3]!
  const anchors = () =>
    [...document.querySelectorAll('[data-tooltip-popup][data-open]')].map(
      node => {
        const box = node.getBoundingClientRect()
        return [outline, ghost].find(button => {
          const { top, bottom } = button.getBoundingClientRect()
          return (
            box.y + box.height / 2 >= top && box.y + box.height / 2 <= bottom
          )
        })
      },
    )
  await userEvent.hover(buttons[0]!)
  before.focus()
  await userEvent.tab()
  await expect.poll(anchors).toEqual([outline])
  await userEvent.hover(ghost)
  await expect.poll(anchors).toEqual([ghost])
  expect(document.activeElement).toBe(outline)
  await userEvent.unhover(ghost)
  await expect.poll(anchors).toEqual([])
  before.focus()
  await userEvent.hover(ghost)
  await expect.poll(anchors).toEqual([ghost])
  await userEvent.tab()
  await expect.poll(anchors).toEqual([outline])
  await userEvent.keyboard('{Escape}')
  await expect.poll(anchors).toEqual([])
  expect(document.activeElement).toBe(outline)
})

test('STX1: public trigger forwards its button ref and renders a decorative start in Ghost', async () => {
  const ref = createRef<HTMLButtonElement>()
  const props: SelectTriggerProps = {
    variant: 'ghost',
    start: <svg />,
    'aria-expanded': false,
  }
  await render(
    <SelectTrigger {...props} ref={ref}>
      English
    </SelectTrigger>,
  )
  const button = ref.current!
  expect(button.type).toBe('button')
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(button.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  expect(button.firstElementChild?.querySelector('svg')).toBeTruthy()
  expect(button.textContent).toBe('English')
})

test('STX2: a busy trigger still allows keyboard selection', async () => {
  const view = await render(<Busy />)
  const button = view.container.querySelector('button')!
  const initial = button.textContent
  expect(button.getAttribute('aria-busy')).toBe('true')
  expect(button.getAttribute('aria-disabled')).not.toBe('true')
  button.focus()
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => button.getAttribute('aria-expanded')).toBe('true')
  await expect
    .poll(() => document.querySelectorAll('[role=option]').length)
    .toBe(3)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.poll(() => button.textContent).not.toBe(initial)
  await expect.poll(() => document.activeElement).toBe(button)
})

test('STX3: both variants use field typography even inside a large bold heading', async () => {
  const view = await render(
    <div className="qrl-theme">
      <div style={{ font: 'italic 700 22px/2 serif', letterSpacing: 3 }}>
        <SelectTrigger>Язык</SelectTrigger>
        <SelectTrigger variant="ghost" start={<svg />}>
          Язык
        </SelectTrigger>
      </div>
    </div>,
  )
  const host = view.container.firstElementChild as HTMLElement
  const buttons = host.querySelectorAll('button')
  expect(buttons).toHaveLength(2)
  for (const button of buttons) {
    const style = getComputedStyle(button)
    expect(style.fontSize).toBe('13px')
    expect(style.fontWeight).toBe('400')
    expect(style.fontStyle).toBe('normal')
    expect(style.letterSpacing).toBe('normal')
    expect(style.lineHeight).toBe('19.5px')
  }
  host.style.setProperty('--qrl-comp-font-family', 'monospace')
  host.style.setProperty('--qrl-comp-field-font-size', '15px')
  for (const button of buttons) {
    expect(getComputedStyle(button).fontFamily).toBe('monospace')
    expect(getComputedStyle(button).fontSize).toBe('15px')
  }
})
