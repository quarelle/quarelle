import { renderHeaderButtons } from './header-buttons-helpers'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'
import type { CSSProperties, ReactNode } from 'react'

import '../../../../../libs/ui/theme/src/theme.css'
import { Button } from '../../../../../libs/ui/button/src'
import { IconButton } from '../../../../../libs/ui/icon-button/src'
import { Popover } from '@quarelle/ui'
import {
  inBothThemes,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { parkPointer } from '../../../../../examples/storybook/shared/__tests__/pointer'
import { TextLink } from '../../../../../libs/ui/text-link/src/TextLink'
import { failureShownOn, pendingIndicatorOf } from '../helpers'
import { SvgIcon } from '../../../../../libs/grid/rendering/src/icons'
import { revealCellButtons } from '../helpers'
import { composed } from '../stories'
import { ColumnsPanel, ExportPanel, FilterOptionsPanel } from '../panelFixtures'

/** История или фикстура панели: компонент и `play`, который доводит его до состояния. */
type Fixture = ((props: Record<string, never>) => ReactNode) & {
  play?: (context: never) => unknown
}

// Единая система кнопок (ADR 0098, UB1–UB4, UB7, UB11): общие токены `Button` и
// `IconButton`, формы и состояния баз, тултип в базе, кнопки грида и плагинов в
// историях, кольцо фокуса у всех вариантов. UB5 — в модульном `uiStories`, UB6 — модульный `uiKitButtons`.

const Theme = ({
  children,
  style,
}: {
  children: ReactNode
  style?: CSSProperties
}) => (
  <div
    className="data-grid-theme"
    style={{ display: 'flex', gap: 8, padding: 24, ...style }}
  >
    {children}
  </div>
)

const icon = <SvgIcon width={20} height={20} />

test('Tab и Shift+Tab сразу переносят индикатор фокуса между кнопками и ссылками', async () => {
  const view = await render(
    <Theme>
      <span tabIndex={-1} data-tab-start />
      <Button>Save</Button>
      <IconButton label="Edit">{icon}</IconButton>
      <TextLink href="#terms">Terms</TextLink>
      <TextLink href="#license" variant="muted">
        License
      </TextLink>
    </Theme>,
  )
  const controls = [...view.container.querySelectorAll('button, a')]
  expect(controls).toHaveLength(4)
  // Start inside the test document, even when Firefox left focus on the runner.
  view.container.querySelector<HTMLElement>('[data-tab-start]')!.focus()
  for (const index of [0, 1, 2, 3, 2, 1, 0]) {
    await userEvent.tab({
      shift: document.activeElement === controls[index + 1],
    })
    expect(document.activeElement).toBe(controls[index])
    for (const [i, control] of controls.entries()) {
      const css = getComputedStyle(control)
      const focused = control.matches('a')
        ? css.textDecorationLine === 'underline'
        : css.boxShadow !== 'none'
      expect(focused, control.outerHTML).toBe(i === index)
      for (const animation of control.getAnimations()) {
        if (animation instanceof CSSTransition)
          expect(animation.transitionProperty).not.toMatch(
            /^(box-shadow|outline|text-decoration|text-underline|opacity|transform)/,
          )
      }
    }
  }
})
const style = (el: Element, pseudo?: string) => getComputedStyle(el, pseudo)
const buttons = () => [
  ...document.querySelectorAll<HTMLButtonElement>('button'),
]

/** Значение токена в контексте элемента, разрешённое через свойство `prop`. */
const token = (host: Element, name: string, prop: string) => {
  const probe = document.createElement('span')
  probe.style.position = 'absolute'
  probe.style.setProperty(prop, `var(${name})`)
  host.appendChild(probe)
  const value = getComputedStyle(probe).getPropertyValue(prop)
  probe.remove()
  return value
}

/** Токены базы в контексте элемента: размер, иконка, формы, цвет покоя, наведение. */
const kit = (host: Element) => ({
  size: token(host, '--qrl-comp-button-size', 'height'),
  icon: token(host, '--qrl-comp-button-icon-size', 'height'),
  compactSquare: token(
    host,
    '--qrl-comp-button-radius-square-compact',
    'border-top-left-radius',
  ),
  compactIcon: token(host, '--qrl-comp-button-icon-size-compact', 'height'),
  square: token(
    host,
    '--qrl-comp-button-radius-square',
    'border-top-left-radius',
  ),
  circle: token(
    host,
    '--qrl-comp-button-radius-circle',
    'border-top-left-radius',
  ),
  color: token(host, '--qrl-comp-button-color', 'color'),
  hover: token(host, '--qrl-comp-control-hover-bg', 'background-color'),
})

const iconSize = (button: Element) => {
  const svg = button.querySelector('svg')
  return svg ? style(svg).height : null
}

describe('Button system (ADR 0098)', () => {
  test('UB1: Button and IconButton share size, icon size, the square radius, rest, active, hover and disabled colors from the kit tokens; a theme changes both at once', async () => {
    const screen = await render(
      <Theme>
        <Button start={icon}>Retry</Button>
        <IconButton aria-label="Pin" shape="square">
          {icon}
        </IconButton>
        <Button disabled>Off</Button>
        <IconButton aria-label="Off" disabled>
          {icon}
        </IconButton>
        <IconButton aria-label="On" active>
          {icon}
        </IconButton>
      </Theme>,
    )
    const [text, iconOnly, textOff, iconOff, active] = buttons()
    const host = text!.parentElement!
    const t = kit(host)
    expect(t.size).toBe('32px')
    expect(t.icon).toBe('16px')
    expect(t.compactIcon).toBe('14px')
    for (const button of [text!, iconOnly!]) {
      expect(style(button).height).toBe(t.size)
      expect(style(button).borderTopLeftRadius).toBe(t.square)
      expect(style(button).color).toBe(t.color)
      expect(iconSize(button)).toBe(t.icon)
    }
    // Цвет покоя — цвет контролов грида, а не полный цвет текста.
    expect(t.color).toBe(token(host, '--qrl-comp-control-color', 'color'))
    const off = token(host, '--qrl-comp-control-disabled-color', 'color')
    expect(style(textOff!).color).toBe(off)
    expect(style(iconOff!).color).toBe(off)
    expect(style(active!).color).toBe(
      token(host, '--qrl-comp-control-active-color', 'color'),
    )
    for (const button of [text!, iconOnly!]) {
      await userEvent.hover(button)
      await expect
        .poll(() => style(button).backgroundColor, { timeout: 5000 })
        .toBe(t.hover)
    }

    // Общие токены: тема меняет обе базы разом.
    await screen.rerender(
      <Theme
        style={
          {
            '--qrl-comp-button-size': '40px',
            '--qrl-comp-button-icon-size': '20px',
            '--qrl-comp-button-radius-square': '2px',
          } as CSSProperties
        }
      >
        <Button start={icon}>Retry</Button>
        <IconButton aria-label="Pin" shape="square">
          {icon}
        </IconButton>
      </Theme>,
    )
    for (const button of buttons()) {
      expect(style(button).height).toBe('40px')
      expect(iconSize(button)).toBe('20px')
      expect(style(button).borderTopLeftRadius).toBe('2px')
    }
  })

  test('UB2: IconButton is a box of the kit size, circle by default or square; the icon is the kit size whatever the props say; ghost, overlay, active and an open popup', async () => {
    await render(
      <Theme>
        <IconButton aria-label="Ghost">
          <SvgIcon width={24} height={24} />
        </IconButton>
        <IconButton aria-label="Square" shape="square" data-popup-open="">
          {icon}
        </IconButton>
        <IconButton aria-label="Overlay" variant="overlay">
          {icon}
        </IconButton>
        <IconButton aria-label="Active" active>
          {icon}
        </IconButton>
      </Theme>,
    )
    const [ghost, square, overlay, active] = buttons()
    const t = kit(ghost!.parentElement!)
    const box = ghost!.getBoundingClientRect()
    expect(`${box.width}px`).toBe(t.size)
    expect(`${box.height}px`).toBe(t.size)
    expect(style(ghost!).borderTopLeftRadius).toBe(t.circle)
    expect(t.circle).toBe('50%')
    expect(style(square!).borderTopLeftRadius).toBe(t.square)
    // Открытый поповер — кнопка «нажата»: цвет и фон активного.
    expect(style(square!).backgroundColor).toBe(
      token(
        square!.parentElement!,
        '--qrl-comp-control-active-hover-bg',
        'background-color',
      ),
    )
    expect(iconSize(ghost!)).toBe(t.icon)
    expect(style(ghost!).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style(ghost!).boxShadow).toBe('none')

    // overlay — непрозрачный чип с тенью; наведение — светлый слой под иконкой.
    const host = overlay!.parentElement!
    expect(style(overlay!).backgroundColor).toBe(
      token(host, '--qrl-comp-action-button-bg', 'background-color'),
    )
    expect(style(overlay!).boxShadow).not.toBe('none')
    await userEvent.hover(overlay!)
    const layer = () => getComputedStyle(overlay!, '::before')
    await expect.poll(() => layer().opacity, { timeout: 5000 }).toBe('1')
    expect(layer().backgroundColor).toBe(
      token(host, '--qrl-comp-action-button-hover-bg', 'background-color'),
    )

    // Активная — цвет активного; фон — при наведении.
    expect(active!.hasAttribute('data-active')).toBe(true)
    expect(style(active!).color).toBe(
      token(host, '--qrl-comp-control-active-color', 'color'),
    )
    expect(style(active!).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    await userEvent.hover(active!)
    await expect
      .poll(() => style(active!).backgroundColor, { timeout: 5000 })
      .toBe(
        token(host, '--qrl-comp-control-active-hover-bg', 'background-color'),
      )
  })

  test('UB3: Button is square and has the same states as IconButton — rest, hover, focus, pending, leaving and disabled', async () => {
    const screen = await render(
      <Theme>
        <IconButton aria-label="Probe">{icon}</IconButton>
        <Button>Rest</Button>
        <Button pending>Pending</Button>
        <Button pending>Done</Button>
        <Button disabled>Off</Button>
      </Theme>,
    )
    const [probe, rest, pending, done, off] = buttons()
    const host = rest!.parentElement!
    const t = kit(host)
    for (const button of [rest!, pending!, done!, off!]) {
      expect(style(button).borderTopLeftRadius).toBe(t.square)
      expect(style(button).height).toBe(t.size)
    }
    expect(style(rest!).color).toBe(t.color)
    await userEvent.hover(rest!)
    await expect
      .poll(() => style(rest!).backgroundColor, { timeout: 5000 })
      .toBe(t.hover)
    probe!.focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(rest)
    expect(style(rest!).boxShadow).toContain(
      token(host, '--qrl-comp-focus-ring', 'color'),
    )
    expect(pending!.getAttribute('aria-busy')).toBe('true')
    expect(pendingIndicatorOf(pending!)?.dataset.phase).toBe('pending')
    await screen.rerender(
      <Theme>
        <IconButton aria-label="Probe">{icon}</IconButton>
        <Button>Rest</Button>
        <Button pending>Pending</Button>
        <Button>Done</Button>
        <Button disabled>Off</Button>
      </Theme>,
    )
    expect(pendingIndicatorOf(done!)?.dataset.phase).toBe('leaving')
    expect(failureShownOn(done)).toBe(false)
    expect(style(off!).color).toBe(
      token(host, '--qrl-comp-control-disabled-color', 'color'),
    )
  })

  test('UB4: the tooltip lives in the base — label and tooltip show on hover and keyboard focus; a disabled button shows it only with tooltipWhenDisabled and then stays focusable and unpressable', async () => {
    const pressed: string[] = []
    await render(
      <Theme>
        <IconButton label="Pin column" onClick={() => pressed.push('pin')}>
          {icon}
        </IconButton>
        <Button tooltip="Load the rows again">Retry</Button>
        <IconButton label="Locked" disabled>
          {icon}
        </IconButton>
        <IconButton
          label="Explained"
          disabled
          tooltipWhenDisabled
          onClick={() => pressed.push('explained')}
        >
          {icon}
        </IconButton>
      </Theme>,
    )
    const [pin, retry, locked, explained] = buttons()
    // Открытый тултип — попап Base UI с `data-side`.
    const tip = () =>
      document.querySelector<HTMLElement>('[data-side]')?.textContent ?? null
    // label — доступное имя кнопки-иконки.
    expect(pin!.getAttribute('aria-label')).toBe('Pin column')

    await userEvent.hover(pin!)
    await expect.poll(tip).toBe('Pin column')
    await userEvent.unhover(pin!)
    await expect.poll(tip).toBeNull()

    // Фокус с клавиатуры.
    pin!.focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(retry)
    await expect.poll(tip).toBe('Load the rows again')
    retry!.blur()
    await expect.poll(tip).toBeNull()

    // Выключенная без признака — подсказки нет, кнопка выключена натурально.
    expect(locked!.disabled).toBe(true)
    await userEvent.hover(locked!, { force: true })
    await new Promise(resolve => setTimeout(resolve, 400))
    expect(tip()).toBeNull()

    // С признаком — подсказка есть, кнопка в порядке фокуса и не нажимается.
    expect(explained!.disabled).toBe(false)
    expect(explained!.getAttribute('aria-disabled')).toBe('true')
    await userEvent.hover(explained!)
    await expect.poll(tip).toBe('Explained')
    await userEvent.click(explained!, { force: true })
    expect(pressed).toEqual([])
    retry!.focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(explained)
  })

  test('UB7: buttons of the grid and plugins in the stories match the kit — size, icon, the radius of their shape, rest color and hover; panel and alert buttons are square, the rest are circles', async () => {
    /** Кнопка не из кита, которой можно быть: роль контрола или часть поля. */
    const allowed = (button: HTMLElement) =>
      [
        'checkbox',
        'radio',
        'switch',
        'combobox',
        'menuitem',
        'option',
      ].includes(button.getAttribute('role') ?? '') ||
      button.matches(
        [
          // «i» и крестик внутри поля поиска (ADR 0053).
          '[data-testid="quick-search-hint"]',
          '[data-testid="quick-search-clear"]',
          // Список размера страницы — триггер Select (ADR 0038).
          '[aria-haspopup="listbox"]',
          // Пункт перехода поповера (ADR 0215) — пункт, как пункт меню, а не кнопка кита.
          '[data-popup-nav-item]',
          // Консоль истории (ADR 0124) — обвязка, не грид.
          '[data-testid="story-console"] button',
        ].join(','),
      )
    const checked: string[] = []
    const check = async (
      label: string,
      hover: boolean,
      controls = buttons(),
    ) => {
      for (const button of controls) {
        const box = button.getBoundingClientRect()
        if (!box.width || allowed(button)) continue
        const name = `${label}: ${button.getAttribute('aria-label') ?? button.textContent}`
        const isIcon = button.classList.contains('data-grid__icon-button')
        const isText = button.classList.contains('data-grid__button')
        expect(isIcon || isText, `${name} — кнопка кита`).toBe(true)
        const t = kit(button.parentElement!)
        // Кнопки-иконки в ячейках — размер кнопок грида (ADR 0135), ручки — компактный.
        const size = !isIcon
          ? t.size
          : button.getAttribute('data-size') === 'compact'
            ? token(
                button.parentElement!,
                '--qrl-comp-button-size-compact',
                'height',
              )
            : button.closest('.data-grid__cell-wrapper-content')
              ? token(
                  button.parentElement!,
                  '--qrl-comp-grid-button-size',
                  'height',
                )
              : t.size
        expect(style(button).height, `${name} высота`).toBe(size)
        if (isIcon) expect(`${box.width}px`, `${name} ширина`).toBe(size)
        const shape = isText ? 'square' : button.getAttribute('data-shape')
        // Кнопки панелей (тулбар, нижняя панель) и плашки — квадратные, остальные — круглые.
        if (isIcon) {
          const panel =
            !!button.closest(
              '[role="toolbar"], [data-testid="data-grid-status-bar"]',
            ) || button.matches('[data-alert-dismiss]')
          expect(shape, `${name} форма`).toBe(panel ? 'square' : 'circle')
        }
        expect(style(button).borderTopLeftRadius, `${name} скругление`).toBe(
          shape === 'circle'
            ? t.circle
            : button.dataset.size === 'compact'
              ? t.compactSquare
              : t.square,
        )
        if (iconSize(button) !== null) {
          expect(iconSize(button), `${name} иконка`).toBe(
            button.dataset.size === 'compact' ? t.compactIcon : t.icon,
          )
        }
        const resting =
          !button.matches(
            '[data-active], [data-popup-open], [data-disabled]',
          ) &&
          !button.disabled &&
          button.getAttribute('aria-disabled') !== 'true'
        if (resting) {
          expect(style(button).color, `${name} цвет покоя`).toBe(t.color)
          if (hover && button.getAttribute('data-variant') !== 'overlay') {
            // Скрытая до наведения кнопка ячейки проявляется наведением на рамку.
            const host = button.closest<HTMLElement>(
              '.data-grid__head-cell, .data-grid__body-cell',
            )
            if (host) await revealCellButtons(host)
            await userEvent.hover(button)
            await expect
              .poll(() => style(button).backgroundColor, { timeout: 5000 })
              .toBe(t.hover)
          }
        }
        checked.push(name)
      }
    }

    const header = await renderHeaderButtons()
    const actions = (['sort', 'pin', 'group'] as const).map(kind =>
      header.button(kind),
    )
    await check('Header actions', true, actions)
    expect(checked).toHaveLength(3)
    await header.screen.unmount()
    const tree = await render(<composed.RowExpandingPlayground />)
    const toggle = () =>
      tree.container.querySelector<HTMLButtonElement>(
        '.data-grid__body-row .row-expand-button',
      )
    await expect.poll(toggle).not.toBeNull()
    await check('Row expansion', true, [toggle()!])
    expect(checked).toHaveLength(4)
    await tree.unmount()

    const loadErrorRetry = () =>
      expect
        .poll(() => document.querySelector('[data-testid="load-error-retry"]'))
        .toBeTruthy()
    // Кнопки грида и плагинов в историях каталога.
    const grids = {
      ToolbarPlayground: composed.ToolbarPlayground,
      PaginationPlayground: composed.PaginationPlayground,
      HeaderMenuPlayground: composed.HeaderMenuPlayground,
      LoadErrorPlayground: composed.LoadErrorPlayground,
      FilterOptionsPanel,
      ColumnsPanel,
      ExportPanel,
    } as Record<string, Fixture>
    for (const [key, Story] of Object.entries(grids)) {
      const screen = await render(<Story />)
      await Story.play?.({ canvasElement: screen.container } as never)
      // У Playground ошибки загрузки нет `play`: ждём кнопку повтора сообщения.
      if (key === 'LoadErrorPlayground') await loadErrorRetry()
      // В покое: кнопка, включившаяся с приходом данных, доигрывает переход цвета.
      await Promise.all(
        document
          .getAnimations()
          .filter(
            animation => animation.effect?.getTiming().iterations !== Infinity,
          )
          .map(animation => animation.finished.catch(() => undefined)),
      )
      if (key === 'ToolbarPlayground') {
        const settings = screen.container.querySelector<HTMLButtonElement>(
          '[data-testid="view-settings-button"]',
        )
        expect(settings).toBeTruthy()
        await check('ToolbarButton', true, [settings!])
      }
      await check(key, false)
      await screen.unmount()
    }
    // Ошибка первой загрузки — заглушка с кнопкой повтора.
    const firstLoad = await render(<composed.LoadErrorPlayground firstLoad />)
    await loadErrorRetry()
    await check('LoadErrorFirstLoad', false)
    await firstLoad.unmount()
    expect(checked.length).toBeGreaterThan(20)
  })

  test('UB13: open overlay triggers retain their surface after the pointer leaves', async () => {
    const { container } = await render(
      <Theme>
        <Popover>
          <Popover.Trigger>
            <Button variant="overlay">Zoom</Button>
          </Popover.Trigger>
          <Popover.Content label="Zoom">100%</Popover.Content>
        </Popover>
        <Popover>
          <Popover.Trigger>
            <IconButton variant="overlay" aria-label="Settings">
              {icon}
            </IconButton>
          </Popover.Trigger>
          <Popover.Content label="Settings">Settings</Popover.Content>
        </Popover>
      </Theme>,
    )
    const triggers = container.querySelectorAll('button')
    expect(triggers).toHaveLength(2)
    await inBothThemes(async () => {
      for (const trigger of triggers) {
        const surface = style(trigger).backgroundColor
        expect(toRgba(surface)[3]).toBe(1)
        const tint = () => style(trigger, '::before').opacity
        await userEvent.click(trigger)
        await expect
          .poll(() => trigger.getAttribute('aria-expanded'))
          .toBe('true')
        await parkPointer()
        await expect.poll(tint).toBe('1')
        expect(style(trigger).backgroundColor).toBe(surface)
        expect(style(trigger).boxShadow).not.toBe('none')
        await userEvent.keyboard('{Escape}')
        await expect
          .poll(() => trigger.getAttribute('aria-expanded'))
          .toBe('false')
        await expect.poll(tint).toBe('0')
        expect(style(trigger).backgroundColor).toBe(surface)
      }
    })
  })

  test('UB12: Button, link and IconButton share variants and tint danger on hover above the opaque overlay surface', async () => {
    await render(
      <Theme style={{ flexWrap: 'wrap' }}>
        {(['outline', 'ghost', 'overlay'] as const).map(variant =>
          [undefined, 'danger' as const].map(tone => (
            <div key={variant + tone}>
              <Button variant={variant} tone={tone}>
                Action
              </Button>
              <Button variant={variant} tone={tone} href="#target">
                Link
              </Button>
              <IconButton variant={variant} tone={tone} aria-label="Icon">
                {icon}
              </IconButton>
            </div>
          )),
        )}
      </Theme>,
    )
    const actions = document.querySelectorAll<HTMLElement>(
      'button[data-variant], a[data-variant]',
    )
    expect(actions).toHaveLength(18)
    const host = actions[0]!.parentElement!
    const surface = token(
      host,
      '--qrl-comp-action-button-bg',
      'background-color',
    )
    const shadow = token(host, '--qrl-comp-shadow-action', 'box-shadow')
    for (const action of actions) {
      const danger = action.dataset.tone === 'danger'
      const variant = action.dataset.variant
      const css = style(action)
      expect(css.color).toBe(
        token(
          host,
          danger ? '--qrl-comp-danger-text-color' : '--qrl-comp-button-color',
          'color',
        ),
      )
      if (variant === 'outline') {
        expect(css.borderTopWidth).toBe('1px')
        expect(css.borderTopColor).toBe(
          token(
            host,
            danger
              ? '--qrl-comp-danger-border-color'
              : '--qrl-comp-button-border',
            'color',
          ),
        )
      } else {
        expect(
          css.borderTopWidth === '0px' ||
            css.borderTopColor === 'rgba(0, 0, 0, 0)',
        ).toBe(true)
      }
      expect(css.backgroundColor).toBe(
        variant === 'overlay' ? surface : 'rgba(0, 0, 0, 0)',
      )
      expect(css.boxShadow).toBe(variant === 'overlay' ? shadow : 'none')
      if (variant === 'overlay') {
        await userEvent.hover(action)
        const layer = () => style(action, '::before')
        await expect.poll(() => layer().opacity).toBe('1')
        expect(layer().backgroundColor).toBe(
          token(
            host,
            danger
              ? '--qrl-comp-danger-hover-bg'
              : '--qrl-comp-action-button-hover-bg',
            'background-color',
          ),
        )
        expect(css.backgroundColor).toBe(surface)
        expect(css.boxShadow).toBe(shadow)
      }
    }
  })

  test('UB11: keyboard focus on buttons and links of all three variants, circle and square shapes, default and compact sizes is the outer focus ring; overlay keeps its own shadow under the ring', async () => {
    await render(
      <Theme>
        <Button variant="overlay" tone="danger">
          Delete
        </Button>
        <Button variant="overlay" href="#details">
          Details
        </Button>
        <IconButton variant="outline" aria-label="Outline">
          {icon}
        </IconButton>
        <IconButton aria-label="Ghost circle">{icon}</IconButton>
        <IconButton aria-label="Ghost square" shape="square">
          {icon}
        </IconButton>
        <IconButton aria-label="Overlay" variant="overlay">
          {icon}
        </IconButton>
        <IconButton aria-label="Overlay active" variant="overlay" active>
          {icon}
        </IconButton>
        <IconButton aria-label="Compact" shape="square" size="compact">
          {icon}
        </IconButton>
      </Theme>,
    )
    const host = buttons()[0]!.parentElement!
    const ring = `${token(host, '--qrl-comp-focus-ring', 'color')} 0px 0px 0px ${token(host, '--qrl-comp-focus-ring-width', 'width')}`
    const shadow = token(host, '--qrl-comp-shadow-action', 'box-shadow')
    for (const button of document.querySelectorAll(
      'button[data-variant], a[data-variant]',
    )) {
      const name = button.getAttribute('aria-label') ?? button.textContent
      await userEvent.tab()
      expect(document.activeElement, name!).toBe(button)
      expect(button.matches(':focus-visible'), name!).toBe(true)
      const boxShadow = style(button).boxShadow
      // Кольцо — первым слоем, поверх остальных.
      expect(boxShadow.startsWith(ring), `${name}: ${boxShadow}`).toBe(true)
      if (button.getAttribute('data-variant') === 'overlay') {
        expect(boxShadow, name!).toContain(shadow)
      }
    }
  })
})
