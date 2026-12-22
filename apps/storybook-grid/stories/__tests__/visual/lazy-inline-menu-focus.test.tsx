import { afterEach, expect, test } from 'vitest'

import { revealCellButtons } from '../helpers'
import { headCellById, renderColumnPinning } from './column-pinning-helpers'
import { MODULE, holdModule, releaseModule } from './lazy-helpers'

// В отдельном документе, чтобы открытие меню заголовка не прогрело общий модуль.
afterEach(() => releaseModule(MODULE.menus))

test('LZ26: фокус на кнопке закрепления переживает загрузку общего модуля меню', async () => {
  await holdModule(MODULE.menus)
  const container = await renderColumnPinning()
  const cell = () => headCellById(container, 'firstName')
  const pin = () => cell().querySelector<HTMLElement>('.column-pin__button')!
  await revealCellButtons(cell())
  const placeholder = pin()
  placeholder.focus()
  expect(document.activeElement).toBe(placeholder)
  await releaseModule(MODULE.menus)
  await expect.poll(() => pin() !== placeholder).toBe(true)
  await expect.poll(() => document.activeElement).toBe(pin())
})
