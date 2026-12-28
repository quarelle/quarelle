/**
 * Прогон на React 18 (ADR 0091, EV1): те же браузерные наборы, что у `pnpm test`, с
 * React 18 из `tools/react18`; исключения — с причиной; серверный рендер — свой проект.
 * Запуск: pnpm exec vitest run --config vitest.node.config.ts
 */
import { existsSync, readFileSync } from 'node:fs'

import { describe, expect, it, vi } from 'vitest'

import mainConfig from '../../../vitest.config'
import react18Config from '../../../vitest.react18.config'
import {
  REACT18_EXCLUSIONS,
  REACT18_ROOT,
  SSR_SUITE,
} from '../../../examples/storybook/shared/__tests__/react18'

// Замер покрытия сокращает только основной набор: состав сверяем для обычного прогона.
vi.hoisted(() => vi.stubEnv('QUARELLE_COVERAGE', ''))

interface LaunchOptions {
  ignoreDefaultArgs?: string[]
}

interface ProjectTest {
  name?: string
  include?: string[]
  exclude?: string[]
  environment?: string
  setupFiles?: string[]
  sequence?: { groupOrder?: number }
  browser?: { provider?: { options?: { launchOptions?: LaunchOptions } } }
}

const projectsOf = (config: unknown) =>
  (
    (config as { test: { projects: unknown[] } }).test.projects.filter(
      project => typeof project === 'object',
    ) as { test: ProjectTest }[]
  ).map(project => project.test)

const byName = (config: unknown, name: string) =>
  projectsOf(config).find(project => project.name === name)!

describe('Прогон на React 18', () => {
  it('EV1: test:react18 — браузерные наборы pnpm test на React 18 из tools/react18, исключения с причиной, серверный рендер в node', () => {
    const browser = byName(mainConfig, 'browser')
    const unit = byName(react18Config, 'react18-unit')
    const renderer = 'tools/react18/renderer.test.tsx'
    expect(existsSync(renderer), renderer).toBe(true)
    for (const mode of ['react18', 'react18-legacy']) {
      const react18 = byName(react18Config, mode)
      const touch = byName(react18Config, mode + '-touch')
      expect(react18.include).toEqual([renderer, ...browser.include!])
      expect(react18.exclude).toEqual([
        ...browser.exclude!,
        ...REACT18_EXCLUSIONS.map(exclusion => exclusion.file),
      ])
      expect(touch.include).toEqual(byName(mainConfig, 'touch').include)
      for (const project of [react18, touch]) {
        expect(project.setupFiles?.includes('./tools/react18/legacy.ts')).toBe(
          mode === 'react18-legacy',
        )
      }
    }
    expect(unit).toMatchObject({ include: [SSR_SUITE], environment: 'node' })

    // Полоса прокрутки занимает место, как в основном наборе.
    const launchOf = (project: ProjectTest) =>
      project.browser!.provider!.options!.launchOptions!
    expect(launchOf(browser).ignoreDefaultArgs).toEqual(['--hide-scrollbars'])
    for (const mode of ['react18', 'react18-legacy']) {
      expect(launchOf(byName(react18Config, mode)).ignoreDefaultArgs).toEqual(
        launchOf(browser).ignoreDefaultArgs,
      )
    }

    // Проекты с одним groupOrder идут одновременно и путают общие трассы CDP.
    const orders = projectsOf(react18Config).map(
      project => project.sequence?.groupOrder ?? 0,
    )
    expect(new Set(orders).size).toBe(orders.length)

    for (const exclusion of REACT18_EXCLUSIONS) {
      expect(existsSync(exclusion.file), exclusion.file).toBe(true)
      expect(exclusion.reason.length, exclusion.file).toBeGreaterThan(10)
    }

    // React и React DOM подменены на 18 из отдельного проекта.
    const aliases = (
      react18Config as {
        resolve: { alias: { find: RegExp | string; replacement: string }[] }
      }
    ).resolve.alias
    for (const name of ['react', 'react-dom']) {
      const alias = aliases.find(
        a => a.find instanceof RegExp && a.find.test(name),
      )!
      expect(alias.replacement.split('\\').join('/')).toContain(
        `${REACT18_ROOT}/${name}`,
      )
    }
    const tools = JSON.parse(
      readFileSync('tools/react18/package.json', 'utf8'),
    ) as { dependencies: Record<string, string> }
    expect(tools.dependencies.react).toMatch(/^18\./)
    expect(tools.dependencies['react-dom']).toMatch(/^18\./)

    const scripts = (
      JSON.parse(readFileSync('package.json', 'utf8')) as {
        scripts: Record<string, string>
      }
    ).scripts
    expect(scripts['test:react18']).toContain(
      'pnpm --dir tools/react18 install --ignore-workspace --frozen-lockfile',
    )
    expect(scripts['test:react18']).toContain('vitest.react18.config.ts')
  })
})
