import { type ReactNode } from 'react'

import { userEvent } from '@vitest/browser/context'
import { render } from 'vitest-browser-react'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import type { ColorMode } from '@quarelle/core'
import { Tooltip, Skeleton } from '@quarelle/ui'
import { LinearProgress } from '../../../../../libs/grid/rendering/src/controls/LinearProgress'
import { SvgIcon } from '../../../../../libs/grid/rendering/src/icons'
// Компоненты рендерятся без DataGrid — тему подключаем явно.
import '../../../../../libs/ui/theme/src/theme.css'

// LinearProgress использует расширение таблицы. Tooltip открывается самостоятельно.
import '../../../../../libs/grid/rendering/src/gridTheme.css'

const themeClass = (dark: boolean) =>
  dark ? 'data-grid-theme dark' : 'data-grid-theme'

const resolveColor = (token: string, dark: boolean): string => {
  const el = document.createElement('div')
  el.className = themeClass(dark)
  el.style.backgroundColor = `var(${token})`
  document.body.appendChild(el)
  const value = getComputedStyle(el).backgroundColor
  el.remove()
  return value
}

const read = (el: Element, prop: string) =>
  getComputedStyle(el).getPropertyValue(prop).trim()

async function renderThemed(node: ReactNode, dark: boolean) {
  const { container } = await render(
    <div className={themeClass(dark)}>{node}</div>,
  )
  return container
}

let park: HTMLElement | null = null
beforeEach(async () => {
  park = document.createElement('div')
  park.style.cssText =
    'position:fixed;top:0;left:0;width:6px;height:6px;z-index:2147483647'
  document.body.appendChild(park)
  await userEvent.hover(park)
})
afterEach(() => {
  park?.remove()
  park = null
})

const MODES: ColorMode[] = ['light', 'dark']

describe('Theming matrix — loading / tooltip / icons', () => {
  describe.each(MODES)('mode=%s', mode => {
    const dark = mode === 'dark'

    test('TT-33b linear progress bar = --qrl-comp-loader-bar', async () => {
      const c = await renderThemed(<LinearProgress label="Loading" />, dark)
      const bar = c.querySelector('.data-grid__loader-line')!
      expect(read(bar, 'background-color')).toBe(
        resolveColor('--qrl-comp-loader-bar', dark),
      )
    })

    test('TT-34 skeleton bg = --qrl-comp-skeleton-bg', async () => {
      const c = await renderThemed(
        <Skeleton width={80} height={16} className="skel-probe" />,
        dark,
      )
      const skel = c.querySelector('.skel-probe')!
      expect(read(skel, 'background-color')).toBe(
        resolveColor('--qrl-comp-skeleton-bg', dark),
      )
    })

    test('TT-icon SvgIcon inherits control-color via currentColor', async () => {
      const c = await renderThemed(
        <div style={{ color: 'var(--qrl-comp-control-color)' }}>
          <SvgIcon />
        </div>,
        dark,
      )
      const svg = c.querySelector('svg')!
      // fill=currentColor → вычисленный fill = унаследованный цвет контрола.
      expect(read(svg, 'fill')).toBe(
        resolveColor('--qrl-comp-control-color', dark),
      )
    })
  })

  test('UIKB36: TT-tooltip resolves both layers outside the grid', async () => {
    const { getByRole } = await render(
      <Tooltip title="hi">
        <button type="button">trigger</button>
      </Tooltip>,
    )
    await userEvent.hover(getByRole('button').element())
    const findPopup = () =>
      document.querySelector<HTMLElement>('[data-tooltip-popup]')
    await expect.poll(findPopup, { timeout: 5000 }).not.toBeNull()
    const popup = findPopup()!
    expect(popup.matches('.qrl-theme')).toBe(true)
    expect(popup.closest('.data-grid-theme')).toBeNull()
    const positioner = popup.parentElement!.closest<HTMLElement>('.qrl-theme')!
    expect(read(positioner, 'z-index')).toBe('1500')

    const bg = read(popup, 'background-color')
    expect(bg).not.toBe('rgba(0, 0, 0, 0)')
    expect(bg).toBe(resolveColor('--qrl-comp-tooltip-bg', false))
    expect(read(popup, 'color')).toBe(
      resolveColor('--qrl-comp-tooltip-fg', false),
    )
  })

  test('TT-icon-size SvgIcon default size is 24x24', async () => {
    const c = await renderThemed(<SvgIcon />, false)
    const svg = c.querySelector('svg')!
    expect(svg.getAttribute('width')).toBe('24')
    expect(svg.getAttribute('height')).toBe('24')
  })
})
