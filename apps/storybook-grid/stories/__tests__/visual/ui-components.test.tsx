import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import { CellAction } from '@quarelle/core'
import { ActionButton } from '../../../../../libs/grid/rendering/src/header/headerActions/ActionButton'
import { createRef } from 'react'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test, vi } from 'vitest'

import { humanClick } from '../helpers'
import {
  contrast,
  inBothThemes,
  resolveColor,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { Bubble } from '../../../../../libs/ui/bubble/src'
import { IconButton } from '../../../../../libs/ui/icon-button/src'
import { Tooltip } from '../../../../../libs/ui/tooltip/src'
import { TextLink } from '../../../../../libs/ui/text-link/src/TextLink'
import { Switch } from '../../../../../libs/ui/switch/src'
import { Skeleton } from '../../../../../libs/ui/skeleton/src'
import { LinearProgress } from '../../../../../libs/grid/rendering/src/controls/LinearProgress'
import {
  SvgIcon,
  DEFAULT_ICONS,
  IconsProvider,
  useIconElement,
  useIconOverrides,
} from '../../../../../libs/grid/rendering/src/icons'

// Every UI-component requirement is its own named test, prefixed with its spec ID
// (IB/TT/SW/SK/LP/IC/BU<n> from the requirements tables in
// docs/decisions/0017-ui-components.md). So `npm test` reports — and fails —
// each requirement individually, and the test name points straight at the
// requirement it guards (see the naming rule in
// docs/decisions/0009-test-coverage-visual-and-performance.md).
//
// Components are rendered directly (no DataGrid story) and read from the
// DOM/ARIA contract — role, aria-*, form, inline styles, style hooks — never
// from the hashed CSS-module class names, which are an implementation detail.

const computed = (el: Element) => getComputedStyle(el as HTMLElement)

// --- IconButton (IB1–IB4) -----------------------------------------------------

describe('IconButton', () => {
  const icon = <SvgIcon width={24} height={24} />

  test('IB1: renders a non-submit native button', async () => {
    const { container } = await render(<IconButton>{icon}</IconButton>)
    const btn = container.querySelector('button')!
    expect(btn).not.toBeNull()
    expect(btn.tagName).toBe('BUTTON')
    // type='button' so it never submits an enclosing form.
    expect(btn.getAttribute('type')).toBe('button')
  })

  test('IB2: is a round, centered icon button', async () => {
    const { container } = await render(<IconButton>{icon}</IconButton>)
    const btn = container.querySelector('button')!
    const style = computed(btn)
    // Square box + non-zero radius = round; content centered on both axes.
    expect(btn.offsetWidth).toBe(btn.offsetHeight)
    expect(style.borderRadius).not.toBe('0px')
    expect(style.display).toBe('inline-flex')
    expect(style.alignItems).toBe('center')
    expect(style.justifyContent).toBe('center')
  })

  test('IB3: disabled state', async () => {
    const { container } = await render(
      <IconButton disabled disabledClassName="is-off">
        {icon}
      </IconButton>,
    )
    const btn = container.querySelector('button')! as HTMLButtonElement
    expect(btn.disabled).toBe(true)
    expect(btn.classList.contains('is-off')).toBe(true)
    expect(computed(btn).cursor).toBe('default')
  })

  test('IB4: forwards ref, className and props', async () => {
    const ref = { current: null as HTMLButtonElement | null }
    const onClick = vi.fn()
    const { container } = await render(
      <IconButton
        ref={ref}
        onClick={onClick}
        className="extra"
        aria-label="do it"
      >
        {icon}
      </IconButton>,
    )
    const btn = container.querySelector('button')!
    // ref points at the button, arbitrary props pass through.
    expect(ref.current).toBe(btn)
    expect(btn.classList.contains('extra')).toBe(true)
    expect(btn.getAttribute('aria-label')).toBe('do it')
    await userEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

// --- Tooltip (TT1–TT6) --------------------------------------------------------

describe('Кнопки действий', () => {
  test('AB1: у действий строки и ячейки доступное имя кнопки — label', async () => {
    const screen = await render(
      <>
        <ActionButton
          variant="row"
          context={{}}
          action={{
            id: 'options',
            slot: 'actionRowSlot',
            label: () => 'Row options',
            icon: () => <span />,
            onSelect: () => {},
          }}
        />
        <CellAction>
          <IconButton label="Edit cell">
            <span />
          </IconButton>
        </CellAction>
      </>,
    )
    expect(
      [...document.querySelectorAll('button')].map(button =>
        button.getAttribute('aria-label'),
      ),
    ).toEqual(['Row options', 'Edit cell'])
    await screen.unmount()
  })
})

describe('Tooltip', () => {
  /** The open tooltip's positioner carries `data-side`; absent while closed. */
  const openTooltip = () => document.querySelector('[data-side]')

  test('TEX2: a delayed hover cannot replace a newer focus or close a controlled hint', async () => {
    const change = vi.fn()
    const delayed = vi.fn()
    const { container } = await render(
      <>
        <button>Before</button>
        <Tooltip title="Focus" delayDuration={0}>
          <button>First</button>
        </Tooltip>
        <Tooltip title="Hover" delayDuration={400} onOpenChange={delayed}>
          <button>Second</button>
        </Tooltip>
        <Tooltip title="Pinned" open onOpenChange={change}>
          <button>Third</button>
        </Tooltip>
      </>,
    )
    const buttons = container.querySelectorAll('button')
    buttons[0]!.focus()
    await userEvent.hover(buttons[2]!)
    await userEvent.tab()
    await new Promise(resolve => setTimeout(resolve, 450))
    expect(delayed).not.toHaveBeenCalledWith(true)
    expect(change).not.toHaveBeenCalledWith(false)
    await expect
      .poll(() =>
        [...document.querySelectorAll('[data-tooltip-popup][data-open]')]
          .map(node => node.textContent)
          .sort(),
      )
      .toEqual(['Focus', 'Pinned'])
  })

  test('TEX3: returning during pointer exit reverses the same hint, a fresh hover waits', async () => {
    const change = vi.fn()
    const { container } = await render(
      <Tooltip title="Dates" delayDuration={500} onOpenChange={change}>
        <button>Report</button>
      </Tooltip>,
    )
    const trigger = container.querySelector('button')!
    const popup = () =>
      document.querySelector<HTMLElement>('[data-tooltip-popup]')
    await userEvent.hover(trigger)
    await expect.poll(popup).not.toBeNull()
    const hint = popup()!
    await expect.poll(() => getComputedStyle(hint).opacity).toBe('1')
    hint.style.transitionDuration = '5s'
    await userEvent.hover(document.body)
    await expect.poll(() => hint.hasAttribute('data-ending-style')).toBe(true)
    expect(hint.getAnimations().length).toBeGreaterThan(0)
    await userEvent.hover(trigger)
    expect(change.mock.calls).toEqual([[true], [false], [true]])
    expect(popup()).toBe(hint)
    expect(hint.hasAttribute('data-open')).toBe(true)
    hint.style.transitionDuration = '0s'
    await userEvent.hover(document.body)
    await expect.poll(popup).toBeNull()
    change.mockClear()
    await userEvent.hover(trigger)
    expect(change).not.toHaveBeenCalled()
    await expect.poll(popup).not.toBeNull()
  })

  test('controlled visibility only requests changes and takes precedence over shown', async () => {
    const change = vi.fn()
    const { container } = await render(
      <Tooltip
        title="Dates"
        open={false}
        shown
        onOpenChange={change}
        delayDuration={0}
      >
        <button>Report</button>
      </Tooltip>,
    )
    await userEvent.hover(container.querySelector('button')!)
    expect(change).toHaveBeenCalledWith(true)
    expect(openTooltip()).toBeNull()
  })

  test('defaultOpen uses the separate anchor, requested offsets and width until Escape', async () => {
    const anchor = createRef<HTMLSpanElement>()
    await render(
      <>
        <span ref={anchor} style={{ position: 'fixed', left: 155, top: 140 }}>
          CSV
        </span>
        <Tooltip
          title="Orders for June"
          anchor={anchor}
          defaultOpen
          side="bottom"
          align="start"
          sideOffset={14}
          alignOffset={7}
          avoidCollisions={false}
          maxWidth={85}
          arrow={false}
        >
          <button>Report</button>
        </Tooltip>
      </>,
    )
    const popup = () =>
      document.querySelector<HTMLElement>('[data-tooltip-popup]')
    await expect.poll(() => popup()?.dataset.side).toBe('bottom')
    const bounds = anchor.current!.getBoundingClientRect()
    await expect
      .poll(() =>
        Math.abs(popup()!.getBoundingClientRect().top - bounds.bottom - 14),
      )
      .toBeLessThan(2)
    await expect
      .poll(() =>
        Math.abs(popup()!.getBoundingClientRect().left - bounds.left - 7),
      )
      .toBeLessThan(2)
    expect(computed(popup()!).maxWidth).toBe('85px')
    expect(popup()!.querySelector('svg')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await expect.poll(popup).toBeNull()
  })

  test('a long filename wraps without clipping and Escape keeps keyboard focus on the trigger', async () => {
    const name = 'JuneOrdersAcrossAllRegionsAndSalesChannelsGroupedByWeek.csv'
    const { container } = await render(
      <>
        <button>Before</button>
        <Tooltip title={name} overflowOnly maxWidth={180} delayDuration={0}>
          <span
            tabIndex={0}
            style={{
              display: 'block',
              width: 120,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {name}
          </span>
        </Tooltip>
      </>,
    )
    container.querySelector('button')!.focus()
    await userEvent.keyboard('{Tab}')
    const trigger = container.querySelector('[tabindex="0"]')
    const popup = () =>
      document.querySelector<HTMLElement>('[data-tooltip-popup]')
    await expect.poll(() => popup()?.textContent).toBe(name)
    const tip = popup()!
    expect(tip.scrollWidth).toBeLessThanOrEqual(tip.clientWidth)
    expect(tip.clientHeight).toBeGreaterThan(
      parseFloat(computed(tip).lineHeight) * 2,
    )
    await userEvent.keyboard('{Escape}')
    await expect.poll(popup).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  async function checkTooltipWidth(avoidCollisions: boolean) {
    const title = 'OrdersByRegionAndReportingPeriod'.repeat(
      Math.ceil(window.innerWidth / 100),
    )
    await render(
      <Tooltip
        defaultOpen
        title={title}
        side="bottom"
        maxWidth="200vw"
        avoidCollisions={avoidCollisions}
      >
        <button style={{ position: 'fixed', right: 8, top: 40 }}>Report</button>
      </Tooltip>,
    )
    const popup = () =>
      document.querySelector<HTMLElement>('[data-tooltip-popup]')
    await expect.poll(() => popup()?.dataset.side).toBe('bottom')
    const tip = popup()!
    await expect.poll(() => computed(tip).transform).toBe('none')
    const bounds = () => tip.getBoundingClientRect()
    const viewport = document.documentElement.clientWidth
    if (avoidCollisions) {
      await expect.poll(() => bounds().right).toBeLessThan(viewport)
      expect(bounds().left).toBeGreaterThan(0)
      expect(tip.scrollWidth).toBeLessThanOrEqual(tip.clientWidth)
      expect(tip.scrollHeight).toBeLessThanOrEqual(tip.clientHeight)
    } else {
      await expect.poll(() => bounds().right).toBeGreaterThan(viewport)
    }
  }
  test('TTW1: an oversized hint wraps inside the viewport', () =>
    checkTooltipWidth(true))
  test('TTW2: disabling collision correction preserves the requested placement', () =>
    checkTooltipWidth(false))

  test('interactive lets the pointer cross the gap and select text', async () => {
    const { container } = await render(
      <Tooltip title="JUN-128" interactive closeDelay={300} delayDuration={0}>
        <button>Report</button>
      </Tooltip>,
    )
    await userEvent.hover(container.querySelector('button')!)
    const popup = () =>
      document.querySelector<HTMLElement>('[data-tooltip-popup]')
    await expect.poll(popup).not.toBeNull()
    await userEvent.hover(popup()!)
    expect(computed(popup()!).userSelect).toBe('text')
    expect(computed(popup()!).pointerEvents).not.toBe('none')
    await userEvent.hover(document.body)
    expect(popup()).not.toBeNull()
    await expect.poll(popup).toBeNull()
  })

  test('followCursor tracks the pointer, then anchors to the trigger for keyboard focus', async () => {
    const { container } = await render(
      <>
        <button>Before</button>
        <Tooltip
          title="Orders"
          followCursor
          delayDuration={0}
          avoidCollisions={false}
        >
          <button style={{ width: 200, marginTop: 100 }}>Chart</button>
        </Tooltip>
      </>,
    )
    const [before, chart] = container.querySelectorAll('button')
    const center = () => {
      const box = document
        .querySelector('[data-tooltip-popup]')
        ?.getBoundingClientRect()
      return box && Math.round(box.left + box.width / 2)
    }
    const start = chart!.getBoundingClientRect().left
    for (const x of [30, 170]) {
      await userEvent.hover(chart!, { position: { x, y: 8 } })
      await expect
        .poll(() => Math.abs((center() ?? -1000) - start - x))
        .toBeLessThan(3)
    }
    await userEvent.click(before!)
    await userEvent.keyboard('{Tab}')
    await expect
      .poll(() => Math.abs((center() ?? -1000) - start - 100))
      .toBeLessThan(3)
  })

  test('keyboard focus underlines text triggers only and preserves control focus', async () => {
    const { container } = await render(
      <div className="data-grid-theme">
        <button>Before</button>
        <Tooltip title="Details" overflowOnly>
          <span className="file" tabIndex={0}>
            June.csv
          </span>
        </Tooltip>
        <Tooltip title="Details">
          <TextLink href="#report">Report</TextLink>
        </Tooltip>
        <Tooltip title="Details">
          <button>Download</button>
        </Tooltip>
        <Tooltip title="Details">
          <span tabIndex={0} role="img" aria-label="Chart">
            128
          </span>
        </Tooltip>
      </div>,
    )
    const text = container.querySelector<HTMLElement>('.file')!
    await humanClick(container.querySelector('button')!)
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(text)
    expect(computed(text).textDecorationStyle).toBe('dotted')
    expect(computed(text).textDecorationThickness).toBe('2px')
    expect(computed(text).textUnderlineOffset).toBe('3px')
    expect(computed(text).outlineStyle).toBe('none')
    expect(openTooltip()).toBeNull()
    await userEvent.keyboard('{Tab}')
    expect(computed(text).textDecorationLine).toBe('none')
    expect(computed(container.querySelector('a')!).textDecorationStyle).toBe(
      'solid',
    )
    for (const element of [
      container.querySelectorAll('button')[1]!,
      container.querySelector<HTMLElement>('[role="img"]')!,
    ]) {
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(element)
      expect(computed(element).textDecorationLine).toBe('none')
    }
  })

  test('TT1: disabled/empty renders only the trigger', async () => {
    // Disabled → no wrapper, no tooltip in the DOM, just the bare trigger.
    const { container } = await render(
      <Tooltip title="Hint text" disabled>
        <button>trigger</button>
      </Tooltip>,
    )
    expect(container.querySelector('button')!.textContent).toBe('trigger')
    expect(openTooltip()).toBeNull()
    // Empty title behaves the same way.
    const empty = await render(
      <Tooltip title="">
        <button>t2</button>
      </Tooltip>,
    )
    expect(empty.container.querySelector('button')!.textContent).toBe('t2')
    expect(openTooltip()).toBeNull()
  })

  test('TT2: hovering shows the tooltip', async () => {
    const { container } = await render(
      <Tooltip title="Hint text" delayDuration={0}>
        <button>trigger</button>
      </Tooltip>,
    )
    await userEvent.hover(container.querySelector('button')!)
    // The popup appears in a portal and carries the title text.
    await expect
      .poll(() => openTooltip()?.textContent ?? '')
      .toContain('Hint text')
  })

  test('TT8: the tooltip text is 12px with 6×12px padding — kit tokens, as in shadcn', async () => {
    const { container } = await render(
      <div className="data-grid-theme">
        <Tooltip title="Hint text" delayDuration={0}>
          <button>trigger</button>
        </Tooltip>
      </div>,
    )
    await userEvent.hover(container.querySelector('button')!)
    await expect
      .poll(() => openTooltip()?.textContent ?? '')
      .toContain('Hint text')
    // Подложка подсказки — её модульный класс `content`, а не позиционер.
    const popup = document.querySelector('[data-tooltip-popup]')!
    const style = getComputedStyle(popup)
    expect(style.fontSize).toBe('12px')
    expect([style.paddingTop, style.paddingLeft]).toEqual(['6px', '12px'])
  })

  test('TT7: the tooltip uses the theme font, not the page font: its portal lives outside the grid', async () => {
    document.body.style.fontFamily = 'serif'
    try {
      const { container } = await render(
        <Tooltip title="Hint text" delayDuration={0}>
          <button>trigger</button>
        </Tooltip>,
      )
      await userEvent.hover(container.querySelector('button')!)
      await expect
        .poll(() => openTooltip()?.textContent ?? '')
        .toContain('Hint text')
      const probe = document.createElement('span')
      probe.className = 'data-grid-theme'
      probe.style.fontFamily = 'var(--qrl-comp-font-family)'
      document.body.append(probe)
      const themeFont = getComputedStyle(probe).fontFamily
      probe.remove()
      expect(themeFont).not.toBe('serif')
      const popup = [...document.querySelectorAll('[data-side]')].at(-1)!
      expect(getComputedStyle(popup).fontFamily).toBe(themeFont)
    } finally {
      document.body.style.fontFamily = ''
    }
  })

  test('TT3: leaving hides the tooltip', async () => {
    const { container } = await render(
      <Tooltip title="Hint text" delayDuration={0}>
        <button>trigger</button>
      </Tooltip>,
    )
    const trigger = container.querySelector('button')!
    await userEvent.hover(trigger)
    await expect.poll(() => openTooltip()).not.toBeNull()
    // Self-heal: moving the pointer away closes the tooltip again.
    await userEvent.unhover(trigger)
    await expect.poll(() => openTooltip()).toBeNull()
  })

  test('TT4: honors the `side` prop', async () => {
    const { container } = await render(
      <Tooltip title="Hint text" side="bottom" delayDuration={0}>
        <button>trigger</button>
      </Tooltip>,
    )
    await userEvent.hover(container.querySelector('button')!)
    await expect.poll(() => openTooltip()).not.toBeNull()
    expect(openTooltip()!.getAttribute('data-side')).toBe('bottom')
  })

  test('TT5: focus opens the tooltip only after keyboard input', async () => {
    const { container } = await render(
      <div>
        <button>before</button>
        <Tooltip title="Hint text" delayDuration={0}>
          <button>trigger</button>
        </Tooltip>
      </div>,
    )
    const [before, trigger] = [...container.querySelectorAll('button')]
    // После мыши фокус переводит скрипт — как меню возвращает фокус на свою кнопку.
    await humanClick(before!)
    trigger!.focus()
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(document.activeElement).toBe(trigger)
    expect(openTooltip()).toBeNull()

    // С клавиатуры — подсказка открывается.
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(document.activeElement).toBe(before)
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(trigger)
    await expect.poll(() => openTooltip()).not.toBeNull()
  })

  test('TT6: pressing the trigger hides the tooltip; it stays hidden while the pointer is on it', async () => {
    const { container } = await render(
      <Tooltip title="Hint text" delayDuration={0}>
        <button>trigger</button>
      </Tooltip>,
    )
    const trigger = container.querySelector('button')!
    await userEvent.hover(trigger)
    await expect.poll(() => openTooltip()).not.toBeNull()
    await humanClick(trigger)
    await expect.poll(() => openTooltip()).toBeNull()
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(openTooltip()).toBeNull()
  })
})

// --- Switch (SW1–SW4) ---------------------------------------------------------

describe('Switch', () => {
  const roleSwitch = (container: HTMLElement) =>
    container.querySelector('[role="switch"]')! as HTMLElement

  test('SW1: exposes the switch role and state', async () => {
    const on = await render(<Switch defaultChecked />)
    expect(roleSwitch(on.container).getAttribute('aria-checked')).toBe('true')
    const off = await render(<Switch />)
    expect(roleSwitch(off.container).getAttribute('aria-checked')).toBe('false')
  })

  test('SW2: clicking toggles the state', async () => {
    const { container } = await render(<Switch />)
    const sw = roleSwitch(container)
    expect(sw.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(sw)
    expect(sw.getAttribute('aria-checked')).toBe('true')
    // Self-heal: toggle back to the starting state.
    await userEvent.click(sw)
    expect(sw.getAttribute('aria-checked')).toBe('false')
  })

  test('SW3: disabled state', async () => {
    const { container } = await render(<Switch disabled defaultChecked />)
    const sw = roleSwitch(container)
    // Base UI expresses disabled as a style hook / aria; the state stays put.
    expect(
      sw.hasAttribute('data-disabled') ||
        sw.getAttribute('aria-disabled') === 'true' ||
        (sw as HTMLButtonElement).disabled === true,
    ).toBe(true)
    expect(sw.getAttribute('aria-checked')).toBe('true')
  })

  test('SW6: подпись задаёт имя и переключает значение один раз, пробел работает с клавиатуры', async () => {
    const change = vi.fn()
    const screen = await render(
      <Switch onCheckedChange={change}>Show seconds</Switch>,
    )
    const control = screen
      .getByRole('switch', { name: 'Show seconds' })
      .element()
    const text = screen.getByText('Show seconds').element()
    expect(getComputedStyle(text).cursor).toBe('pointer')
    expect(getComputedStyle(text.closest('label')!).userSelect).toBe('none')
    await userEvent.tab()
    expect(document.activeElement).toBe(control)
    await userEvent.keyboard(' ')
    expect(control.getAttribute('aria-checked')).toBe('true')
    await userEvent.click(text)
    expect(control.getAttribute('aria-checked')).toBe('false')
    expect(change).toHaveBeenCalledTimes(2)
    await screen.unmount()
  })

  test('SW7: подпись и дорожка не меняют заблокированный выбор, включая внутреннее состояние', async () => {
    for (const mode of ['disabled', 'readOnly'] as const) {
      for (const props of [{ checked: true }, { defaultChecked: false }]) {
        const change = vi.fn()
        const screen = await render(
          <Switch {...props} {...{ [mode]: true }} onCheckedChange={change}>
            Show seconds
          </Switch>,
        )
        const control = roleSwitch(screen.container)
        const text = screen.getByText('Show seconds').element()
        expect(getComputedStyle(text).cursor).toBe('default')
        const before = control.getAttribute('aria-checked')
        await userEvent.click(text, { force: true })
        expect(control.getAttribute('aria-checked')).toBe(before)
        await userEvent.click(control, { force: true })
        expect(control.getAttribute('aria-checked')).toBe(before)
        expect(change).not.toHaveBeenCalled()
        await screen.unmount()
      }
    }
  })

  test('SW4: fixed-size track', async () => {
    const { container } = await render(<Switch />)
    const style = computed(roleSwitch(container))
    // Fixed 32×18 track that never grows/shrinks with its context.
    expect(style.width).toBe('32px')
    expect(style.height).toBe('18px')
    expect(style.flexGrow).toBe('0')
    expect(style.flexShrink).toBe('0')
  })
})

describe('Switch thumb', () => {
  test('SW5: the thumb is 16px with a 1px gap to the track edge in both positions — kit tokens, as in shadcn', async () => {
    const { container } = await render(
      <div className="data-grid-theme">
        <Switch />
      </div>,
    )
    const track = container.querySelector<HTMLElement>('[role="switch"]')!
    const thumb = track.querySelector<HTMLElement>('[data-switch-thumb]')!
    const gaps = () => {
      const t = track.getBoundingClientRect()
      const b = thumb.getBoundingClientRect()
      return [b.width, b.left - t.left, t.right - b.right, b.top - t.top]
    }
    expect(gaps()).toEqual([16, 1, 15, 1])
    await userEvent.click(track)
    await expect.poll(() => gaps()).toEqual([16, 15, 1, 1])
  })
})

// --- Skeleton (SK1–SK3) -------------------------------------------------------

describe('Skeleton', () => {
  test('SK1: renders a sized span', async () => {
    const { container } = await render(<Skeleton width={120} height={16} />)
    const el = container.querySelector('span')! as HTMLElement
    expect(el.tagName).toBe('SPAN')
    expect(el.style.width).toBe('120px')
    expect(el.style.height).toBe('16px')
  })

  test('SK2: wave vs static animation', async () => {
    // Default 'wave' turns the element into a clipping context for the sheen.
    const wave = await render(<Skeleton width={80} height={12} />)
    const waveStyle = computed(wave.container.querySelector('span')!)
    expect(waveStyle.position).toBe('relative')
    expect(waveStyle.overflow).toBe('hidden')
    // animation={false} is a plain, static placeholder.
    const still = await render(
      <Skeleton width={80} height={12} animation={false} />,
    )
    expect(computed(still.container.querySelector('span')!).position).toBe(
      'static',
    )
  })

  test('SK3: forwards className and style', async () => {
    // Скругление — токен темы `--qrl-comp-skeleton-radius` (ADR 0060, SL20).
    const { container } = await render(
      <div className="data-grid-theme">
        <Skeleton
          width={40}
          height={40}
          className="my-skel"
          style={{ opacity: '0.3' }}
        />
      </div>,
    )
    const el = container.querySelector('span')! as HTMLElement
    expect(el.classList.contains('my-skel')).toBe(true)
    expect(el.style.opacity).toBe('0.3')
    expect(computed(el).borderRadius).toBe('4px')
  })
})

// --- LinearProgress (LP1–LP2) -------------------------------------------------

describe('LinearProgress', () => {
  test('PR1: exposes the progressbar role', async () => {
    const { container } = await render(<LinearProgress label="Loading" />)
    expect(container.querySelector('[role="progressbar"]')).not.toBeNull()
  })

  test('PR2: is an absolutely-positioned overlay', async () => {
    const { container } = await render(<LinearProgress label="Loading" />)
    const root = container.querySelector('[role="progressbar"]')! as HTMLElement
    expect(computed(root).position).toBe('absolute')
    // Contains a single animated bar element.
    expect(root.querySelector('div')).not.toBeNull()
  })
})

// --- Bubble (BU1–BU4) ---------------------------------------------------------

describe('Bubble', () => {
  test('ограничивает только числа выше max и оставляет точное значение для чтения', async () => {
    const { container } = await render(
      <>
        <Bubble>{100}</Bubble>
        <Bubble>{-100}</Bubble>
        <Bubble>{99}</Bubble>
        <Bubble>{-99}</Bubble>
        <Bubble>{0}</Bubble>
        <Bubble max={999}>{1000}</Bubble>
        <Bubble max={999}>{-1000}</Bubble>
        <Bubble max={Infinity}>{-1000}</Bubble>
        <Bubble>1000</Bubble>
        <Bubble>
          <strong>1000</strong>
        </Bubble>
        <Bubble aria-hidden>{100}</Bubble>
      </>,
    )
    const items = [...container.querySelectorAll('[data-qrl-ui]')]
    expect(
      items.map(
        el => el.querySelector('[aria-hidden]')?.textContent ?? el.textContent,
      ),
    ).toEqual([
      '99+',
      '-100',
      '99',
      '-99',
      '0',
      '999+',
      '-1000',
      '-1000',
      '1000',
      '1000',
      '99+',
    ])
    expect(
      items[0]!.querySelector('span:not([aria-hidden])')?.textContent,
    ).toBe('100')
    expect(items[5]!.hasAttribute('max')).toBe(false)
    expect(items[9]!.querySelector('strong')).not.toBeNull()
  })

  test('compact учитывает язык и знак, сохраняет точное число и заменяет max', async () => {
    const { container } = await render(
      <>
        <Bubble compact>{1250}</Bubble>
        <Bubble compact lang="ru">
          {-1250}
        </Bubble>
        <Bubble compact lang="en">
          {2500000}
        </Bubble>
        <Bubble compact max={10}>
          {250}
        </Bubble>
        <Bubble compact>1250</Bubble>
        <Bubble compact size="dot" />
      </>,
    )
    const items = [...container.querySelectorAll('[data-qrl-ui]')]
    expect(
      items.map(el =>
        (
          el.querySelector('[aria-hidden]')?.textContent ?? el.textContent
        )?.replaceAll('\u00a0', ' '),
      ),
    ).toEqual(['1.3K', '-1,3 тыс.', '2.5M', '250', '1250', ''])
    expect(
      items[1]!.querySelector('span:not([aria-hidden])')?.textContent,
    ).toBe('-1250')
  })

  test('BU1: renders its content in a span', async () => {
    const { container } = await render(<Bubble>3</Bubble>)
    const el = container.querySelector('span')!
    expect(el.tagName).toBe('SPAN')
    expect(el.textContent).toBe('3')
  })

  test('BU2: is a non-interactive overlay (never steals clicks from its anchor)', async () => {
    // The whole point of the bubble is to sit ON TOP of an anchor (button, drag
    // overlay) without changing its geometry — so it must not intercept pointer
    // events. Positioning itself is the consumer's job, not the component's.
    const { container } = await render(<Bubble>1</Bubble>)
    expect(computed(container.querySelector('span')!).pointerEvents).toBe(
      'none',
    )
  })

  test('BU3: счётчик одного размера — Bubble без size совпадает с sm номера мультисортировки по высоте и кеглю', async () => {
    const plain = await render(<Bubble>1</Bubble>)
    const sm = await render(<Bubble size="sm">1</Bubble>)
    const box = (container: HTMLElement) => {
      const el = container.querySelector('span')!
      return {
        height: el.getBoundingClientRect().height,
        fontSize: computed(el).fontSize,
      }
    }
    expect(box(plain.container)).toEqual(box(sm.container))
    expect(box(sm.container).height).toBe(15)
  })

  test('BU4: forwards className and arbitrary props', async () => {
    const { container } = await render(
      <Bubble className="extra" data-sort-priority="2" aria-hidden>
        2
      </Bubble>,
    )
    const el = container.querySelector('span')!
    expect(el.classList.contains('extra')).toBe(true)
    expect(el.getAttribute('data-sort-priority')).toBe('2')
    expect(el.getAttribute('aria-hidden')).not.toBeNull()
  })

  test('BU5: тон accent — цифры цвета --qrl-comp-accent-fg, контраст с фоном пузырька не меньше 4,5:1 в светлой и тёмной теме', async () => {
    const { container } = await render(
      <div className="data-grid-theme">
        <Bubble>12</Bubble>
      </div>,
    )
    const el = container.querySelector('span')!
    await inBothThemes(async () => {
      const dark = document.documentElement.classList.contains('dark')
      const style = computed(el)
      expect(style.color, dark ? 'dark' : 'light').toBe(
        resolveColor(el, 'var(--qrl-comp-accent-fg)'),
      )
      if (contrastChecks)
        expect(
          contrast(toRgba(style.color), toRgba(style.backgroundColor)),
          dark ? 'dark' : 'light',
        ).toBeGreaterThanOrEqual(4.5)
    })
  })
})

// --- Icons (IC1–IC3) ----------------------------------------------------------

describe('Icons', () => {
  test('IC1: SvgIcon draws a 24×24 currentColor svg', async () => {
    const { container } = await render(<SvgIcon />)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg.getAttribute('fill')).toBe('currentColor')
    // Decorative: hidden from the accessibility tree.
    expect(svg.getAttribute('aria-hidden')).not.toBeNull()
  })

  test('IC2: core and UI defaults render SVG', async () => {
    expect(Object.keys(DEFAULT_ICONS)).toHaveLength(24)
    expect(DEFAULT_ICONS).not.toHaveProperty('download')
    for (const [key, Icon] of Object.entries(DEFAULT_ICONS)) {
      expect(Icon, `DEFAULT_ICONS.${key} is defined`).toBeDefined()
      // Every default is a renderable component producing an svg.
      const { container } = await render(<Icon />)
      expect(
        container.querySelector('svg'),
        `${key} renders an svg`,
      ).not.toBeNull()
    }
  })

  test('IC3: IconsProvider overrides selectively', async () => {
    const DefaultPin = () => <svg data-default="pin" />
    const Missing = () => null
    const CustomSort = () => <svg data-custom="sort" />
    const Probe = () => {
      const overrides = useIconOverrides()
      const Sort = overrides.sort ?? Missing
      const Pin = overrides.pin ?? DefaultPin
      expect(useIconElement({ key: 'sort', fallback: DefaultPin })?.type).toBe(
        CustomSort,
      )
      expect(useIconElement({ key: 'pin', fallback: DefaultPin })?.type).toBe(
        DefaultPin,
      )
      expect(useIconElement('sort')?.type).toBe(CustomSort)
      expect(useIconElement('pin')).toBeUndefined()
      expect(useIconElement('toString')).toBeUndefined()
      return (
        <div>
          <Sort />
          <Pin />
        </div>
      )
    }
    const { container } = await render(
      <IconsProvider icons={{ sort: CustomSort }}>
        <Probe />
      </IconsProvider>,
    )
    expect(container.querySelector('[data-default="pin"]')).not.toBeNull()
    // The overridden icon is the custom one…
    expect(container.querySelector('[data-custom="sort"]')).not.toBeNull()
    // …while a non-overridden key stays the default (still renders an svg).
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2)
  })
})
