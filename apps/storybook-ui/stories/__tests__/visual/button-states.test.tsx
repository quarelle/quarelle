import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import axe from 'axe-core'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test, vi } from 'vitest'
import type { CSSProperties, ReactNode } from 'react'

import '../../../../../libs/ui/theme/src/theme.css'
import { IconButton } from '../../../../../libs/ui/icon-button/src'
import { SvgIcon } from '../../../../../libs/grid/rendering/src/icons'
import {
  AXE_OPTIONS,
  inBothThemes,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'

// Ожидание базовых кнопок (ADR 0055, 0250): поведение — BS1, BS2, BS13,
// BS19; вид спиннера — набор `pending-arc` (ADR 0127). Кнопки рендерятся напрямую
// внутри обёртки темы; состояние читается из ARIA, атрибутов и вычисленных стилей.

const icon = <SvgIcon width={20} height={20} />

const Theme = ({
  children,
  style,
}: {
  children: ReactNode
  style?: CSSProperties
}) => (
  <div className="qrl-theme" style={{ padding: 24, ...style }}>
    {children}
  </div>
)

const button = () => document.querySelector<HTMLButtonElement>('button')!
const spinner = () =>
  button().querySelector<HTMLElement>(':scope > [data-pending-spinner]')

const renderIcon = (props: Parameters<typeof IconButton>[0] = {}) =>
  render(
    <Theme>
      <IconButton aria-label="Load" {...props}>
        {icon}
      </IconButton>
    </Theme>,
  )

describe('Button states: pending', () => {
  test('BS1: pending exposes busy and disabled without losing native focusability', async () => {
    await renderIcon({ pending: true })
    expect(button().getAttribute('aria-busy')).toBe('true')
    expect(button().getAttribute('aria-disabled')).toBe('true')
    expect(button().disabled).toBe(false)
    expect(button().hasAttribute('disabled')).toBe(false)
    button().focus()
    expect(document.activeElement).toBe(button())
  })

  test('BS2: a pending IconButton ignores click, Enter and Space', async () => {
    const onClick = vi.fn()
    const screen = await renderIcon({ pending: true, onClick })
    await userEvent.click(button(), { force: true })
    button().focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).not.toHaveBeenCalled()

    await screen.rerender(
      <Theme>
        <IconButton aria-label="Load" onClick={onClick}>
          {icon}
        </IconButton>
      </Theme>,
    )
    expect(button().getAttribute('aria-disabled')).not.toBe('true')
    await userEvent.click(button())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('BS19: ending pending fades the spinner out with the reveal transition while it keeps running', async () => {
    const screen = await renderIcon({ pending: true })
    expect(spinner()!.dataset.phase).toBe('pending')
    await screen.rerender(
      <Theme>
        <IconButton aria-label="Load">{icon}</IconButton>
      </Theme>,
    )
    expect(button().hasAttribute('aria-busy')).toBe(false)
    expect(button().hasAttribute('data-pending-leaving')).toBe(true)
    // Гаснет: спиннер ещё вращается, прозрачность уходит к нулю переходом проявления.
    expect(spinner()!.dataset.phase).toBe('leaving')
    const running = spinner()!
      .getAnimations({ subtree: true })
      .find(a => (a as CSSAnimation).animationName?.includes('spinnerTurn'))
    expect(running?.playState).toBe('running')
    const reveal = document.createElement('span')
    reveal.style.transition = 'var(--qrl-comp-reveal-transition)'
    button().parentElement!.appendChild(reveal)
    expect(getComputedStyle(spinner()!).transition).toBe(
      getComputedStyle(reveal).transition,
    )
    reveal.remove()
    await expect
      .poll(() =>
        spinner() ? parseFloat(getComputedStyle(spinner()!).opacity) : 0,
      )
      .toBeLessThan(1)
    await expect
      .poll(() => button().hasAttribute('data-pending-leaving'), {
        timeout: 2000,
      })
      .toBe(false)
    expect(spinner()).toBeNull()
  })
})

describe('Button states: accessibility', () => {
  test('BS13: pending and idle buttons pass axe with color-contrast in both themes', async () => {
    const options = {
      ...AXE_OPTIONS,
      rules: {
        ...AXE_OPTIONS.rules,
        'color-contrast': { enabled: contrastChecks },
      },
    }
    await render(
      <Theme>
        <IconButton aria-label="Load" pending>
          {icon}
        </IconButton>
        <IconButton aria-label="Retry">{icon}</IconButton>
      </Theme>,
    )
    const root = button().parentElement!
    await inBothThemes(async () => {
      expect((await axe.run(root, options)).violations).toEqual([])
    })
  })
})
