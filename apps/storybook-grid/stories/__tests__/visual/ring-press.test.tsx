import { commands } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'
import type { CSSProperties } from 'react'

import '../../../../../libs/ui/theme/src/theme.css'
import { IconButton } from '../../../../../libs/ui/icon-button/src'
import { SvgIcon } from '../../../../../libs/grid/rendering/src/icons'
import { pendingIndicatorOf } from '../helpers'

// Смена фазы дуги посреди нажатия (ADR 0055, BS18; дуга — ADR 0127). Идёт и в
// `npm run test:browsers`: клик терял Firefox, когда слой состояния появлялся или уходил
// между нажатием и отпусканием.

interface Point {
  x: number
  y: number
}

const mouse = commands as unknown as {
  realMouseDown: (at: Point) => Promise<void>
  realMouseUp: () => Promise<void>
}

const button = () => document.querySelector<HTMLButtonElement>('button')!
const frames = (count: number) =>
  new Promise<void>(resolve => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1))
    step(count)
  })

// Затухание короткое: дуга уходит за несколько кадров.
const SHORT = {
  '--qrl-comp-motion-duration': '30ms',
} as CSSProperties

describe('Дуга кнопки и нажатие', () => {
  test('BS18: смена фазы посреди нажатия клик не теряет — во всех движках; дуга ожидания и её затухание появляются и уходят, не отнимая нажатие', async () => {
    let clicks = 0
    // Ожидание снаружи (`aria-busy`, ADR 0116): дуга есть, нажатия не глушатся.
    const view = (busy: boolean) => (
      <div className="data-grid-theme" style={{ padding: 20, ...SHORT }}>
        <div>
          <IconButton
            aria-label="Load"
            onClick={() => clicks++}
            aria-busy={busy || undefined}
          >
            <SvgIcon width={20} height={20} />
          </IconButton>
        </div>
      </div>
    )
    const screen = await render(view(false))
    const center = () => {
      const box = button().getBoundingClientRect()
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    }

    // Дуга появляется между нажатием и отпусканием, без кадра между ними — как под
    // нагрузкой; затем ожидание завершается.
    const presses = 10
    for (let i = 1; i <= presses; i++) {
      await mouse.realMouseDown(center())
      await screen.rerender(view(true))
      expect(pendingIndicatorOf(button()), `нажатие ${i}`).not.toBeNull()
      await mouse.realMouseUp()
      await screen.rerender(view(false))
      // Дуга уходит: следующее нажатие начинается без неё.
      await expect
        .poll(() => pendingIndicatorOf(button()), { timeout: 2000 })
        .toBeNull()
      await screen.rerender(view(false))
      await frames(2)
    }
    expect(clicks).toBe(presses)

    // Дуга уходит посреди нажатия: нажатие во время затухания, отпускание — после.
    for (let i = presses + 1; i <= presses * 2; i++) {
      await screen.rerender(view(true))
      await screen.rerender(view(false))
      expect(pendingIndicatorOf(button())?.dataset.phase).toBe('leaving')
      await mouse.realMouseDown(center())
      await expect
        .poll(() => pendingIndicatorOf(button()), {
          timeout: 2000,
          interval: 5,
        })
        .toBeNull()
      await mouse.realMouseUp()
      await screen.rerender(view(false))
      await frames(2)
    }
    expect(clicks).toBe(presses * 2)
  })
})
