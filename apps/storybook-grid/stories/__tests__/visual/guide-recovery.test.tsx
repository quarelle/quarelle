import { composeStories } from '@storybook/react-vite'
import { cleanup, render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { expect, test } from 'vitest'

import * as editing from '../../DataGrid.Cells.Editing.stories'
import * as pagination from '../../DataGrid.DataLoading.ServerRowModel.Pagination.stories'
import * as dragging from '../../DataGrid.Rows.Dragging.stories'
import { FRESH_ATTR } from '../../__mocks__/catalogPlay'
import { GUIDE_FRESH } from '../../demos/guideFocus'
import { parkPointer } from '../../../../../examples/storybook/shared/__tests__/pointer'

// SN40–41 exercise real user changes. SN75–76 cover replay and cancellation.
// These examples also need their own data, editor or held drag after a reset.
const annotations = { initialGlobals: { catalog: true } }
const samples = [
  composeStories(editing, annotations).EditingValue,
  composeStories(pagination, annotations).ServerPaginationPages,
  composeStories(dragging, annotations).RowDraggingMove,
]

for (const Story of samples) {
  test(`SN73: restore each transition in ${Story.id}`, async () => {
    await page.viewport(900, 720)
    await parkPointer()
    const screen = await render(<Story />)
    const canvas = screen.container
    let resets = 0
    const mark = () => {
      resets++
    }
    canvas.addEventListener(GUIDE_FRESH, mark, true)
    document.documentElement.setAttribute(FRESH_ATTR, '')
    try {
      let steps = 0
      let previous: Element | null = null
      await Story.play!({
        globals: { catalog: true },
        canvasElement: canvas,
        step: async (name: string, run: () => Promise<void>) => {
          await run()
          expect(resets, name).toBe(steps)
          const grid = canvas.querySelector('[data-qrl-grid]')
          expect(grid, name).not.toBeNull()
          expect(grid, name).not.toBe(previous)
          previous = grid
          steps++
        },
      } as never)
      const items = canvas.querySelectorAll(
        '[data-testid="guide-steps"] ol > li',
      )
      expect(steps).toBeGreaterThan(1)
      expect(items).toHaveLength(steps)
      expect(items[steps - 1]).toHaveAttribute('aria-current', 'step')
      expect(canvas.querySelector('[data-testid="guide-restore"]')).toBeNull()
    } finally {
      document.documentElement.removeAttribute(FRESH_ATTR)
      canvas.removeEventListener(GUIDE_FRESH, mark, true)
      await cleanup()
    }
  }, 60_000)
}
