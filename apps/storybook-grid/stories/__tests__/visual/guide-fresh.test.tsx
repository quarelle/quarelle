import { shardPlan } from '../../../../../tools/testing/shardPlan'
import { cleanup, render } from 'vitest-browser-react'
import { commands, page, server } from 'vitest/browser'
import { describe, expect, test } from 'vitest'

import { loadStories } from '../../../../../examples/storybook/shared/__tests__/visual/contrast-helpers'
import { DemoStory, guideArgs } from '../../demos/DemoStory'
import { FRESH_ATTR, guideNext, until } from '../../__mocks__/catalogPlay'
import { both } from '../storyText.helpers'
import { parkPointer } from '../../../../../examples/storybook/shared/__tests__/pointer'

// Проход гайдов со свежей таблицей (ADR 0117, SN73): каждый гайд проходит свой `play`, но
// перед каждым «Далее» ставится пометка «Таблица изменена». В прежнем режиме шаг сам
// восстанавливает состояние, в атомарном это делает навигатор молчаливым проходом предыдущих
// шагов.

const CHROMIUM_TOUCH = new Set([
  'DataGrid/Columns/Dragging/ColumnDraggingByTouch',
  'DataGrid/Core/Touch/TouchIconHint',
  'DataGrid/Rows/Dragging/RowDraggingByTouch',
])

// Optional list of story filters for isolated reproduction.
const ONLY = import.meta.env.VITE_GUIDE_FRESH_ONLY as string | undefined

const reports = import.meta.env.VITE_QRL_REPORT_DIR
const mode = import.meta.env.VITE_CONTRAST_PART as string | undefined
if (mode && !['1', '2', '3', '4', 'merge'].includes(mode))
  throw new Error(`Unknown guide part: ${mode}`)
const reportPath = (part: number) => `${reports}/fresh-${part}.json`
interface FreshReport {
  run: string
  part: number
  durations: Record<string, number>
  stories: string[]
  failed: Record<string, string>
}

/** Пройти `play` со свежей таблицей перед каждым шагом; текст ошибки или `undefined`. */
const walkFresh = async (run: () => Promise<void>) => {
  let loop: string | undefined
  const onError = (event: ErrorEvent) => {
    if (event.message.includes('ResizeObserver')) loop = event.message
  }
  window.addEventListener('error', onError)
  document.documentElement.setAttribute(FRESH_ATTR, '')
  try {
    await run()
    return loop
  } catch (error) {
    return (
      (error instanceof Error ? error.message || error.name : String(error)) ||
      'Unknown guide failure'
    )
  } finally {
    window.removeEventListener('error', onError)
    document.documentElement.removeAttribute(FRESH_ATTR)
  }
}

// Стенд: шаг 3 без действия держится на прокрутке шага 2 — восстанавливает её только replay.
const SCROLL = 200
const STAND = [
  {
    title: both('Таблица в покое'),
    hint: both('Шаг только показывает таблицу.'),
  },
  {
    title: both('Таблица прокручена'),
    hint: both('Действие прокручивает таблицу.'),
    enter: (root: HTMLElement) => {
      root.querySelector('.data-grid__container')!.scrollTop = SCROLL
    },
  },
  { title: both('Прокрутка на месте'), hint: both('Шаг без действия.') },
]
const scrollTop = () =>
  document.querySelector<HTMLElement>('.data-grid__container')?.scrollTop ?? 0
const playStand = async (canvas: HTMLElement) => {
  await until(() =>
    expect(document.querySelector('.data-grid__body-row')).not.toBeNull(),
  )
  await guideNext(canvas)
  await until(() =>
    expect(Math.abs(scrollTop() - SCROLL)).toBeLessThanOrEqual(1),
  )
  await guideNext(canvas)
  await until(() =>
    expect(Math.abs(scrollTop() - SCROLL)).toBeLessThanOrEqual(1),
  )
}

