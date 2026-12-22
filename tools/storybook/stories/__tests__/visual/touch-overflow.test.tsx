import { composeStories } from '@storybook/react-vite'
import { describe, expect, test, vi } from 'vitest'
import { commands, server } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Combobox, ListBox, NavigationItem, Tooltip } from '@quarelle/ui'
import * as segmentStories from '../../../../../apps/storybook-ui/stories/UI.Segments.stories'
import * as selectStories from '../../../../../apps/storybook-ui/stories/UI.Select.stories'
import * as triggerStories from '../../../../../apps/storybook-ui/stories/UI.SelectTrigger.stories'
import { settledCenter } from '../../../../../apps/storybook-grid/stories/__tests__/helpers'

const { SegmentsLongLabel } = composeStories(segmentStories)
const { SelectOverflow } = composeStories(selectStories)
const { SelectTriggerNarrow } = composeStories(triggerStories)
type Point = { x: number; y: number }
const touch = commands as unknown as {
  realTouchDown: (points: Point[]) => Promise<void>
  realTouchUp: () => Promise<void>
  realTap: (point: Point) => Promise<void>
  realTouchMove: (from: Point, to: Point, steps: number) => Promise<void>
}
const hint = () =>
  document.querySelector('[data-tooltip-popup][data-open]')?.textContent
const hold = async (
  target: HTMLElement,
  during?: (point: Point) => void | Promise<void>,
) => {
  const point = await settledCenter(() => target)
  await touch.realTouchDown([point])
  try {
    await during?.(point)
    await new Promise(resolve => setTimeout(resolve, 700))
  } finally {
    await touch.realTouchUp()
  }
}
const tap = async (target: HTMLElement) =>
  touch.realTap(await settledCenter(() => target))
