import { type ReactNode } from 'react'

import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import type { ColorMode } from '@quarelle/core'
import { DragHandler } from '../../../../../libs/plugins/dnd/src/DragHandler'
import { ResizeHeadersGrid } from './columns-fixtures'
import { wideViewport } from '../helpers'
import { renderHeaderButtons } from './header-buttons-helpers'
// Контролы рендерятся без DataGrid — тему подключаем явно (иначе токены не заданы).
import '../../../../../libs/ui/theme/src/theme.css'

// Матрица темизации, этап 3 — контролы шапки: сортировка/пиннинг/группировка
// (base/active/hover) в гриде, ресайз и drag отдельно.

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

const noop = () => {}
const MODES: ColorMode[] = ['light', 'dark']

describe('Theming matrix — header controls', () => {
  describe.each(MODES)('mode=%s', mode => {
    const dark = mode === 'dark'

    test('TT-16 sort button base color = --qrl-comp-control-color', async () => {
      const grid = await renderHeaderButtons(mode)
      expect(read(grid.button('sort'), 'color')).toBe(
        resolveColor('--qrl-comp-control-color', dark),
      )
    })

    test('TT-17 sort button sorted color = --qrl-comp-control-active-color', async () => {
      const grid = await renderHeaderButtons(mode)
      await grid.activate('sort')
      await expect
        .poll(() => read(grid.button('sort'), 'color'))
        .toBe(resolveColor('--qrl-comp-control-active-color', dark))
    })

    test('TT-18 sort button sorted hover bg = --qrl-comp-control-active-hover-bg', async () => {
      const grid = await renderHeaderButtons(mode)
      await grid.activate('sort')
      await userEvent.hover(grid.button('sort'))
      await expect
        .poll(() => read(grid.button('sort'), 'background-color'), {
          timeout: 5000,
          interval: 100,
        })
        .toBe(resolveColor('--qrl-comp-control-active-hover-bg', dark))
    })

    test('TT-19p pin button pinned color = --qrl-comp-control-active-color', async () => {
      await wideViewport()
      const grid = await renderHeaderButtons(mode)
      await grid.activate('pin')
      await expect
        .poll(() => read(grid.button('pin'), 'color'))
        .toBe(resolveColor('--qrl-comp-control-active-color', dark))
    })

    test('TT-19g group button active color = --qrl-comp-control-active-color', async () => {
      const grid = await renderHeaderButtons(mode)
      await grid.activate('group')
      await expect
        .poll(() => read(grid.button('group'), 'color'))
        .toBe(resolveColor('--qrl-comp-control-active-color', dark))
    })

    // --- DragHandler -----------------------------------------------------------
    test('TT-20 drag handler base color = --qrl-comp-control-color', async () => {
      const c = await renderThemed(
        <DragHandler id="c" type="column" onClick={noop} />,
        dark,
      )
      const el = c.querySelector('.drag__handler--column')!
      expect(read(el, 'color')).toBe(
        resolveColor('--qrl-comp-control-color', dark),
      )
    })

    test('TT-20d drag handler disabled color = --qrl-comp-control-disabled-color', async () => {
      const c = await renderThemed(
        <DragHandler id="c" type="column" disabled onClick={noop} />,
        dark,
      )
      const el = c.querySelector('.drag__handler--column')!
      expect(read(el, 'color')).toBe(
        resolveColor('--qrl-comp-control-disabled-color', dark),
      )
    })

    // --- ResizeHandler ---------------------------------------------------------
    test('TT-21 resize handler base color = --qrl-comp-control-color', async () => {
      const { container } = await render(<ResizeHeadersGrid colorMode={mode} />)
      const wrapper = container.querySelector(
        '.data-grid__head-cell[data-column-id="name"] .resize__handler--column',
      )!
      expect(read(wrapper, 'color')).toBe(
        resolveColor('--qrl-comp-control-color', dark),
      )
    })
  })
})
