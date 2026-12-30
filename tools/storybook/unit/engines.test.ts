/**
 * Прогон в движках (ADR 0084, CB3): все визуальные наборы в Firefox и WebKit, кроме
 * исключений с причиной, с теми же командами, что у Chromium.
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { existsSync } from 'node:fs'
import { matchesGlob } from 'node:path'

import { describe, expect, it } from 'vitest'

import browsersConfig from '../../../vitest.browsers.config'
import { testCommands } from '../../../vitest.commands'
import mainConfig from '../../../vitest.config'
import enginesConfig from '../../../vitest.engines.config'
import {
  ENGINE_EXCLUSIONS,
  MOBILE_SUITE,
  TOUCH_BLINK_SETTINGS,
  TOUCH_SUITE,
} from '../../../examples/storybook/shared/__tests__/engines'

interface ProjectTest {
  name?: string
  include?: string[]
  exclude?: string[]
  browser?: {
    commands?: unknown
    instances?: { browser: string; name?: string }[]
  }
}

const projectsOf = (config: unknown) =>
  (
    (config as { test: { projects: unknown[] } }).test.projects.filter(
      project => typeof project === 'object',
    ) as { test: ProjectTest }[]
  ).map(project => project.test)

const byName = (config: unknown, name: string) =>
  projectsOf(config).find(project => project.name === name)!

describe('Прогон в движках', () => {
  it('routes browser tests at their owner and in integration to Chromium and both engines only', () => {
    const matches = (project: ProjectTest, file: string) =>
      project.include?.some(pattern => matchesGlob(file, pattern)) &&
      !project.exclude?.some(pattern => matchesGlob(file, pattern))
    for (const path of [
      'libs/ui/button/test/focus',
      'tests/integration/nested/focus',
    ]) {
      const file = path + '.browser.test.tsx'
      expect(
        projectsOf(mainConfig)
          .filter(p => matches(p, file))
          .map(p => p.name),
        file,
      ).toEqual(['browser'])
      const engines = byName(enginesConfig, 'engines')
      expect(matches(engines, file), file).toBe(true)
      for (const suffix of ['.dom.test.tsx', '.test.ts']) {
        expect(matches(engines, path + suffix)).toBe(false)
        expect(matches(byName(mainConfig, 'browser'), path + suffix)).toBe(
          false,
        )
      }
    }
  })

  it('CB3: test:engines — все визуальные наборы в Firefox и WebKit, кроме исключений с причиной; команды те же, что у Chromium', () => {
    const chromium = byName(mainConfig, 'browser')
    const engines = byName(enginesConfig, 'engines')
    const mobile = byName(enginesConfig, 'mobile')
    const touch = byName(mainConfig, 'touch')

    for (const project of [chromium, engines, mobile, touch]) {
      expect(project.browser!.commands).toBe(testCommands)
    }
    expect(
      (browsersConfig as { test: ProjectTest }).test.browser!.commands,
    ).toBe(testCommands)

    const worker =
      'apps/storybook-grid/stories/__tests__/visual/export-xlsx-worker.test.ts'
    expect(existsSync(worker)).toBe(true)
    for (const file of [
      worker,
      ...['test.tsx', 'spec.ts', 'spec.tsx'].map(
        ext => 'apps/storybook-ui/stories/__tests__/visual/example.' + ext,
      ),
    ]) {
      expect(
        engines.include!.some(pattern => matchesGlob(file, pattern)),
        file,
      ).toBe(true)
      expect(
        engines.exclude!.some(pattern => matchesGlob(file, pattern)),
        file,
      ).toBe(false)
    }
    expect(engines.browser!.instances!.map(i => i.browser)).toEqual([
      'firefox',
      'webkit',
    ])
    for (const exclusion of ENGINE_EXCLUSIONS) {
      expect(existsSync(exclusion.file), exclusion.file).toBe(true)
      expect(exclusion.reason.trim().length, exclusion.file).toBeGreaterThan(10)
      expect(engines.exclude).toContain(exclusion.file)
    }
    expect(
      engines.exclude!.filter(
        pattern => !ENGINE_EXCLUSIONS.some(e => e.file === pattern),
      ),
    ).not.toContainEqual(expect.stringContaining('visual/'))

    expect(mobile.include).toEqual([MOBILE_SUITE, TOUCH_SUITE])
    expect(mobile.browser!.instances!.map(i => i.name)).toEqual([
      'iphone',
      'pixel',
    ])
    expect(chromium.exclude).toContain(MOBILE_SUITE)

    // Касания (ADR 0086): свой проект Chromium без наведения в `npm test`.
    expect(chromium.exclude).toContain(TOUCH_SUITE)
    expect(touch.include).toEqual([TOUCH_SUITE])
    expect(TOUCH_BLINK_SETTINGS).toMatch(/primaryHoverType=1/)
    expect(TOUCH_BLINK_SETTINGS).toMatch(/primaryPointerType=2/)
  })
})
