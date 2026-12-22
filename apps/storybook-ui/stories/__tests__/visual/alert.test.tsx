import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import type { CSSProperties, ReactNode } from 'react'

import { composeStories } from '@storybook/react-vite'
import { Alert as PublicAlert, type AlertProps, Button } from '@quarelle/ui'
import * as stories from '../../UI.Alert.stories'
import axe from 'axe-core'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test, vi } from 'vitest'

import '../../../../../libs/ui/theme/src/theme.css'
import { Alert } from '../../../../../libs/ui/alert/src'
import {
  AXE_OPTIONS,
  backgroundOf,
  contrast,
  inBothThemes,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'

// Примитив кита `ui/Alert` (ADR 0096, §9, LE18): плашка вне грида. LE19 — история
// `UI/Alert`; плашка под шапкой грида — `load-error.test.tsx`.

const LONG = `Gateway timeout ${'while aggregating orders '.repeat(8)}`.trim()

const Harness = ({
  shown = true,
  title = "Couldn't refresh the data",
  description = 'Server responded 503',
  action = true,
  onAction,
  onDismiss = () => {},
  bare = false,
  style,
  tone,
  icon = <svg data-testid="alert-icon" width={16} height={16} />,
}: {
  shown?: boolean
  title?: string
  description?: string
  action?: boolean
  onAction?: () => void
  onDismiss?: () => void
  /** Без действия и закрытия: последним стоит текст. */
  bare?: boolean
  style?: CSSProperties
  tone?: 'success' | 'neutral'
  icon?: ReactNode
}) => (
  <div
    className="qrl-theme"
    style={{
      width: 420,
      padding: 16,
      background: 'var(--qrl-sys-surface)',
      ...style,
    }}
  >
    <Alert
      shown={shown}
      tone={tone}
      icon={icon}
      title={title}
      description={description}
      action={
        bare || !action ? undefined : (
          <Button data-testid="alert-action" onClick={onAction}>
            Retry
          </Button>
        )
      }
      dismiss={bare ? undefined : { label: 'Dismiss', onClick: onDismiss }}
      data-testid="alert"
    />
  </div>
)

const alert = () => document.querySelector<HTMLElement>('[data-testid="alert"]')
const description = () =>
  alert()!.querySelector<HTMLElement>('[data-alert-description]')!
const dismiss = () =>
  alert()!.querySelector<HTMLButtonElement>('[data-alert-dismiss]')!
const tooltipShows = (text: string) =>
  [...document.querySelectorAll('[data-side]')].some(
    element => element.textContent?.trim() === text,
  )

describe('Плашка кита Alert (ADR 0096)', () => {
  const longTitle = 'Не удалось подключиться к серверу данных'
  const longAction = 'Повторить подключение к серверу данных'
  test.each([280, 360, 480])(
    'ARF1: long translations keep the action and dismiss visible at %i px',
    async width => {
      await render(
        <div className="qrl-theme" style={{ width }}>
          <PublicAlert
            title={longTitle}
            description={LONG}
            data-testid="alert"
            action={<Button>{longAction}</Button>}
            dismiss={{ label: 'Dismiss', onClick: vi.fn() }}
          />
        </div>,
      )
      const root = alert()!
      const title = document.getElementById(
        root.getAttribute('aria-labelledby')!,
      )!
      const button = root.querySelector('button')!
      expect(root.scrollWidth).toBe(root.clientWidth)
      for (const el of [title, description(), button, dismiss()]) {
        expect(el.clientWidth).toBeGreaterThan(0)
        expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth)
        expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(
          root.getBoundingClientRect().right,
        )
      }
      expect(button.getBoundingClientRect().top).toBeGreaterThan(
        description().getBoundingClientRect().bottom,
      )
      expect(dismiss().getBoundingClientRect().top).toBeLessThan(
        title.getBoundingClientRect().top,
      )
    },
  )

  test('ARF2: width and language changes keep keyboard focus and respect forced stacking', async () => {
    const example = (
      title: string,
      layout: AlertProps['layout'] = 'inline',
    ) => (
      <div className="qrl-theme" style={{ width: 388 }}>
        <PublicAlert
          data-testid="alert"
          title={title}
          description={LONG}
          layout={layout}
          action={<Button>Retry</Button>}
          dismiss={{ label: 'Dismiss', onClick: vi.fn() }}
        />
      </div>
    )
    const view = await render(example('Offline'))
    const host = alert()!.parentElement!
    const action = alert()!.querySelector('button')!
    const below = () =>
      action.getBoundingClientRect().top >
      description().getBoundingClientRect().bottom
    await userEvent.tab()
    expect(document.activeElement).toBe(description())
    await userEvent.tab()
    expect(document.activeElement).toBe(action)
    expect(below()).toBe(false)
    host.style.width = '185px'
    await expect.poll(below).toBe(true)
    expect(document.activeElement).toBe(action)
    host.style.width = '388px'
    await expect.poll(below).toBe(false)
    await view.rerender(example(longTitle))
    expect(below()).toBe(true)
    await view.rerender(example('Offline'))
    expect(below()).toBe(false)
    expect(document.activeElement).toBe(action)
    await view.rerender(example('Offline', 'stacked'))
    expect(below()).toBe(true)
    await userEvent.tab()
    expect(document.activeElement).toBe(dismiss())
  })

  test('ARF3: a grid message without description or icon wraps a long unbroken title', async () => {
    await render(
      <Harness title={'A'.repeat(80)} icon={false} style={{ width: 280 }} />,
    )
    const root = alert()!
    const title = document.getElementById(
      root.getAttribute('aria-labelledby')!,
    )!
    expect(title.scrollWidth).toBe(title.clientWidth)
    expect(root.scrollWidth).toBe(root.clientWidth)
    expect(
      root.querySelector('button')!.getBoundingClientRect().top,
    ).toBeGreaterThan(title.getBoundingClientRect().bottom)
  })
  test.each([false, true])(
    'LE25: действие под текстом, крестик: %s',
    async dismissible => {
      await render(
        <div className="qrl-theme" style={{ width: 320 }}>
          <Alert
            shown
            layout="stacked"
            title="Доступен новый отчёт"
            description={LONG}
            icon={<svg width={16} height={16} />}
            action={<Button>Подтвердить ознакомление</Button>}
            dismiss={
              dismissible ? { label: 'Dismiss', onClick: () => {} } : undefined
            }
            data-testid="alert"
          />
        </div>,
      )
      const root = alert()!
      const box = root.getBoundingClientRect()
      const title = document
        .getElementById(root.getAttribute('aria-labelledby')!)!
        .getBoundingClientRect()
      const body = description().getBoundingClientRect()
      const action = root.querySelector('button')!.getBoundingClientRect()
      expect(box.width).toBe(320)
      expect(body.height).toBeGreaterThan(title.height)
      expect(body.top - title.bottom).toBeCloseTo(4)
      expect(action.top - body.bottom).toBeCloseTo(8)
      expect(action.left).toBe(title.left)
      expect(
        dismissible
          ? dismiss().getBoundingClientRect().left - body.right
          : box.right - body.right,
      ).toBeCloseTo(dismissible ? 8 : 12)
    },
  )

  test('LE24: уходя, плашка держит последний вид — заголовок, описание, действие, тон с иконкой и ширину, хотя потребитель уже снял их; действие и закрытие больше не срабатывают', async () => {
    const onAction = vi.fn()
    const onDismiss = vi.fn()
    const slow = {
      width: 'max-content',
      '--qrl-comp-motion-duration': '2000ms',
    } as CSSProperties
    const screen = await render(
      <Harness style={slow} onAction={onAction} onDismiss={onDismiss} />,
    )
    const box = () => alert()!.getBoundingClientRect()
    const shape = { width: box().width, left: box().left }
    const text = alert()!.textContent

    await screen.rerender(
      <Harness
        style={slow}
        shown={false}
        title="Refresh failed"
        description=""
        action={false}
        onAction={onAction}
        onDismiss={onDismiss}
      />,
    )
    expect(alert()!.hasAttribute('data-leaving')).toBe(true)
    expect(alert()!.textContent).toBe(text)
    expect(
      alert()!.querySelector('[data-testid="alert-action"]'),
    ).not.toBeNull()
    expect({ width: box().width, left: box().left }).toEqual(shape)
    alert()!.querySelector<HTMLElement>('[data-testid="alert-action"]')!.click()
    dismiss().click()
    expect(onAction).not.toHaveBeenCalled()
    expect(onDismiss).not.toHaveBeenCalled()
    await screen.unmount()

    // Тон и иконка: потребитель снял тон и подставил иконку отказа — плашка уходит с прежними.
    const toned = await render(
      <Harness style={slow} tone="success" icon={null} />,
    )
    await toned.rerender(
      <Harness
        style={slow}
        shown={false}
        icon={<svg data-testid="other-icon" width={16} height={16} />}
      />,
    )
    expect(alert()!.hasAttribute('data-leaving')).toBe(true)
    expect(alert()!.getAttribute('data-tone')).toBe('success')
    expect(alert()!.querySelector('[data-icon="alertSuccess"]')).not.toBeNull()
    expect(alert()!.querySelector('[data-testid="other-icon"]')).toBeNull()
    await toned.unmount()
  })

  test('LE18: иконка, заголовок, описание одной строкой с … и тултипом, действие и квадратная кнопка закрытия с подписью; текст без кнопок отстоит от правого края, как иконка от левого; кнопки со скруглением кита, угол плашки больше на её отступ; вид — токены --qrl-comp-alert-*; появление и уход токенами движения, уходя держит описание и не откликается на указатель; axe в обеих темах', async () => {
    const onDismiss = vi.fn()
    const view = await render(
      <Harness
        description={LONG}
        onDismiss={onDismiss}
        style={
          {
            '--qrl-comp-alert-bg': 'rgb(1, 2, 3)',
            '--qrl-comp-alert-icon-color': 'rgb(200, 0, 0)',
            '--qrl-comp-alert-max-width': '300px',
          } as CSSProperties
        }
      />,
    )
    await expect.poll(alert).not.toBeNull()
    expect(alert()!.getAttribute('role')).toBe('group')
    const titleId = alert()!.getAttribute('aria-labelledby')!
    expect(document.getElementById(titleId)!.textContent).toBe(
      "Couldn't refresh the data",
    )
    const icon = alert()!.querySelector('[data-testid="alert-icon"]')!
    expect(getComputedStyle(icon).color).toBe('rgb(200, 0, 0)')
    expect(getComputedStyle(alert()!).backgroundColor).toBe('rgb(1, 2, 3)')
    expect(alert()!.getBoundingClientRect().width).toBeLessThanOrEqual(300)
    expect(getComputedStyle(alert()!).transitionProperty).toBe(
      'opacity, translate',
    )
    // The title and both actions need more than 300 px. Expand to test inline overflow.
    expect(description().scrollWidth).toBe(description().clientWidth)
    alert()!.parentElement!.style.setProperty(
      '--qrl-comp-alert-max-width',
      '380px',
    )
    await expect
      .poll(() => description().scrollWidth > description().clientWidth)
      .toBe(true)

    // Длинное описание — одной строкой с многоточием, полный текст в тултипе.
    expect(description().textContent).toBe(LONG)
    expect(description().scrollWidth).toBeGreaterThan(description().clientWidth)
    expect(getComputedStyle(description()).textOverflow).toBe('ellipsis')
    await userEvent.hover(description())
    await expect.poll(() => tooltipShows(LONG), { timeout: 2000 }).toBe(true)

    expect(
      alert()!.querySelector('[data-testid="alert-action"]'),
    ).not.toBeNull()
    expect(dismiss().getAttribute('aria-label')).toBe('Dismiss')
    // В стандартной теме центры углов кнопки и плашки совпадают.
    expect(dismiss().getAttribute('data-shape')).toBe('square')
    const px = (value: string) => parseFloat(value)
    const probe = document.createElement('div')
    probe.style.borderRadius = 'var(--qrl-comp-button-radius-square)'
    alert()!.parentElement!.append(probe)
    const kitRadius = px(getComputedStyle(probe).borderTopLeftRadius)
    probe.remove()
    const action = alert()!.querySelector<HTMLElement>(
      '[data-testid="alert-action"]',
    )!
    for (const button of [dismiss(), action]) {
      expect(px(getComputedStyle(button).borderTopLeftRadius)).toBe(kitRadius)
    }
    expect(px(getComputedStyle(alert()!).borderTopLeftRadius)).toBe(
      kitRadius + px(getComputedStyle(alert()!).paddingTop),
    )
    await userEvent.click(dismiss())
    expect(onDismiss).toHaveBeenCalledTimes(1)

    // Без кнопок длинный текст обрезается на том же расстоянии от правого края, что иконка
    // от левого.
    await view.rerender(
      <Harness description={LONG} bare style={{ display: 'flex' }} />,
    )
    const box = alert()!.getBoundingClientRect()
    const iconInset =
      alert()!
        .querySelector('[data-testid="alert-icon"]')!
        .getBoundingClientRect().left - box.left
    expect(box.right - description().getBoundingClientRect().right).toBe(
      iconInset,
    )

    // axe — на токенах темы, без подменённых цветов.
    await view.rerender(<Harness description={LONG} />)
    await inBothThemes(async () => {
      const result = await axe.run(alert()!, {
        ...AXE_OPTIONS,
        rules: {
          ...AXE_OPTIONS.rules,
          'color-contrast': { enabled: contrastChecks },
        },
      })
      expect(result.violations).toEqual([])
    })

    // Уходя, держит последнее описание и не откликается на указатель. Уход длиннее
    // перерисовки: в WebKit она дольше 150 мс токена, и плашка ушла бы до проверки.
    const slow = { '--qrl-comp-motion-duration': '1000ms' } as CSSProperties
    await view.rerender(<Harness description={LONG} style={slow} />)
    await view.rerender(<Harness shown={false} description="" style={slow} />)
    expect(alert()!.getAttribute('data-leaving')).toBe('true')
    expect(description().textContent).toBe(LONG)
    expect(getComputedStyle(alert()!).pointerEvents).toBe('none')
    await expect.poll(alert, { timeout: 2000 }).toBeNull()
  })
  test('LE22: плашка шире своего содержимого — действие и закрытие у правого края, свободное место за текстом', async () => {
    // Плашку растягивает раскладка потребителя: сетка тянет её на всю ширину.
    await render(
      <Harness description="503" style={{ display: 'grid', width: 640 }} />,
    )
    const box = alert()!.getBoundingClientRect()
    const padding = parseFloat(getComputedStyle(alert()!).paddingRight)
    expect(box.width).toBeGreaterThan(560)
    expect(
      Math.abs(dismiss().getBoundingClientRect().right - (box.right - padding)),
    ).toBeLessThan(1)
    const action = alert()!.querySelector('[data-testid="alert-action"]')!
    const gap = parseFloat(getComputedStyle(alert()!).columnGap)
    expect(
      Math.abs(
        action.getBoundingClientRect().right +
          gap -
          dismiss().getBoundingClientRect().left,
      ),
    ).toBeLessThan(1)
  })
  test('LE23: плашка сохраняет собственный радиус при изменении кнопок и состава действий', async () => {
    const view = await render(<Harness />)
    const theme = view.container.firstElementChild as HTMLElement
    const radius = () => getComputedStyle(alert()!).borderTopLeftRadius
    await expect.poll(() => alert()).not.toBeNull()
    expect(radius()).toBe('12px')
    theme.style.setProperty('--qrl-comp-button-radius-square', '0px')
    expect(getComputedStyle(dismiss()).borderTopLeftRadius).toBe('0px')
    expect(
      getComputedStyle(alert()!.querySelector('[data-testid="alert-action"]')!)
        .borderTopLeftRadius,
    ).toBe('0px')
    expect(radius()).toBe('12px')
    theme.style.setProperty('--qrl-comp-button-radius-square', '10px')
    theme.style.setProperty('--qrl-comp-control-radius', '0px')
    expect(getComputedStyle(dismiss()).borderTopLeftRadius).toBe('10px')
    expect(radius()).toBe('0px')
    theme.style.setProperty('--qrl-comp-control-radius', '1px')
    expect(radius()).toBe('2px')
    theme.style.setProperty('--qrl-comp-control-radius', '10px')
    expect(radius()).toBe('14px')
    await view.rerender(<Harness bare />)
    expect(radius()).toBe('14px')
    theme.style.setProperty('--qrl-comp-alert-radius', '5px')
    expect(radius()).toBe('5px')
  })
  test('AO19: tone="success" красит только иконку токеном успеха — зелёным, tone="neutral" — только иконку «информация» токеном нейтрального цвета не ниже 3:1 к фону; рамки нет, как у обычной плашки; hideAfter зовёт onHide через заданное время, отсчёт стоит под указателем и при фокусе внутри и после их ухода идёт заново; без пропов вид прежний', async () => {
    const Toned = (props: Partial<AlertProps>) => (
      <div className="qrl-theme" style={{ width: 420, padding: 16 }}>
        <button data-testid="outside">Outside</button>
        <Alert
          shown
          title="Saved 3 changes"
          action={<Button data-testid="alert-action">Undo</Button>}
          dismiss={{ label: 'Dismiss', onClick: () => {} }}
          data-testid="alert"
          {...props}
        />
      </div>
    )
    const token = (name: string) => {
      const probe = document.createElement('span')
      probe.style.color = `var(${name})`
      alert()!.parentElement!.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }
    const iconColor = () =>
      getComputedStyle(alert()!.firstElementChild!.firstElementChild!).color

    // Без пропов — прежний вид: иконка потребителя цветом ошибки, рамки нет, сама не уходит.
    const onHideIdle = vi.fn()
    const view = await render(
      <Toned
        icon={<svg data-testid="alert-icon" width={16} height={16} />}
        onHide={onHideIdle}
      />,
    )
    await expect.poll(alert).not.toBeNull()
    expect(alert()!.hasAttribute('data-tone')).toBe(false)
    expect(iconColor()).toBe(token('--qrl-comp-alert-icon-color'))
    expect(getComputedStyle(alert()!).outlineStyle).toBe('none')

    // Тон успеха без своей иконки — иконка `alertSuccess` цветом успеха; рамки нет.
    await view.rerender(<Toned tone="success" />)
    const success = token('--qrl-comp-alert-success-color')
    expect(success).not.toBe(token('--qrl-comp-alert-icon-color'))
    expect(alert()!.firstElementChild!.querySelector('svg')).not.toBeNull()
    expect(iconColor()).toBe(success)
    expect(getComputedStyle(alert()!).outlineStyle).toBe('none')
    // Зелёный в обеих темах: оттенок HSL иконки — между жёлтым (60°) и бирюзовым (180°).
    await inBothThemes(async () => {
      const [r, g, b] = toRgba(iconColor()).map(c => c / 255)
      const max = Math.max(r!, g!, b!)
      const min = Math.min(r!, g!, b!)
      expect(max).toBe(g)
      const hue = 60 * (2 + (b! - r!) / (max - min))
      expect(hue).toBeGreaterThan(90)
      expect(hue).toBeLessThan(170)
    })

    // Нейтральный тон без своей иконки — иконка `alertNeutral` нейтральным цветом; рамки нет.
    await view.rerender(<Toned tone="neutral" />)
    expect(alert()!.getAttribute('data-tone')).toBe('neutral')
    const neutral = token('--qrl-comp-alert-neutral-color')
    expect(neutral).not.toBe(token('--qrl-comp-alert-icon-color'))
    expect(neutral).not.toBe(success)
    expect(
      alert()!.firstElementChild!.querySelector(
        'svg[data-icon="alertNeutral"]',
      ),
    ).not.toBeNull()
    expect(iconColor()).toBe(neutral)
    expect(getComputedStyle(alert()!).outlineStyle).toBe('none')
    // Значок — не ниже 3:1 к фону плашки в обеих темах.
    await inBothThemes(async () => {
      if (contrastChecks) {
        const ratio = contrast(toRgba(iconColor()), backgroundOf(alert()))
        expect(ratio).toBeGreaterThanOrEqual(3)
      }
    })
    expect(onHideIdle).not.toHaveBeenCalled()
    await view.unmount()

    const advance = async (ms: number) => {
      await new Promise(resolve => requestAnimationFrame(resolve))
      await vi.advanceTimersByTimeAsync(ms)
    }
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const hideAfter = 300
      const onHide = vi.fn()
      const timed = await render(
        <Toned hideAfter={hideAfter} onHide={onHide} />,
      )
      const outside = () =>
        document.querySelector<HTMLElement>('[data-testid="outside"]')!
      const expectFullDelay = async () => {
        await advance(hideAfter - 1)
        expect(onHide).not.toHaveBeenCalled()
        await advance(1)
        expect(onHide).toHaveBeenCalledTimes(1)
      }
      await userEvent.hover(outside())
      await expectFullDelay()

      onHide.mockClear()
      await timed.rerender(
        <Toned key="hover" hideAfter={hideAfter} onHide={onHide} />,
      )
      await advance(100)
      await userEvent.hover(alert()!)
      await advance(700)
      expect(onHide).not.toHaveBeenCalled()
      await userEvent.hover(outside())
      await expectFullDelay()

      onHide.mockClear()
      await timed.rerender(
        <Toned key="focus" hideAfter={hideAfter} onHide={onHide} />,
      )
      outside().focus()
      await advance(100)
      await userEvent.tab()
      expect(alert()!.contains(document.activeElement)).toBe(true)
      await advance(400)
      // Фокус переходит между кнопками плашки — отсчёт так и стоит.
      await userEvent.tab()
      expect(alert()!.contains(document.activeElement)).toBe(true)
      await advance(400)
      expect(onHide).not.toHaveBeenCalled()
      await userEvent.tab({ shift: true })
      await userEvent.tab({ shift: true })
      expect(document.activeElement).toBe(outside())
      await expectFullDelay()
      await timed.unmount()
    } finally {
      vi.useRealTimers()
    }
  })
})