async function checkStand() {
  // Детектор: прежний режим ловит зависимость от прошлого шага, атомарный восстанавливает её.
  const stand = async (atomicSteps = false) => {
    const screen = await render(
      <DemoStory
        title={both('Стенд свежей таблицы')}
        steps={STAND}
        args={guideArgs(
          { dataCount: 200, height: 320 },
          { colorMode: 'light', locale: 'en' },
        )}
        atomicSteps={atomicSteps}
      />,
    )
    return screen
  }
  let screen = await stand()
  await playStand(screen.container)
  await cleanup()
  screen = await stand()
  expect(await walkFresh(() => playStand(screen.container))).toBeDefined()
  await cleanup()
  screen = await stand(true)
  expect(await walkFresh(() => playStand(screen.container))).toBeUndefined()
  await cleanup()
}

describe('проход гайдов со свежей таблицей (ADR 0117)', () => {
  test('SN73: каждый шаг каждого гайда достижим из свежей таблицы — прежний режим восстанавливает его действием, атомарный молчаливым replay; проход play с пометкой держит проверки', async () => {
    if (!mode || mode === 'merge') await checkStand()
    await page.viewport(900, 720)
    const guides = (await loadStories()).filter(
      ({ path, story, Story }) =>
        Story.parameters.scenario &&
        // Both catalog themes cover direct interactions in the Chromium graph.
        (!mode || !Story.parameters.directInteraction) &&
        !path.includes('.dev.stories') &&
        (server.browser === 'chromium' || !CHROMIUM_TOUCH.has(story)) &&
        (!ONLY ||
          ONLY.split('|').some(token => `${path} ${story}`.includes(token))),
    )
    const failed: Record<string, string> = {}
    const weights = mode
      ? JSON.parse(
          await commands.readFile(import.meta.env.VITE_QRL_TIMING_PROFILE),
        ).guides
      : {}
    const owners = shardPlan(
      guides.map(g => g.Story.id),
      weights,
      4,
    )
    const selection = (part: number) =>
      guides.filter(g => owners.get(g.Story.id) === part)
    const durations: Record<string, number> = {}
    const part = Number(mode)
    const selected = part ? selection(part) : guides
    if (mode === 'merge') {
      const seen: string[] = []
      for (const index of [1, 2, 3, 4]) {
        const report: FreshReport = JSON.parse(
          await commands.readFile(reportPath(index)),
        )
        expect(report.run).toBe(import.meta.env.VITE_QRL_RUN)
        expect(report.part).toBe(index)
        expect(Object.keys(report.durations).sort()).toEqual(
          [...report.stories].sort(),
        )
        expect(report.stories).toEqual(
          selection(index).map(({ Story }) => Story.id),
        )
        seen.push(...report.stories)
        Object.assign(failed, report.failed)
      }
      expect(new Set(seen).size).toBe(guides.length)
    }
    const walked: string[] = []
    const names: Record<string, string> = {}
    const checkpoint = async (current?: string) => {
      if (part)
        await commands.writeFile(
          reportPath(part),
          JSON.stringify({
            run: import.meta.env.VITE_QRL_RUN,
            part,
            durations,
            stories: walked,
            failed,
            names,
            current,
          }),
        )
    }
    for (const { story, Story } of mode === 'merge' ? [] : selected) {
      // eslint-disable-next-line no-console -- локализация зависшего обхода
      console.log('SN73_STORY', story)
      names[Story.id] = story
      await checkpoint(Story.id)
      const start = performance.now()
      await parkPointer()
      const guide = await render(<Story />)
      let current = ''
      const error = await walkFresh(() =>
        Story.play!({
          canvasElement: guide.container,
          step: async (name: string, play: () => Promise<void>) => {
            current = name
            await play()
          },
        } as never),
      )
      await cleanup()
      await until(() =>
        expect(document.querySelector('[role="menu"]')).toBeNull(),
      )
      if (error !== undefined) failed[story] = `«${current}»: ${error}`
      durations[Story.id] = Math.max(1, Math.round(performance.now() - start))
      walked.push(Story.id)
    }
    await checkpoint()
    // eslint-disable-next-line no-console -- диагностика шагов
    console.log(JSON.stringify(failed, null, 2))
    expect(guides.length).toBeGreaterThan(0)
    expect(failed, JSON.stringify(failed)).toEqual({})
  }, 10_800_000)
})
