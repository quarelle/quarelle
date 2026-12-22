import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import { SelectionRequest } from '../../../../../libs/plugins/selection-request/src/SelectionRequest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { afterEach, describe, expect, test } from 'vitest'

import '../../../../../libs/ui/theme/src/theme.css'
import { DATA_GRID_THEME_CLASS } from '../../../../../libs/grid/rendering/src/theme'
import { Checkbox, IconButton, Skeleton, Bubble, Field } from '@quarelle/ui'
import {
  contrast,
  resolveColor,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import {
  BASE_COMBOS,
  applyCombo,
  auditRoots,
  comboLabel,
  resetCombo,
  styleMeasure,
} from '../../../../../examples/storybook/shared/__tests__/visual/contrast-helpers'

// Роли палитры (ADR 0191): кольцо фокуса (PN3), роли с цифрой (PN4), несохранённое (PN5).

const SURFACE = { background: 'var(--qrl-sys-surface)', width: 260 }

/** Стандартная тема shadcn: то, что задаёт обычное приложение. */
const SHADCN = {
  light: {
    '--foreground': 'oklch(0.145 0 0)',
    '--background': 'oklch(1 0 0)',
    '--card': 'oklch(1 0 0)',
    '--ring': 'oklch(0.708 0 0)',
  },
  dark: {
    '--foreground': 'oklch(0.985 0 0)',
    '--background': 'oklch(0.145 0 0)',
    '--card': 'oklch(0.205 0 0)',
    '--ring': 'oklch(0.556 0 0)',
  },
} as const

const settle = () => {
  for (const animation of document.getAnimations()) animation.finish()
}

describe('Роли палитры', () => {
  afterEach(() => resetCombo())

  test('PN3: кольцо фокуса не зависит от --ring приложения и не ниже 3:1 к фону в запасной палитре и в стандартной shadcn, в обеих темах', async () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const vars of [{}, SHADCN[theme]]) {
        const screen = await render(
          <div
            className={`${DATA_GRID_THEME_CLASS}${theme === 'dark' ? ' dark' : ''}`}
            style={{ ...vars, ...SURFACE }}
          >
            {/* Начало Tab: в Firefox после размонтирования прошлого поля Tab уходит из документа. */}
            <button type="button" data-testid="start" />
            <Field aria-label="Search" />
          </div>,
        )
        const root = screen.container.firstElementChild as HTMLElement
        const field = root.querySelector('input')!
        root.querySelector<HTMLElement>('[data-testid="start"]')!.focus()
        await userEvent.tab()
        expect(document.activeElement).toBe(field)
        settle()
        const ring = toRgba(getComputedStyle(field).borderTopColor)
        const surface = toRgba(resolveColor(root, 'var(--qrl-sys-surface)'))
        if (contrastChecks)
          expect(contrast(ring, surface), theme).toBeGreaterThanOrEqual(3)

        root.style.setProperty('--ring', 'rgb(255, 0, 0)')
        settle()
        expect(toRgba(getComputedStyle(field).borderTopColor), theme).toEqual(
          ring,
        )
        await screen.unmount()
      }
    }
  })

  test.skip('PN4: роль с цифрой на заливке держит 4,5:1 к своей цифре, в повышенном контрасте 7:1, в обеих темах', async () => {
    for (const combo of BASE_COMBOS) {
      await applyCombo(combo)
      const screen = await render(
        <div className={DATA_GRID_THEME_CLASS} style={SURFACE}>
          <Bubble tone="active">1</Bubble>
          <Bubble tone="draft">1</Bubble>
          <Bubble tone="error">1</Bubble>
        </div>,
      )
      const { findings, checked } = auditRoots(
        'PN4',
        combo,
        [screen.container],
        styleMeasure,
      )
      expect(checked, comboLabel(combo)).toBeGreaterThanOrEqual(3)
      expect(findings, comboLabel(combo)).toEqual([])
      await screen.unmount()
    }
  })

  test('PN5: роль --qrl-sys-unsaved меняет бабл и новую строку, --warning приложения на них не влияет', async () => {
    const colorsWith = async (vars: Record<string, string>) => {
      const screen = await render(
        <div className={DATA_GRID_THEME_CLASS} style={{ ...vars, ...SURFACE }}>
          <Bubble tone="draft">1</Bubble>
        </div>,
      )
      const root = screen.container.firstElementChild as HTMLElement
      const colors = [
        getComputedStyle(root.querySelector('span')!).backgroundColor,
        resolveColor(root, 'var(--qrl-comp-draft-color)'),
        resolveColor(root, 'var(--qrl-comp-row-new-bg)'),
      ]
      await screen.unmount()
      return colors
    }
    const base = await colorsWith({})
    const own = await colorsWith({ '--qrl-sys-unsaved': 'rgb(10, 120, 200)' })
    expect(own[0]).toBe('rgb(10, 120, 200)')
    expect(own[1]).toBe('rgb(10, 120, 200)')
    expect(own[2]).not.toBe(base[2])
    expect(await colorsWith({ '--warning': 'rgb(0, 255, 0)' })).toEqual(base)
  })
})

