import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'
import { composeStories } from '@storybook/react-vite'

import * as pagination from '../../DataGrid.Panels.Pagination.stories'
import * as toolbar from '../../DataGrid.Panels.Toolbar.stories'

// Контролы панелей на целых пикселях (ADR 0035, TB21; ADR 0038, SB16).

const { ToolbarPlayground } = composeStories(toolbar)
const { PaginationPlayground } = composeStories(pagination)

/** Отступ каждого контрола от верха и низа панели. */
const insets = (bar: Element) => {
  const box = bar.getBoundingClientRect()
  const shown = [
    ...bar.querySelectorAll('button, input:not([aria-hidden="true"])'),
  ].filter(
    // Скрытый вид пейджера: номера страниц в узкой панели (ADR 0192).
    el => el.getClientRects().length > 0,
  )
  return shown.map(el => {
    const r = el.getBoundingClientRect()
    return [r.top - box.top, box.bottom - r.bottom]
  })
}

/** Отступы — целые и равные сверху и снизу. */
async function expectAlignedControls(selector: string) {
  await expect
    .poll(() => document.querySelector(selector + ' button'))
    .toBeTruthy()
  const offsets = insets(document.querySelector(selector)!)
  expect(offsets.length).toBeGreaterThan(1)
  expect(
    offsets.filter(([top, bottom]) => !Number.isInteger(top) || top !== bottom),
  ).toEqual([])
}

describe('Контролы панелей на целых пикселях', () => {
  test('TB21: контролы тулбара — на целых пикселях, на равном расстоянии от верха и низа: разделитель уравновешен полем', async () => {
    const view = await render(<ToolbarPlayground />)
    await expectAlignedControls('[role="toolbar"]')
    await view.unmount()
  })

  test('SB16: контролы нижней панели — на целых пикселях, на равном расстоянии от верха и низа: разделитель уравновешен полем', async () => {
    const view = await render(<PaginationPlayground />)
    await expectAlignedControls('[data-status-bar-layout]')
    await view.unmount()
  })
})
