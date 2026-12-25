import { Toolbar } from '@base-ui/react/toolbar'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import type { CSSProperties, ReactNode } from 'react'

import '../../../../../libs/ui/theme/src/theme.css'
import { Button } from '../../../../../libs/ui/button/src'
import { IconButton } from '../../../../../libs/ui/icon-button/src'
import { ToolbarButton } from '../../../../../libs/grid/rendering/src/controls/ToolbarButton'
import { SvgIcon } from '../../../../../libs/grid/rendering/src/icons'
import { SelectTrigger } from '../../../../../libs/ui/select-trigger/src/SelectTrigger'
import { pendingIndicatorOf } from '../helpers'
const reducedMotion = (
  commands as unknown as { reducedMotion: (reduce: boolean) => Promise<void> }
).reducedMotion

afterEach(() => reducedMotion(false))

const icon = <SvgIcon width={20} height={20} />

const Theme = ({
  children,
  style,
}: {
  children: ReactNode
  style?: CSSProperties
}) => (
  <div
    className="data-grid-theme"
    style={{ display: 'flex', gap: 24, padding: 24, ...style }}
  >
    {children}
  </div>
)

const byLabel = (label: string) =>
  document.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"], button[data-label="${label}"]`,
  )!
const frame = () => new Promise(resolve => requestAnimationFrame(resolve))

/** Значение токена темы, разрешённое в контексте элемента. */
const token = (el: Element, name: string, prop = 'color') => {
  const probe = document.createElement('span')
  probe.style.setProperty(prop, `var(${name})`)
  el.parentElement!.appendChild(probe)
  const value = getComputedStyle(probe).getPropertyValue(prop)
  probe.remove()
  return value
}