test('UIREV7: removing the focused action resumes the timer', async () => {
  const hide = vi.fn()
  const sample = (action?: ReactNode) => (
    <div style={{ position: 'fixed', bottom: 0, right: 0 }}>
      <PublicAlert
        title="Report"
        hideAfter={250}
        onHide={hide}
        action={action}
      />
    </div>
  )
  const view = await render(sample(<button>Open</button>))
  view.container.querySelector('button')!.focus()
  await view.rerender(sample())
  await expect.poll(() => hide.mock.calls.length).toBe(1)
})
test('UIREV8: closing retains the latest visible action', async () => {
  const sample = (label: string, shown = true) => (
    <PublicAlert
      shown={shown}
      title="Report"
      action={<button>{label}</button>}
    />
  )
  const view = await render(sample('Open'))
  await view.rerender(sample('Updated'))
  await view.rerender(sample('Hidden', false))
  expect(view.container.querySelector('button')?.textContent).toBe('Updated')
})
test('UIREV9: keyboard users can read the clipped inline description', async () => {
  const { container } = await render(
    <div style={{ width: 330 }}>
      <button>Before</button>
      <PublicAlert
        title="Report"
        description={LONG}
        layout="inline"
        action={<button>Open</button>}
      />
    </div>,
  )
  container.querySelector('button')!.focus()
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(
    container.querySelector('[data-alert-description]'),
  )
  await expect
    .poll(() => document.querySelector('[data-tooltip-popup]')?.textContent)
    .toBe(LONG)
  await userEvent.keyboard('{Escape}{Tab}')
  expect(document.activeElement?.textContent).toBe('Open')
})

