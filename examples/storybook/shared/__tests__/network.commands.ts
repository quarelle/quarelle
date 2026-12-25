import type { BrowserCommand } from 'vitest/node'
import type { Frame, Page, Route } from 'playwright'

// Задержка и отказ загрузки модуля (ADR 0061, §6): перехват запроса Playwright по
// части адреса. `hold` держит запрос до `releaseModule`, `fail` обрывает каждый,
// в том числе удержанные.

type Mode = 'hold' | 'fail' | 'pass'

interface Held {
  route: Route
  done: () => void
}

interface Interception {
  mode: Mode
  held: Held[]
  matches: (url: URL) => boolean
  handler: (route: Route) => Promise<void> | void
}

// Свой список на страницу: движки идут параллельно, и общий список отдал бы перехват
// одного движка другому.
const pages = new WeakMap<Page, Map<string, Interception>>()
const interceptedOn = (page: Page) => {
  let intercepted = pages.get(page)
  if (!intercepted) pages.set(page, (intercepted = new Map()))
  return intercepted
}

const PROBE = '/__interception-probe'

/**
 * Браузер подтверждает включение перехвата раньше, чем занятая страница его применит:
 * запрос, начатый в этот момент, проходит мимо. Ждём, пока перехватится пробный запрос.
 */
const waitForInterception = async (page: Page, frame: Frame) => {
  let intercepted = false
  await page.route(
    url => url.pathname === PROBE,
    route => {
      intercepted = true
      return route.fulfill({ status: 204 })
    },
  )
  for (let attempt = 0; !intercepted; attempt++) {
    if (attempt === 100) throw new Error('Request interception did not start')
    await frame.evaluate(url => fetch(url).then(() => undefined), PROBE)
  }
}

export const routeModule: BrowserCommand<
  [pattern: string, mode: Exclude<Mode, 'pass'>]
> = async ({ page, frame }, pattern, mode) => {
  const intercepted = interceptedOn(page)
  if (!intercepted.size) await waitForInterception(page, await frame())
  const current = intercepted.get(pattern)
  if (current) {
    current.mode = mode
    // Переключение в `fail` обрывает и уже удержанные запросы.
    if (mode === 'fail') {
      for (const { route, done } of current.held.splice(0)) {
        await route.abort()
        done()
      }
    }
    return
  }
  const interception: Interception = {
    mode,
    held: [],
    matches: url => url.pathname.includes(pattern),
    // Запрос держится, пока обработчик не завершён: Playwright не отдаёт его другим.
    handler: route =>
      interception.mode === 'hold'
        ? new Promise<void>(done => interception.held.push({ route, done }))
        : interception.mode === 'fail'
          ? route.abort()
          : route.fallback(),
  }
  intercepted.set(pattern, interception)
  await page.route(interception.matches, interception.handler)
}

/**
 * Пропустить удержанные и будущие запросы модуля. Перехват остаётся: `page.unroute`
 * выключает его в браузере, и запрос, начатый в этот момент, остаётся без ответа.
 */
export const releaseModule: BrowserCommand<[pattern: string]> = async (
  { page },
  pattern,
) => {
  const interception = interceptedOn(page).get(pattern)
  if (!interception) return
  interception.mode = 'pass'
  for (const { route, done } of interception.held.splice(0)) {
    await route.fallback()
    done()
  }
}

/** Сколько запросов модуля сейчас удержано. */
export const heldModuleRequests: BrowserCommand<[pattern: string]> = async (
  { page },
  pattern,
) => interceptedOn(page).get(pattern)?.held.length ?? 0
