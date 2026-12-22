/**
 * Кнопка при отказе без красного контура (ADR 0136, FB10): стили кнопок кита и их
 * носителей в гриде не ссылаются на токены красного света — он остаётся только у полосы
 * под шапкой; дуга гаснет в движении.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const root = join(process.cwd(), 'libs')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

/** CSS кнопок: кит, кроме полосы загрузки и темы, и стили кнопок грида и плагинов. */
const BUTTON_CSS = [
  ...readdirSync(join(root, 'ui'), { recursive: true })
    .map(String)
    .filter(
      path =>
        path.endsWith('.css') &&
        !path.includes('LinearProgress') &&
        !path.startsWith('theme'),
    )
    .map(path => `ui/${path}`),
  'plugins/features/pagination/src/Pagination.module.css',
]

describe('Отказ кнопки без красного контура (ADR 0136)', () => {
  it('FB10: стили кнопок кита не ссылаются на --qrl-comp-error-flash-*; единый переход угасания дуги', () => {
    expect(BUTTON_CSS.length).toBeGreaterThan(5)
    for (const path of BUTTON_CSS) {
      expect(read(path), path).not.toMatch(
        /--qrl-comp-error-flash-|data-failure-indicator/,
      )
    }
    const ring = read('ui/ring-states/src/ringStates.module.css')
    expect(ring).not.toMatch(
      /stopping|pending-stop-duration|data-error-indicator/,
    )
    expect(ring).toContain('transition: var(--qrl-comp-reveal-transition)')
    // Красный свет под шапкой остаётся на своих токенах.
    expect(
      read(
        'grid/rendering/src/controls/LinearProgress/LinearProgress.module.css',
      ),
    ).toMatch(/--qrl-comp-error-flash-/)
  })
})