describe('Button spinners', () => {
  test.each([false, true])(
    'Content and spinner crossfade together, reduced motion %s',
    async reduce => {
      await reducedMotion(reduce)
      await render(
        <Theme
          style={
            {
              '--qrl-comp-reveal-transition': 'opacity 10s linear',
            } as CSSProperties
          }
        >
          <Button data-label="Save" start={icon} end={0} aria-busy>
            Save
          </Button>
          <IconButton aria-label="Export" aria-busy>
            {icon}
          </IconButton>
          <IconButton aria-label="Add" aria-busy>
            +
          </IconButton>
          <SelectTrigger data-label="Size" aria-busy>
            25
          </SelectTrigger>
        </Theme>,
      )
      for (const label of ['Save', 'Export', 'Add', 'Size']) {
        const button = byLabel(label)
        const spinner = pendingIndicatorOf(button)!
        const parts = Array.from(button.children).filter(el => el !== spinner)
        const value = label === 'Size' ? parts.shift() : undefined
        const width = button.offsetWidth
        const sample = (progress: number) => {
          for (const node of [spinner, ...parts]) {
            const fade = node
              .getAnimations()
              .find(
                a =>
                  a instanceof CSSTransition &&
                  a.transitionProperty === 'opacity',
              )
            if (reduce) expect(fade).toBeUndefined()
            else {
              expect(fade).toBeDefined()
              fade!.pause()
              fade!.currentTime = progress * 10000
            }
          }
          const opacity = Number(getComputedStyle(spinner).opacity)
          for (const part of parts)
            expect(
              Number(getComputedStyle(part).opacity) + opacity,
            ).toBeCloseTo(1)
          if (value) expect(getComputedStyle(value).opacity).toBe('1')
          expect(button.offsetWidth).toBe(width)
          return opacity
        }
        await userEvent.hover(button)
        expect(sample(0.25)).toBeCloseTo(reduce ? 0 : 0.75)
        if (!reduce) expect(sample(0.75)).toBeCloseTo(0.25)
        await userEvent.unhover(button)
        for (const node of [spinner, ...parts])
          for (const animation of node.getAnimations())
            if (animation instanceof CSSTransition) animation.finish()
        await expect.poll(() => getComputedStyle(spinner).opacity).toBe('1')
      }
    },
  )
  test('IR1: background work shows a spinner and reveals the action on hover', async () => {
    await render(
      <Theme>
        <Button data-label="Save" aria-busy>
          Save
        </Button>
        <IconButton aria-label="Export" aria-busy>
          {icon}
        </IconButton>
        <SelectTrigger data-label="Size" aria-busy>
          25
        </SelectTrigger>
      </Theme>,
    )
    for (const label of ['Save', 'Export', 'Size']) {
      const button = byLabel(label)
      const spinner = pendingIndicatorOf(button)!
      const part =
        label === 'Size'
          ? button.querySelector('span:has(svg)')!
          : button.firstElementChild!
      const opacity = () => [
        getComputedStyle(part).opacity,
        getComputedStyle(spinner).opacity,
      ]
      await userEvent.unhover(button)
      await expect.poll(opacity).toEqual(['0', '1'])
      await userEvent.hover(button)
      await expect.poll(opacity).toEqual(['1', '0'])
      await userEvent.unhover(button)
      await expect.poll(opacity).toEqual(['0', '1'])
    }
  })
  test('IR2: blocking pending wins over hover and keyboard focus', async () => {
    await render(
      <Theme>
        <Button pending aria-busy data-label="Load">
          Load
        </Button>
      </Theme>,
    )
    const button = byLabel('Load')
    await userEvent.tab()
    await userEvent.hover(button)
    await expect
      .poll(() => getComputedStyle(pendingIndicatorOf(button)!).opacity)
      .toBe('1')
    expect(getComputedStyle(button.firstElementChild!).opacity).toBe('0')
  })
  test('IR3: background work preserves border, shadow and dimensions', async () => {
    const view = (busy: boolean) => (
      <Theme>
        <Button aria-busy={busy} data-label="Load">
          Load
        </Button>
        <IconButton variant="overlay" aria-label="Export" aria-busy={busy}>
          {icon}
        </IconButton>
      </Theme>
    )
    const screen = await render(view(false))
    const look = () =>
      ['Load', 'Export'].map(label => {
        const el = byLabel(label)
        const css = getComputedStyle(el)
        return [el.offsetWidth, el.offsetHeight, css.borderColor, css.boxShadow]
      })
    const rest = look()
    await screen.rerender(view(true))
    expect(look()).toEqual(rest)
  })
  test('IR4: a pending ToolbarButton and Button are aria-busy and ignore click and Enter', async () => {
    const onClick = vi.fn()
    await render(
      <Theme>
        <Toolbar.Root>
          <ToolbarButton label="Export" icon={icon} pending onClick={onClick} />
        </Toolbar.Root>
        <Button data-label="Retry" pending onClick={onClick}>
          Retry
        </Button>
      </Theme>,
    )
    for (const label of ['Export', 'Retry']) {
      const el = byLabel(label)
      expect(el.getAttribute('aria-busy'), label).toBe('true')
      expect(el.getAttribute('aria-disabled'), label).toBe('true')
      await userEvent.click(el, { force: true })
      el.focus()
      await userEvent.keyboard('{Enter}')
    }
    expect(onClick).not.toHaveBeenCalled()
  })

  test('IR5: a pending button shows no hover — no background, no tooltip, the default cursor', async () => {
    const openTooltip = () => document.querySelector('[data-side]')
    const view = (pending: boolean) => (
      <Theme>
        <IconButton label="Load data" pending={pending}>
          {icon}
        </IconButton>
        <IconButton label="Pin" variant="overlay" pending={pending}>
          {icon}
        </IconButton>
        <Button data-label="Retry" tooltip="Retry loading" pending={pending}>
          Retry
        </Button>
      </Theme>
    )
    // В покое наведение заметно — проверка видит разницу.
    const screen = await render(view(false))
    await userEvent.hover(byLabel('Load data'))
    await expect
      .poll(() => getComputedStyle(byLabel('Load data')).backgroundColor)
      .not.toBe('rgba(0, 0, 0, 0)')
    await expect.poll(() => openTooltip(), { timeout: 3000 }).not.toBeNull()
    await userEvent.unhover(byLabel('Load data'))
    await expect.poll(() => openTooltip()).toBeNull()

    await screen.rerender(view(true))
    for (const label of ['Load data', 'Pin', 'Retry']) {
      const el = byLabel(label)
      await userEvent.hover(el)
      await new Promise(resolve => setTimeout(resolve, 400))
      expect(openTooltip(), label).toBeNull()
      expect(getComputedStyle(el).cursor, label).toBe('default')
      if (label === 'Pin') {
        expect(getComputedStyle(el, '::before').opacity).toBe('0')
      } else {
        expect(getComputedStyle(el).backgroundColor, label).toBe(
          'rgba(0, 0, 0, 0)',
        )
      }
      await userEvent.unhover(el)
    }
  })

  test('IR6: keyboard focus reveals the action and preserves its regular focus ring', async () => {
    await render(
      <Theme>
        <Button data-label="Idle">Idle</Button>
        <Button aria-busy data-label="Load">
          Load
        </Button>
        <button>Next</button>
      </Theme>,
    )
    const button = byLabel('Load')
    const spinner = () => pendingIndicatorOf(button)!
    const content = () =>
      Array.from(button.children).filter(el => el !== spinner())
    const opacityOf = (el: Element) => Number(getComputedStyle(el).opacity)
    const expectShown = async (shown: 'content' | 'spinner') => {
      const visible = Number(shown === 'content')
      await expect
        .poll(() => content().map(opacityOf))
        .toEqual(content().map(() => visible))
      await expect.poll(() => opacityOf(spinner())).toBe(1 - visible)
    }
    expect(content().length).toBeGreaterThan(0)
    await expectShown('spinner')
    expect(getComputedStyle(button).boxShadow).toBe('none')

    // Кольцо обычной кнопки в фокусе — образец для ожидающей.
    await userEvent.tab()
    expect(document.activeElement).toBe(byLabel('Idle'))
    const ring = getComputedStyle(byLabel('Idle')).boxShadow
    expect(ring).toContain(token(button, '--qrl-comp-focus-ring'))

    await userEvent.tab()
    expect(document.activeElement).toBe(button)
    await expect.poll(() => getComputedStyle(button).boxShadow).toBe(ring)
    await expectShown('content')

    await userEvent.tab()
    await expectShown('spinner')
    expect(getComputedStyle(button).boxShadow).toBe('none')
  })
})
const Shapes = ({
  pending,
  style,
}: {
  pending: boolean
  style?: CSSProperties
}) => (
  <Theme style={style}>
    <IconButton aria-label="Circle" pending={pending}>
      {icon}
    </IconButton>
    <span style={{ '--qrl-comp-button-radius-circle': '6px' } as CSSProperties}>
      <IconButton aria-label="Rounded" pending={pending}>
        {icon}
      </IconButton>
    </span>
    <IconButton aria-label="Square" shape="square" pending={pending}>
      {icon}
    </IconButton>
    <Toolbar.Root>
      <ToolbarButton label="Toolbar" icon={icon} pending={pending} />
    </Toolbar.Root>
    <Button data-label="Text" pending={pending}>
      Retry
    </Button>
  </Theme>
)