describe.runIf(server.browser === 'chromium')('Touch overflow', () => {
  test('CBO3: a hold reveals selected labels outside the current page without starting search', async () => {
    const query = vi.fn()
    const change = vi.fn()
    const items = ['Central', 'North', 'South', 'West', 'East'].map(
      (label, value) => ({ label, value }),
    )
    const view = await render(
      <div style={{ width: 170 }}>
        <Combobox<number>
          multiple
          label="Warehouse"
          value={[3, 0, 4, 1, 2]}
          options={[]}
          selectedOptions={items}
          resultsQuery=""
          onQueryChange={query}
          onValueChange={change}
        />
      </div>,
    )
    const input =
      view.container.querySelector<HTMLInputElement>('[role=combobox]')!
    const more = () => view.container.querySelector<HTMLElement>('[data-more]')
    await expect.poll(more).toBeTruthy()
    await hold(more()!)
    await expect.poll(hint).toBe('West, Central, East, North, South')
    expect(document.activeElement).not.toBe(input)
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(query).not.toHaveBeenCalled()
    expect(change).not.toHaveBeenCalled()
    await tap(input)
    await expect.poll(hint).toBeUndefined()
    expect(document.activeElement).toBe(input)
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(view.container.querySelectorAll('[data-tag]')).toHaveLength(5)
  })

  test('CBO4: single value and active multiple search keep native text gestures', async () => {
    const options = [
      {
        value: 'x',
        label: 'Very long name of the central distribution warehouse',
      },
    ]
    for (const multiple of [false, true]) {
      const view = await render(
        <div style={{ width: 160 }}>
          <Combobox
            label="Warehouse"
            options={options}
            onValueChange={vi.fn()}
            {...(multiple
              ? { multiple: true as const, value: ['x'] }
              : { value: 'x' })}
          />
        </div>,
      )
      const input =
        view.container.querySelector<HTMLInputElement>('[role=combobox]')!
      if (multiple) await tap(input)
      const release = vi.fn((event: Event) => event.defaultPrevented)
      input.addEventListener('touchend', release)
      await hold(input)
      expect(hint()).toBeUndefined()
      expect(release).toHaveReturnedWith(false)
      expect(document.activeElement).toBe(input)
      await view.unmount()
    }
  })

  test('TOV1: only clipped text gets a hold, with explicit opt-out and a second measurement', async () => {
    const click = vi.fn()
    const sample = (longPress?: boolean) => (
      <Tooltip overflowOnly longPress={longPress} title="Quarterly report">
        <button
          style={{ width: 46, overflow: 'hidden', whiteSpace: 'nowrap' }}
          onClick={click}
        >
          Quarterly report
        </button>
      </Tooltip>
    )
    const view = await render(sample(false))
    const button = view.container.querySelector('button')!
    await hold(button)
    expect(hint()).toBeUndefined()
    expect(click).toHaveBeenCalledTimes(1)
    await view.rerender(sample())
    await hold(button, () => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(hint()).toBeUndefined()
    click.mockClear()
    await hold(button, () => {
      button.style.width = '240px'
    })
    expect(hint()).toBeUndefined()
    await hold(button)
    expect(hint()).toBeUndefined()
    expect(click).toHaveBeenCalledTimes(2)
  })

  test('TOV2: movement cancels a hold, preview keeps selection, tap selects', async () => {
    const view = await render(<SegmentsLongLabel />)
    const segment = [
      ...view.container.querySelectorAll<HTMLElement>('[role=radio]'),
    ].find(item => {
      const label = item.firstElementChild!
      return label.scrollWidth > label.clientWidth
    })!
    await hold(segment, point =>
      touch.realTouchMove(point, { ...point, y: point.y + 80 }, 5),
    )
    expect(hint()).toBeUndefined()
    expect(segment.getAttribute('aria-checked')).toBe('false')
    await hold(segment, () => {
      // A layout-only scroll notification must not cancel the hold.
      view.container.dispatchEvent(new Event('scroll'))
    })
    await expect.poll(hint).toBe(segment.textContent)
    expect(segment.getAttribute('aria-checked')).toBe('false')
    await tap(document.querySelector<HTMLElement>('[data-tooltip-popup]')!)
    expect(hint()).toBe(segment.textContent)
    window.dispatchEvent(new Event('scroll'))
    await expect.poll(hint).toBeUndefined()
    await tap(segment)
    await expect.poll(() => segment.getAttribute('aria-checked')).toBe('true')
  })

  test('TOV4: a hold on a list label or navigation value does not activate the row', async () => {
    const action = vi.fn()
    const label = 'North distribution centre and regional warehouse'
    const view = await render(
      <div style={{ width: 220 }}>
        <ListBox
          label="Warehouses"
          value={null}
          options={[{ value: 'n', label }]}
          onValueChange={action}
        />
        <NavigationItem title="Office" value={label} onAction={action} />
      </div>,
    )
    for (const selector of ['[data-option-label]', '[data-popup-nav-value]']) {
      const target = view.container.querySelector<HTMLElement>(selector)!
      await hold(target)
      await expect.poll(hint).toBe(label)
      expect(action).not.toHaveBeenCalled()
      await tap(target)
      expect(action).toHaveBeenCalledTimes(1)
      await expect.poll(hint).toBeUndefined()
      action.mockClear()
    }
  })

  for (const [name, Story] of [
    ['Select', SelectOverflow],
    ['SelectTrigger', SelectTriggerNarrow],
  ] as const) {
    test(`TOV3: ${name} exposes the full value without opening the list`, async () => {
      const view = await render(<Story />)
      const buttons = view.container.querySelectorAll('button')
      const button = buttons[name === 'SelectTrigger' ? buttons.length - 1 : 0]!
      const full =
        name === 'Select'
          ? 'Moscow, Kazan, Omsk, Samara, Tomsk, Yekaterinburg'
          : button.textContent
      expect(full).toBeTruthy()
      await hold(button.querySelector<HTMLElement>('[data-more]') ?? button)
      await expect.poll(hint).toBe(full)
      expect(button.getAttribute('aria-expanded')).toBe('false')
      await tap(button)
      await expect.poll(() => button.getAttribute('aria-expanded')).toBe('true')
      await expect.poll(hint).toBeUndefined()
    })
  }
})
