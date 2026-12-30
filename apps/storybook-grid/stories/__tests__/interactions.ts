import { commands, page, server, userEvent } from 'vitest/browser'
import { expect, onTestFinished } from 'vitest'

/** Пауза между нажатием и отпусканием кнопки мыши у человека, мс. */
export const HUMAN_PRESS_MS = 100

/**
 * Клик в темпе человека: настоящий клик Playwright, кнопку отпускают через
 * `HUMAN_PRESS_MS` после нажатия — не в той же задаче, что `mousedown`.
 * Мгновенный `userEvent.click` гонки фокуса между нажатием и `click` не ловит
 * (ADR 0021, KN30).
 */
export const humanClick = (element: Element) =>
  userEvent.click(element, { delay: HUMAN_PRESS_MS })

/**
 * Окно страницы шириной 1600px до конца теста: все колонки истории — в видимой области. Окно
 * колонок в покое держит видимое и запас (ADR 0202, §1а) — колонка за краем экрана не смонтирована.
 */
export const wideViewport = async () => {
  const viewport = { width: innerWidth, height: innerHeight }
  await page.viewport(1600, viewport.height)
  onTestFinished(() => page.viewport(viewport.width, viewport.height))
}

/**
 * Фокус настоящим Tab: Firefox и WebKit не дают `:focus-visible` фокусу из скрипта после
 * мыши. Опорная кнопка перед целью живёт только на время нажатия.
 */
export const tabInto = async (target: HTMLElement) => {
  const anchor = document.createElement('button')
  anchor.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  target.before(anchor)
  anchor.focus()
  await userEvent.keyboard('{Tab}')
  anchor.remove()
}

/** Точка в центре элемента, когда он перестал двигаться: поповер ещё едет, тулбар догружается. */
export const settledCenter = async (element: () => HTMLElement) => {
  let previous = ''
  await expect
    .poll(() => {
      const box = element().getBoundingClientRect()
      const now = `${box.left},${box.top},${box.width},${box.height}`
      const same = now === previous
      previous = now
      return same
    })
    .toBe(true)
  const box = element().getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

/**
 * Дуга ожидания и отказа кнопки кита (ADR 0127): слой SVG последним ребёнком кнопки,
 * фаза — `data-phase` (`pending`, `leaving`, `error`, `off`); без дуги — `null`.
 */
export const pendingIndicatorOf = (button: Element) =>
  button.querySelector<HTMLElement>(':scope > [data-pending-spinner]')

/**
 * Отметка отказа на кнопке видна (ADR 0127, ADR 0136): точка показана, ожидание кончилось.
 * Кнопка без отметки — `false`.
 */
export const failureShownOn = (button: Element | null | undefined) =>
  button
    ?.querySelector<HTMLElement>('[data-failure-indicator]')
    ?.getAttribute('data-shown') === 'true'

/**
 * Слой состояния строки (ADR 0126): наведение и выбор ложатся поверх её фона, а
 * `background-color` строки — всегда фон чётной или нечётной строки. Закреплённые
 * ячейки наследуют слой.
 */
export const rowState = (element: Element) =>
  getComputedStyle(element).getPropertyValue('--qrl-row-state').trim()

/**
 * Навести указатель на элемент. Вне Chromium и при `real` — настоящим движением в центр:
 * поиск по подписи неоднозначен, если её часть есть и в других именах.
 */
export const pointTo = async (element: Element, real = false) => {
  if (!real && server.browser === 'chromium') {
    await userEvent.hover(element)
    return
  }
  element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  const box = element.getBoundingClientRect()
  const center = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  // Несколько шагов внутри элемента: меню Base UI подсвечивает пункт по движению указателя.
  const start = { x: box.left + Math.min(4, box.width / 4), y: center.y }
  await (
    commands as unknown as {
      realMouseMove: (
        from: { x: number; y: number },
        to: { x: number; y: number },
        steps?: number,
      ) => Promise<void>
    }
  ).realMouseMove(start, center, 3)
}

/**
 * Навести на ячейку и дождаться, пока её скрытые кнопки доедут до своей ширины
 * (ADR 0076): клик по кнопке посреди раскрытия уходит мимо. Бесконечные анимации
 * (кольцо ожидания) не ждём.
 */
export const revealCellButtons = async (cell: Element, real = false) => {
  await pointTo(cell, real)
  await new Promise(resolve => requestAnimationFrame(resolve))
  await Promise.all(
    cell
      .getAnimations({ subtree: true })
      .filter(
        animation => animation.effect?.getTiming().iterations !== Infinity,
      )
      .map(animation => animation.finished.catch(() => undefined)),
  )
}

/**
 * Дождаться конца движения строк (ADR 0107): Playwright наводит и кликает по
 * неподвижной цели, а по едущей строке повторяет действие с прокруткой к краю.
 */
export const settleRowMotion = async (root: ParentNode = document) => {
  await new Promise(resolve => requestAnimationFrame(resolve))
  const body = root.querySelector('.data-grid__body')
  await Promise.all(
    (body?.getAnimations({ subtree: true }) ?? [])
      .filter(
        animation => animation.effect?.getTiming().iterations !== Infinity,
      )
      .map(animation => animation.finished.catch(() => undefined)),
  )
}