const SHAPES = ['Circle', 'Rounded', 'Square', 'Toolbar', 'Text']

test('IR31: blocking buttons hide the content but retain their dimensions and name', async () => {
  const screen = await render(<Shapes pending={false} />)
  const widths = SHAPES.map(
    label => byLabel(label).getBoundingClientRect().width,
  )
  await screen.rerender(<Shapes pending />)
  for (const [i, label] of SHAPES.entries()) {
    const el = byLabel(label)
    expect(el.getBoundingClientRect().width).toBe(widths[i])
    expect(el.querySelector('[data-pending-spinner]')).not.toBeNull()
    expect(getComputedStyle(el.firstElementChild!).opacity).toBe('0')
  }
})

test('UPB3: only blocking states suppress activation, pointer and hover during background work', async () => {
  const click = vi.fn()
  const view = (mode: 'rest' | 'busy' | 'pending' | 'disabled') => {
    const props = {
      'aria-busy': mode !== 'rest',
      pending: mode === 'pending',
      disabled: mode === 'disabled',
      onClick: click,
    }
    return (
      <Theme
        style={
          { '--qrl-comp-action-button-transition': 'none' } as CSSProperties
        }
      >
        <Button data-label="Save" {...props}>
          Save
        </Button>
        <IconButton aria-label="Export" {...props}>
          {icon}
        </IconButton>
        <SelectTrigger data-label="Size" {...props}>
          25
        </SelectTrigger>
      </Theme>
    )
  }
  const screen = await render(view('rest'))
  const labels = ['Save', 'Export', 'Size']
  const rest = labels.map(label => getComputedStyle(byLabel(label)).color)
  for (const mode of ['busy', 'pending', 'disabled'] as const) {
    await screen.rerender(view(mode))
    for (const [index, label] of labels.entries()) {
      const button = byLabel(label)
      const enabled = mode === 'busy'
      expect(pendingIndicatorOf(button)?.dataset.phase, label).toBe('pending')
      expect(getComputedStyle(button).cursor, label).toBe(
        enabled ? 'pointer' : 'default',
      )
      await expect
        .poll(() => getComputedStyle(button).color)
        .toBe(
          enabled || (mode === 'pending' && label === 'Size')
            ? rest[index]
            : token(button, '--qrl-comp-control-disabled-color'),
        )
      await userEvent.hover(button)
      await expect
        .poll(() => getComputedStyle(button).backgroundColor)
        .toBe(
          enabled
            ? token(button, '--qrl-comp-control-hover-bg', 'background-color')
            : 'rgba(0, 0, 0, 0)',
        )
      click.mockClear()
      button.click()
      expect(click).toHaveBeenCalledTimes(enabled ? 1 : 0)
      await userEvent.unhover(button)
    }
  }
})