test('DCMP30: цвета контролов, фокуса, загрузки, ожидания и ошибки читаются из переопределённой палитры в обеих темах', async () => {
  const tokens = {
    '--qrl-comp-control-border': 'rgb(16, 27, 38)',
    '--qrl-comp-control-active-color': 'rgb(47, 58, 69)',
    '--qrl-comp-checkbox-checked-bg': 'rgb(71, 82, 93)',
    '--qrl-comp-checkbox-check-color': 'rgb(104, 115, 126)',
    '--qrl-comp-focus-ring': 'rgb(137, 148, 159)',
    '--qrl-comp-control-disabled-color': 'rgb(160, 171, 182)',
    '--qrl-comp-skeleton-bg': 'rgb(193, 204, 215)',
    '--qrl-comp-control-error-color': 'rgb(216, 127, 88)',
    '--qrl-comp-pending-spinner-1': 'rgb(93, 184, 155)',
    '--qrl-comp-pending-spinner-2': 'rgb(34, 157, 181)',
    '--qrl-comp-pending-spinner-3': 'rgb(73, 82, 171)',
    '--qrl-comp-pending-spinner-4': 'rgb(126, 67, 151)',
  }
  for (const mode of ['light', 'dark']) {
    const screen = await render(
      <div
        className={`data-grid-theme ${mode}`}
        style={{ ...tokens, ...SURFACE }}
      >
        <button type="button" data-testid="start">
          Start
        </button>
        <Field aria-label="Query" />
        <Field aria-label="Invalid" invalid />
        <Checkbox checked label="Selected" />
        <Checkbox checked={false} label="Hover" />
        <SelectionRequest pending>
          <Checkbox checked={false} disabled label="Saving" />
        </SelectionRequest>
        <IconButton label="Unavailable" disabled>
          <span>×</span>
        </IconButton>
        <IconButton label="Working" aria-busy>
          <span>+</span>
        </IconButton>
        <Skeleton width={40} height={16} />
      </div>,
    )
    const scope = screen.container
    const color = async (
      selector: string,
      property: string,
      token: keyof typeof tokens,
    ) => {
      await expect
        .poll(
          () => {
            const target = scope.querySelector(selector)
            return target && getComputedStyle(target).getPropertyValue(property)
          },
          { message: `${mode} ${selector} ${property}` },
        )
        .toBe(tokens[token])
    }
    await color(
      '[aria-label="Query"]',
      'border-top-color',
      '--qrl-comp-control-border',
    )
    await color(
      '[aria-label="Invalid"]',
      'border-top-color',
      '--qrl-comp-control-error-color',
    )
    await color(
      '[role=checkbox][data-checked]',
      'background-color',
      '--qrl-comp-checkbox-checked-bg',
    )
    await color(
      '[role=checkbox][data-checked] > [aria-hidden=true]',
      'color',
      '--qrl-comp-checkbox-check-color',
    )
    await color(
      '[aria-label="Unavailable"]',
      'color',
      '--qrl-comp-control-disabled-color',
    )
    await color('[data-skeleton]', 'background-color', '--qrl-comp-skeleton-bg')
    const indicator = '[aria-label="Working"] > [data-pending-spinner]'
    const spinner = scope.querySelector<HTMLElement>(indicator)!
    const cycles = spinner
      .getAnimations()
      .filter(a => a instanceof CSSAnimation)
    for (const cycle of cycles) cycle.pause()
    for (const tone of [1, 2, 3, 4] as const) {
      for (const cycle of cycles) {
        const duration = Number(cycle.effect!.getTiming().duration)
        cycle.currentTime = (duration * (tone - 1)) / 4
      }
      await color(
        indicator,
        '--qrl-spinner-tone',
        `--qrl-comp-pending-spinner-${tone}`,
      )
    }
    scope.querySelector<HTMLElement>('[data-testid="start"]')!.focus()
    await userEvent.tab()
    await color(
      '[aria-label="Query"]',
      'border-top-color',
      '--qrl-comp-focus-ring',
    )
    const checkbox = scope.querySelector<HTMLElement>('[aria-label="Hover"]')!
    await userEvent.hover(checkbox)
    await color(
      '[aria-label="Hover"]',
      'border-top-color',
      '--qrl-comp-control-active-color',
    )
    await screen.unmount()
  }
})
