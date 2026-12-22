import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'
import { Tooltip } from '../../../../../libs/ui/tooltip/src'
import { Button } from '../../../../../libs/ui/button/src/Button'

const popup = () => document.querySelector('[data-tooltip-popup][data-open]')
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

test('THC1: expose supplemental text before the popup loads and keep existing descriptions', async () => {
  const view = (text: string) => (
    <>
      <button>Start</button>
      <Tooltip title={text}>
        <Button>Report</Button>
      </Tooltip>
      <span id="period">Period</span>
      <Tooltip title={text}>
        <button aria-describedby="period">File</button>
      </Tooltip>
      <Tooltip title="Save">
        <button aria-label="Save" />
      </Tooltip>
      <Tooltip title="Save">
        <button>Save</button>
      </Tooltip>
    </>
  )
  const { container, rerender } = await render(view('June'))
  const [before, report, file, icon, save] =
    container.querySelectorAll('button')
  before!.focus()
  await userEvent.tab()
  expect(report).toHaveFocus()
  expect(report).toHaveAccessibleName('Report')
  expect(report).toHaveAccessibleDescription('June')
  expect(file).toHaveAccessibleDescription('Period')
  expect(icon).toHaveAccessibleDescription('')
  expect(save).toHaveAccessibleDescription('')
  await rerender(view('July'))
  expect(report).toHaveAccessibleDescription('July')
  await expect.poll(() => popup()?.getAttribute('role')).toBe('tooltip')
})

test('THC2: Escape cancels delayed keyboard and pointer openings', async () => {
  const change = vi.fn()
  const { container } = await render(
    <>
      <button>Start</button>
      <Tooltip delayDuration={350} title="Hint" onOpenChange={change}>
        <button>Trigger</button>
      </Tooltip>
    </>,
  )
  const [before, target] = container.querySelectorAll('button')
  before!.focus()
  await userEvent.tab()
  await userEvent.keyboard('{Escape}')
  await wait(400)
  expect(change).not.toHaveBeenCalled()
  before!.focus()
  await userEvent.hover(target!)
  await userEvent.keyboard('{Escape}')
  await wait(400)
  expect(change).not.toHaveBeenCalled()
  before!.focus()
  await userEvent.tab()
  await expect.poll(popup).toBeTruthy()
})

test('THC3: overflow follows the active trigger and respects dismissal', async () => {
  const view = (title: string) => (
    <>
      <button>Start</button>
      <Tooltip title={title} overflowOnly delayDuration={50}>
        <span
          tabIndex={0}
          style={{
            display: 'block',
            width: 320,
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
          }}
        >
          Long report name
        </span>
      </Tooltip>
    </>
  )
  const { container, rerender } = await render(view(''))
  container.querySelector('button')!.focus()
  await userEvent.tab()
  const target = container.querySelector('span')!
  await rerender(view('Long report name'))
  await wait(130)
  expect(popup()).toBeNull()
  target.style.width = '32px'
  await expect.poll(popup).toBeTruthy()
  target.style.width = '320px'
  await expect.poll(popup).toBeNull()
  target.style.width = '32px'
  await expect.poll(popup).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await expect.poll(popup).toBeNull()
  target.style.width = '24px'
  await wait(120)
  expect(popup()).toBeNull()
})

test('THC4: only complete clipping closes a hint without scrolling or moving focus', async () => {
  const change = vi.fn()
  const { container } = await render(
    <>
      <button>Start</button>
      <div tabIndex={-1} style={{ height: 70, overflow: 'auto' }}>
        <Tooltip title="Hint" delayDuration={0} onOpenChange={change}>
          <button style={{ height: 40 }}>Trigger</button>
        </Tooltip>
        <div style={{ height: 400 }} />
      </div>
    </>,
  )
  const [before, target] = container.querySelectorAll('button')
  const area = target!.parentElement!
  before!.focus()
  await userEvent.tab()
  await expect.poll(popup).toBeTruthy()
  area.scrollTop = 15
  await wait(100)
  expect(popup()).toBeTruthy()
  area.scrollTop = 150
  await expect.poll(popup).toBeNull()
  expect(change.mock.calls).toEqual([[true], [false]])
  expect(target).toHaveFocus()
  expect(area.scrollTop).toBe(150)
})

test('THC5: numeric zero is a meaningful title', async () => {
  const { container } = await render(
    <Tooltip title={0} delayDuration={0}>
      <button>Total</button>
    </Tooltip>,
  )
  await userEvent.hover(container.querySelector('button')!)
  await expect.poll(() => popup()?.textContent).toBe('0')
})

test('a controlled hint requests dismissal once per hidden interval', async () => {
  const change = vi.fn()
  const { container } = await render(
    <div style={{ height: 70, overflow: 'auto' }}>
      <Tooltip open title="Details" onOpenChange={change}>
        <button>Report</button>
      </Tooltip>
      <div style={{ height: 400 }} />
    </div>,
  )
  const area = container.querySelector('button')!.parentElement!
  await expect.poll(popup).toBeTruthy()
  area.scrollTop = 150
  await expect.poll(() => change.mock.calls).toEqual([[false]])
  area.scrollTop = 180
  await wait(100)
  expect(change).toHaveBeenCalledTimes(1)
  expect(popup()).toBeTruthy()
  area.scrollTop = 0
  await expect
    .poll(() => popup()?.parentElement?.hasAttribute('data-anchor-hidden'))
    .toBe(false)
  area.scrollTop = 150
  await expect.poll(() => change.mock.calls).toEqual([[false], [false]])
})

test('recheck clipping while waiting and when the focused text changes', async () => {
  const change = vi.fn()
  const view = (name: string) => (
    <>
      <button>Start</button>
      <Tooltip
        overflowOnly
        delayDuration={300}
        title={name}
        onOpenChange={change}
      >
        <span
          tabIndex={0}
          style={{
            display: 'block',
            width: 60,
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
          }}
        >
          {name}
        </span>
      </Tooltip>
    </>
  )
  const { container, rerender } = await render(view('Very long name'))
  container.querySelector('button')!.focus()
  await userEvent.tab()
  await rerender(view('Short'))
  await wait(380)
  expect(change).not.toHaveBeenCalled()
  await rerender(view('Much longer name'))
  await expect.poll(() => popup()?.textContent).toBe('Much longer name')
  await rerender(view('Short'))
  await expect.poll(popup).toBeNull()
})

test('THC6: standalone hints stay readable on hover unless explicitly made transparent to the pointer', async () => {
  const view = (interactive?: boolean) => (
    <Tooltip title="Details" delayDuration={0} interactive={interactive}>
      <button style={{ margin: 80 }}>Report</button>
    </Tooltip>
  )
  const { container, rerender } = await render(view())
  const trigger = container.querySelector('button')!
  await userEvent.hover(trigger)
  await expect.poll(popup).toBeTruthy()
  expect(getComputedStyle(popup()!).pointerEvents).not.toBe('none')
  await userEvent.hover(popup()!)
  await wait(240)
  expect(popup()).toBeTruthy()
  expect(getComputedStyle(popup()!).userSelect).toBe('text')
  await userEvent.keyboard('{Escape}')
  await expect.poll(popup).toBeNull()
  await rerender(view(false))
  await userEvent.hover(trigger)
  await expect.poll(popup).toBeTruthy()
  expect(getComputedStyle(popup()!).pointerEvents).toBe('none')
  await userEvent.hover(document.body)
  await expect.poll(popup).toBeNull()
})