describe('Spinner completion', () => {
  test('UPB1: external busy fades in motion and a new wait interrupts the fade on all three controls', async () => {
    const marker = <span data-error-indicator="" data-shown="true" />
    const view = (busy: boolean) => (
      <Theme>
        <Button data-label="Text" aria-busy={busy}>
          {marker}Save
        </Button>
        <IconButton aria-label="Icon" aria-busy={busy}>
          {icon}
        </IconButton>
        <SelectTrigger data-label="Size" aria-busy={busy}>
          25
        </SelectTrigger>
      </Theme>
    )
    const labels = ['Text', 'Icon', 'Size']
    const screen = await render(view(true))
    await screen.rerender(view(false))
    for (const label of labels) {
      const spinner = pendingIndicatorOf(byLabel(label))!
      expect(spinner.dataset.phase, label).toBe('leaving')
      expect(getComputedStyle(spinner).animationPlayState, label).not.toContain(
        'paused',
      )
    }
    await screen.rerender(view(true))
    for (const label of labels) {
      expect(pendingIndicatorOf(byLabel(label))?.dataset.phase, label).toBe(
        'pending',
      )
    }
    await screen.rerender(view(false))
    await expect
      .poll(() => labels.map(label => pendingIndicatorOf(byLabel(label))))
      .toEqual([null, null, null])
  })

  test('FB1: IconButton, ToolbarButton and Button fade the spinner with the shared transition; the contour does not turn red; the button carries no failure mark', async () => {
    const view = (pending: boolean) => (
      <Theme>
        <IconButton aria-label="Icon" pending={pending}>
          {icon}
        </IconButton>
        <Toolbar.Root>
          <ToolbarButton label="Toolbar" icon={icon} pending={pending} />
        </Toolbar.Root>
        <Button data-label="Text" pending={pending}>
          Retry
        </Button>
      </Theme>
    )
    const labels = ['Icon', 'Toolbar', 'Text']
    const screen = await render(view(true))
    for (const label of labels) {
      expect(pendingIndicatorOf(byLabel(label))!.dataset.phase, label).toBe(
        'pending',
      )
    }
    await screen.rerender(view(false))
    for (const label of labels) {
      const el = byLabel(label)
      const spinner = pendingIndicatorOf(el)!
      // Кадр конца ожидания: дуга гаснет в движении, отметки отказа на кнопке нет.
      expect(spinner.dataset.phase, label).toBe('leaving')
      expect(el.querySelector('[data-failure-indicator]'), label).toBeNull()
      expect(
        spinner
          .getAnimations()
          .filter(a => a instanceof CSSAnimation)
          .every(a => a.playState === 'running'),
        label,
      ).toBe(true)
      const style = getComputedStyle(spinner)
      // Угасание идёт переходом непрозрачности к нулю; WebKit заводит переход кадром позже.
      const fadeOf = () =>
        spinner
          .getAnimations()
          .find(
            a =>
              a instanceof CSSTransition && a.transitionProperty === 'opacity',
          ) as CSSTransition | undefined
      await expect.poll(fadeOf, { message: label }).toBeTruthy()
      const fade = fadeOf()!
      const keyframes = (fade.effect as KeyframeEffect).getKeyframes()
      expect(keyframes.at(-1)!.opacity, label).toBe('0')
      expect(style.transitionDuration, label).toBe(
        token(el, '--qrl-comp-motion-duration', 'transition-duration'),
      )
      expect(style.transitionTimingFunction, label).toBe(
        token(el, '--qrl-comp-motion-easing-out', 'transition-timing-function'),
      )
      expect(getComputedStyle(el).borderColor).not.toBe(
        token(el, '--qrl-comp-error-flash-color'),
      )
    }
    for (const label of labels) {
      await expect
        .poll(() => pendingIndicatorOf(byLabel(label)), { timeout: 2000 })
        .toBeNull()
    }
  })

  test('IR32: Button and SelectTrigger keep their borders while pending', async () => {
    const view = (pending: boolean) => (
      <Theme>
        <Button data-label="Text" pending={pending}>
          Retry
        </Button>
        <SelectTrigger data-label="Size" pending={pending}>
          25
        </SelectTrigger>
      </Theme>
    )
    const labels = ['Text', 'Size']
    const screen = await render(view(false))
    const rest = labels.map(l => getComputedStyle(byLabel(l)).borderTopColor)
    for (const value of rest) expect(value).not.toBe('rgba(0, 0, 0, 0)')
    await screen.rerender(view(true))
    expect(
      labels.map(label => getComputedStyle(byLabel(label)).borderTopColor),
    ).toEqual(rest)
    await screen.rerender(view(false))
    // Фазы — сразу у обеих: пока ждём рамку первой, дуга второй успевает погаснуть.
    expect(
      labels.map(label => pendingIndicatorOf(byLabel(label))?.dataset.phase),
    ).toEqual(labels.map(() => 'leaving'))
    for (const [i, label] of labels.entries()) {
      await expect
        .poll(() => getComputedStyle(byLabel(label)).borderTopColor, {
          timeout: 1000,
        })
        .toBe(rest[i])
    }
  })

  test('IR11: reduced motion stops the spinner and skips fading', async () => {
    await reducedMotion(true)
    const view = (pending: boolean) => (
      <Theme>
        <IconButton aria-label="Load" pending={pending}>
          {icon}
        </IconButton>
      </Theme>
    )
    const screen = await render(view(true))
    const el = byLabel('Load')
    await frame()
    const style = getComputedStyle(pendingIndicatorOf(el)!)
    expect(style.animationName).toBe('none')
    expect(style.transitionDuration).toBe('0s')
    await screen.rerender(view(false))
    await expect.poll(() => pendingIndicatorOf(el)).toBeNull()
  })
})
