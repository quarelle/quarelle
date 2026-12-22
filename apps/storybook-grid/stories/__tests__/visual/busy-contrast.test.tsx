import { afterEach, expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button, IconButton, SelectTrigger } from '@quarelle/ui'
import { parkPointer } from '../../../../../examples/storybook/shared/__tests__/pointer'
import { pendingIndicatorOf } from '../helpers'
import { spinnerContrast } from './spinner-contrast'
import { snapshot } from './tree-lines-helpers'
import {
  applyCombo,
  auditRoots,
  BASE_COMBOS,
  comboLabel,
  finishTransitions,
  frame,
  resetCombo,
  styleMeasure,
} from '../../../../../examples/storybook/shared/__tests__/visual/contrast-helpers'
import '../../../../../libs/ui/theme/src/theme.css'

afterEach(resetCombo)

test('CX23: busy alone keeps low contrast actions in the audit', async () => {
  const view = await render(
    <div style={{ color: 'white', background: 'white' }}>
      <button aria-busy style={{ color: 'inherit', background: 'inherit' }}>
        Save
      </button>
      <span role="button" aria-label="Edit" aria-busy>
        Edit
      </span>
      <button aria-busy disabled>
        Disabled
      </button>
      <span role="button" aria-busy aria-disabled>
        Unavailable
      </span>
      <Button pending>Sending</Button>
      <Button aria-busy>Hidden</Button>
    </div>,
  )
  await parkPointer()
  const result = auditRoots(
    'busy',
    BASE_COMBOS[0]!,
    [view.container],
    styleMeasure,
  )
  expect(result.checked).toBe(2)
  expect(result.findings).toHaveLength(2)
})

for (const combo of BASE_COMBOS) {
  test(`CX24: spinner, hover and keyboard focus · ${comboLabel(combo)}`, async () => {
    await parkPointer()
    const view = await render(
      <div
        className="data-grid-theme"
        style={{
          color: 'var(--qrl-comp-fg)',
          backgroundColor: 'var(--qrl-comp-row-bg)',
        }}
      >
        <span>
          <Button aria-busy>Save</Button>
        </span>
        <span>
          <IconButton aria-busy aria-label="Add">
            <svg width="16" height="16" stroke="currentColor">
              <path d="M8 1v14M1 8h14" />
            </svg>
          </IconButton>
        </span>
        <span>
          <SelectTrigger aria-busy>Size</SelectTrigger>
        </span>
      </div>,
    )
    await applyCombo(combo)
    const buttons = [...view.container.querySelectorAll('button')]
    expect(buttons).toHaveLength(3)
    const audit = (button: HTMLElement, state: string, count: number) => {
      const { checked, findings } = auditRoots(
        state,
        combo,
        [button.parentElement!],
        styleMeasure,
      )
      expect(checked, state).toBe(count)
      expect(findings).toEqual([])
    }
    for (const tone of [1, 2, 3, 4]) {
      for (const button of buttons) {
        const spinner = pendingIndicatorOf(button)!
        expect(getComputedStyle(spinner).opacity).toBe('1')
        spinner.style.animation = 'none'
        spinner.style.setProperty(
          '--qrl-spinner-tone',
          `var(--qrl-comp-pending-spinner-${tone})`,
        )
      }
      const shot = await snapshot()
      for (const button of buttons) {
        const { best, fill } = spinnerContrast(shot, button, button)
        expect(best, `tone ${tone} on ${fill}`).toBeGreaterThanOrEqual(3)
      }
    }
    const select = buttons[2]
    for (const button of buttons) {
      const spinner = pendingIndicatorOf(button)!
      audit(button, 'rest', button === select ? 1 : 0)
      await userEvent.hover(button)
      await frame()
      finishTransitions()
      expect(getComputedStyle(spinner).opacity).toBe('0')
      audit(button, 'hover', button === select ? 2 : 1)
    }
    await parkPointer()
    for (const button of buttons) {
      await userEvent.keyboard('{Tab}')
      expect(button.matches(':focus-visible')).toBe(true)
      await frame()
      finishTransitions()
      expect(getComputedStyle(pendingIndicatorOf(button)!).opacity).toBe('0')
      audit(button, 'focus', button === select ? 2 : 1)
    }
  })
}