describe('Public Alert', () => {
  test('ALR1: default, semantic tones, icon overrides and warning contrast', async () => {
    const view = await render(
      <div className="qrl-theme">
        <PublicAlert title="Notice" />
      </div>,
    )
    const root = () =>
      view.container.querySelector<HTMLElement>('[role="group"]')!
    expect(root().dataset.tone).toBe('neutral')
    expect(root().querySelector('[data-icon="alertNeutral"]')).toBeTruthy()
    for (const tone of ['warning', 'error', 'success'] as const) {
      await view.rerender(
        <div className="qrl-theme">
          <PublicAlert title="Notice" tone={tone} />
        </div>,
      )
      expect(root().dataset.tone).toBe(tone)
      const svg = root().querySelector('svg')!
      expect(svg.dataset.icon).toBe(
        {
          warning: 'alertWarning',
          error: 'loadFailed',
          success: 'alertSuccess',
        }[tone],
      )
      if (tone === 'warning')
        await inBothThemes(async () => {
          if (contrastChecks)
            expect(
              contrast(
                toRgba(getComputedStyle(svg).color),
                backgroundOf(root()),
              ),
            ).toBeGreaterThanOrEqual(3)
        })
    }
    await view.rerender(
      <PublicAlert title="Notice" icon={<span>Custom</span>} />,
    )
    expect(root().textContent).toBe('CustomNotice')
    await view.rerender(<PublicAlert title="Notice" icon={false} />)
    expect(root().querySelector('svg')).toBeNull()
  })
  test('ALR4: reverse entry and exit without jumping or tabbing into a leaving alert', async () => {
    const style = { '--qrl-comp-motion-duration': '5s' } as CSSProperties
    const sample = (shown: boolean) => (
      <>
        <button data-before="">Before</button>
        <Harness shown={shown} style={style} />
        <button data-after="">After</button>
      </>
    )
    const view = await render(sample(true))
    const root = alert()!
    const seek = (fraction: number) => {
      const transitions = root
        .getAnimations()
        .filter(animation => animation instanceof CSSTransition)
      expect(transitions).toHaveLength(2)
      for (const transition of transitions) {
        transition.pause()
        transition.currentTime =
          Number(transition.effect!.getTiming().duration) * fraction
      }
      return Number(getComputedStyle(root).opacity)
    }
    const entering = seek(0.35)
    expect(entering).toBeGreaterThan(0)
    expect(entering).toBeLessThan(1)
    dismiss().focus()
    await view.rerender(sample(false))
    expect(root.inert).toBe(true)
    expect(seek(0)).toBeCloseTo(entering, 2)
    const leaving = seek(0.4)
    expect(leaving).toBeLessThan(entering)
    const after =
      view.container.querySelector<HTMLButtonElement>('[data-after]')!
    after.focus()
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    const before = view.container.querySelector('[data-before]')
    expect(document.activeElement).toBe(before)
    await view.rerender(sample(true))
    expect(alert()).toBe(root)
    expect(root.inert).toBe(false)
    expect(seek(0)).toBeCloseTo(leaving, 2)
    expect(document.activeElement).toBe(before)
    dismiss().focus()
    expect(document.activeElement).toBe(dismiss())
  })
  test('ALR5: the next row follows a resize, an interrupted collapse and a full dismissal', async () => {
    const sample = (shown: boolean, details = false, duration = '5s') => (
      <div className="qrl-theme" style={{ width: 340 }}>
        <PublicAlert
          title="Status"
          shown={shown}
          layout="stacked"
          description={
            details
              ? 'Connection failed. Retry after reconnecting to the server.'
              : undefined
          }
          data-testid="alert"
          style={{ '--qrl-comp-motion-duration': duration } as CSSProperties}
        />
        <button data-next="">Continue</button>
      </div>
    )
    const view = await render(sample(true))
    const next = view.container.querySelector<HTMLButtonElement>('[data-next]')!
    next.focus()
    const top = () => next.getBoundingClientRect().top
    const start = top()
    const root = alert()!
    const motion = () =>
      root
        .getAnimations()
        .find(animation =>
          (animation.effect as KeyframeEffect)
            .getKeyframes()
            .some(frame => 'height' in frame),
        )!
    await view.rerender(sample(true, true))
    const expand = motion()
    expand.pause()
    expand.currentTime = 1500
    const middle = top()
    expect(middle).toBeGreaterThan(start)
    expand.finish()
    expect(top()).toBeGreaterThan(middle)
    await view.rerender(sample(false, true))
    const collapse = motion()
    collapse.pause()
    collapse.currentTime = 2500
    const interrupted = top()
    expect(interrupted).toBeLessThan(middle)
    await view.rerender(sample(true, true))
    const reverse = motion()
    reverse.pause()
    reverse.currentTime = 0
    expect(Math.abs(top() - interrupted)).toBeLessThan(1)
    reverse.finish()
    await view.rerender(sample(false, false, '400ms'))
    motion().finish()
    expect(root.offsetHeight).toBe(0)
    const end = top()
    await expect.poll(alert).toBeNull()
    expect(top()).toBe(end)
    expect(document.activeElement).toBe(next)
  })

  test.each(['absolute', 'fixed'] as const)(
    'ALR6: %s banners fade without collapsing',
    async position => {
      const sample = (shown: boolean) => (
        <PublicAlert
          title="Status"
          data-testid="alert"
          shown={shown}
          style={
            { position, '--qrl-comp-motion-duration': '5s' } as CSSProperties
          }
        />
      )
      const view = await render(sample(true))
      const root = alert()!
      const height = root.offsetHeight
      await view.rerender(sample(false))
      expect(root.inert).toBe(true)
      expect(root.offsetHeight).toBe(height)
      expect(
        root
          .getAnimations()
          .some(animation =>
            (animation.effect as KeyframeEffect)
              .getKeyframes()
              .some(frame => 'height' in frame),
          ),
      ).toBe(false)
    },
  )

  test('ALR2: retry changes the message, dismiss and restore', async () => {
    const { AlertPlayground } = composeStories(stories)
    const view = await render(<AlertPlayground />)
    const button = () => view.container.querySelector('button')!
    await userEvent.click(button())
    await expect
      .poll(() =>
        view.container
          .querySelector('[role="group"]')
          ?.getAttribute('data-tone'),
      )
      .toBe('success')
    const again = view.container.querySelector(
      'button:not([data-alert-dismiss])',
    )!
    expect(document.activeElement).toBe(again)
    await userEvent.click(view.container.querySelector('[data-alert-dismiss]')!)
    expect(document.activeElement).toBe(again)
    await expect
      .poll(() => view.container.querySelector('[role="group"]'))
      .toBeNull()
    await userEvent.click(button())
    expect(
      view.container.querySelector('[role="group"]')?.getAttribute('data-tone'),
    ).toBe('error')
  })
  test('Variants shows all combinations of action and dismissal', async () => {
    const { AlertVariants } = composeStories(stories)
    const view = await render(<AlertVariants />)
    const rows = [
      ...view.container.querySelectorAll(
        '[data-variant-grid]:last-child [role="group"]',
      ),
    ]
    expect(
      rows.map(row => [
        !!row.querySelector('button:not([data-alert-dismiss])'),
        !!row.querySelector('[data-alert-dismiss]'),
      ]),
    ).toEqual([
      [false, false],
      [false, true],
      [true, false],
      [true, true],
    ])
    await userEvent.click(rows[2]!.querySelector('button')!)
    expect(rows[2]!.getAttribute('data-tone')).toBe('success')
    expect(rows[3]!.getAttribute('data-tone')).toBe('error')
  })

  test('Layout keeps both buttons visible beside truncated text and moves the action below wrapped text', async () => {
    const { AlertLayout } = composeStories(stories)
    const view = await render(<AlertLayout />)
    const rows = [
      ...view.container.querySelectorAll<HTMLElement>('[role="group"]'),
    ]
    expect(rows).toHaveLength(3)
    expect(rows[0]!.offsetWidth).toBe(rows[1]!.offsetWidth)
    expect(rows[2]!.offsetWidth).toBe(280)
    for (const [index, row] of rows.entries()) {
      const text = row.querySelector<HTMLElement>('[data-alert-description]')!
      const retry = row
        .querySelector('button:not([data-alert-dismiss])')!
        .getBoundingClientRect()
      const close = row
        .querySelector('[data-alert-dismiss]')!
        .getBoundingClientRect()
      expect(close.right).toBeLessThanOrEqual(row.getBoundingClientRect().right)
      expect(text.scrollWidth > text.clientWidth).toBe(index === 0)
      if (index === 0) {
        expect(text.getBoundingClientRect().right).toBeLessThan(retry.left)
        expect(retry.right).toBeLessThan(close.left)
      } else {
        expect(text.offsetHeight).toBeGreaterThan(
          rows[0]!.querySelector<HTMLElement>('[data-alert-description]')!
            .offsetHeight,
        )
        expect(retry.top).toBeGreaterThan(text.getBoundingClientRect().bottom)
        expect(close.top).toBeLessThan(text.getBoundingClientRect().top)
      }
    }
  })
  test('Confirmation lets the user keep or discard a draft and repeat the choice', async () => {
    const { AlertConfirmation } = composeStories(stories, {
      initialGlobals: { locale: 'ru' },
    })
    const view = await render(<AlertConfirmation />)
    const buttons = () => [...view.container.querySelectorAll('button')]
    expect(buttons().map(b => b.textContent)).toEqual([
      'Оставить правки',
      'Сбросить правки',
    ])
    expect(view.container.textContent).toContain(
      'без возможности восстановления',
    )
    expect(view.container.querySelector('[data-alert-dismiss]')).toBeNull()
    await userEvent.click(buttons()[0]!)
    expect(view.container.textContent).toContain('Правки остались в черновике')
    await userEvent.click(buttons()[0]!)
    expect(document.activeElement).toBe(buttons()[0])
    await userEvent.keyboard('{Tab}{Enter}')
    expect(view.container.textContent).toContain('Правки сброшены')
  })
  test('ALR3: timeout requests dismissal, the application controls visibility', async () => {
    const hide = vi.fn()
    const view = await render(
      <PublicAlert title="Saved" hideAfter={50} onHide={hide} />,
    )
    await expect.poll(() => hide.mock.calls.length).toBe(1)
    expect(view.container.textContent).toBe('Saved')
    await view.rerender(<PublicAlert title="Saved" shown={false} />)
    await expect.poll(() => view.container.textContent).toBe('')
  })
})
