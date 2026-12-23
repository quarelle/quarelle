import { userEvent } from 'vitest/browser'
import { afterEach, describe, expect, test } from 'vitest'

import { renderGrid } from '../helpers'
import { tableLabels } from '../labels'
import { waitForGrid } from './core-helpers'
import {
  MODULE,
  settingsButton,
  exportButton,
  holdModule,
  releaseModule,
  renderToolbarGrid,
} from './lazy-helpers'

// Фокус клавиатуры на заглушке переживает приход её модуля (ADR 0061, LZ25): кнопки тулбара,
// кебаб заголовка. Отдельный файл: модуль грузится один раз на
// документ.

afterEach(async () => {
  for (const module of [MODULE.settings, MODULE.export, MODULE.menus])
    await releaseModule(module)
})

const isTrigger = (el: HTMLElement) =>
  el.hasAttribute('data-base-ui-click-trigger')

/** Фокус на заглушке, модуль приходит: фокус — на сменившем её элементе. */
const keepsFocus = async (
  module: string,
  target: () => HTMLElement,
  focus: () => Promise<void>,
) => {
  const placeholder = target()
  await focus()
  expect(document.activeElement).toBe(placeholder)
  await releaseModule(module)
  await expect.poll(() => target() !== placeholder).toBe(true)
  await expect.poll(() => document.activeElement).toBe(target())
}

describe('Ленивые поповеры — фокус', () => {
  test('LZ25: фокус клавиатуры на заглушке кнопки тулбара, кебаба заголовка остаётся на ней после загрузки модуля; стрелки тулбара ходят от неё; ушедший фокус не возвращается', async () => {
    // Тулбар: стрелкой с «Колонок» — на заглушку «Экспорта».
    await holdModule(MODULE.settings)
    await holdModule(MODULE.export)
    const toolbar = await renderToolbarGrid()
    expect(isTrigger(exportButton())).toBe(false)
    settingsButton().focus()
    await keepsFocus(MODULE.export, exportButton, () =>
      userEvent.keyboard('{ArrowRight}'),
    )
    expect(isTrigger(exportButton())).toBe(true)
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(settingsButton())

    // Заглушка, ушедшая без фокуса, его не забирает.
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(exportButton())
    await releaseModule(MODULE.settings)
    await expect.poll(() => isTrigger(settingsButton())).toBe(true)
    expect(document.activeElement).toBe(exportButton())
    await toolbar.unmount()

    // Кебаб заголовка: фокус и начинает загрузку модуля.
    await holdModule(MODULE.menus)
    const grid = renderGrid({
      columnCount: 4,
      dataCount: 5,
      enableColumnSorting: true,
      enableHeaderActionMenu: true,
      headerActionMenuMode: 'always',
    })
    await waitForGrid()
    const kebab = () =>
      document.querySelector<HTMLElement>(
        `.data-grid__head-cell[data-column-id] [aria-label="${tableLabels.headerMenu}"]`,
      )!
    // Enter can arrive as soon as the replacement is visible, before the next frame.
    const placeholder = kebab()
    let activeAtReplacement: Element | null = null
    const observer = new MutationObserver(() => {
      if (kebab() && kebab() !== placeholder) {
        activeAtReplacement = document.activeElement
        observer.disconnect()
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })
    try {
      await keepsFocus(MODULE.menus, kebab, async () => kebab().focus())
      expect(activeAtReplacement).toBe(kebab())
    } finally {
      observer.disconnect()
    }
    await (await grid).unmount()
  })
})
