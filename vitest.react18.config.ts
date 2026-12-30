import { suiteTimings } from './tools/testing/ciTimings.ts'
import { pausedContrastSuites } from './tools/testing/pausedContrast.ts'
import { fileURLToPath } from 'node:url'

import { playwright } from '@vitest/browser-playwright'
import { configDefaults, defineConfig } from 'vitest/config'

import { EXPOSE_GC } from './.storybook/collectGarbage.ts'
import {
  MOBILE_SUITE,
  TOUCH_BLINK_SETTINGS,
  TOUCH_SUITE,
} from './examples/storybook/shared/__tests__/engines.ts'
import {
  REACT18_EXCLUSIONS,
  REACT18_ROOT,
  SSR_SUITE,
} from './examples/storybook/shared/__tests__/react18.ts'
import { browserBase as base, localBrowserTests } from './vitest.shared.ts'
import { testCommands } from './vitest.commands.ts'

// React 18 из изолированной фикстуры. В Actions браузерные части идут
// на разных машинах, SSR и touch составляют отдельную часть.
const part = process.env.QUARELLE_REACT18_PART
if (part && !['1', '2', 'aux'].includes(part))
  throw Error('Invalid React 18 part')

const react18 = (name: string) =>
  fileURLToPath(new URL(`./${REACT18_ROOT}/${name}`, import.meta.url))

const excluded = REACT18_EXCLUSIONS.map(exclusion => exclusion.file)

// Проекты идут по очереди (`groupOrder`): страницы разных проектов получают одинаковые
// ключи сессий CDP, и одновременные трассы мешают друг другу.
const shared = {
  setupFiles: ['./vitest.setup.ts', './tools/react18/browserRoot.ts'],
  sequence: { setupFiles: 'list' as const },
  fileParallelism: false,
}

export default defineConfig({
  ...base,
  resolve: {
    alias: [
      ...Object.entries(base.resolve?.alias ?? {}).map(
        ([find, replacement]) => ({
          find,
          replacement: replacement as string,
        }),
      ),
      { find: /^react-dom(?=\/|$)/, replacement: react18('react-dom') },
      { find: /^react(?=\/|$)/, replacement: react18('react') },
    ],
  },
  // Свой кэш пребандла: иначе зависимости, собранные с React 19, попали бы сюда.
  cacheDir: 'node_modules/.vite-react18' + (part ? '-' + part : ''),
  test: {
    ...suiteTimings(part ? 'react18-' + part : 'react18'),
    projects: [
      {
        extends: true as const,
        test: {
          ...shared,
          name: 'react18',
          sequence: { ...shared.sequence, groupOrder: 0 },
          include: [
            'tools/react18/renderer.test.tsx',
            ...localBrowserTests,
            '{apps/storybook-*,tools/storybook}/stories/**/*.{test,spec}.{ts,tsx}',
          ],
          exclude: [
            ...configDefaults.exclude,
            ...pausedContrastSuites,
            'apps/storybook-grid/stories/__tests__/performance/**',
            MOBILE_SUITE,
            TOUCH_SUITE,
            ...excluded,
          ],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              launchOptions: {
                channel: 'chromium',
                // Полоса прокрутки занимает место, как в `browserBase`.
                ignoreDefaultArgs: ['--hide-scrollbars'],
                args: [EXPOSE_GC],
              },
            }),
            instances: [{ browser: 'chromium' as const }],
            commands: testCommands,
          },
        },
      },
      {
        extends: true as const,
        test: {
          // Серверный рендер (EV4, EV6) в node: зависимости проходят через Vite, иначе
          // node подгрузил бы им React 19 из корня мимо алиасов.
          name: 'react18-unit',
          sequence: { groupOrder: 1 },
          include: [SSR_SUITE],
          environment: 'node',
          setupFiles: ['./vitest.react18.setup.ts'],
          server: {
            deps: { inline: [/^(?!.*tools[\\/]react18).*node_modules/] },
          },
        },
      },
      {
        extends: true as const,
        test: {
          ...shared,
          name: 'react18-touch',
          sequence: { ...shared.sequence, groupOrder: 2 },
          include: [TOUCH_SUITE],
          exclude: [...configDefaults.exclude, ...excluded],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              launchOptions: {
                channel: 'chromium',
                args: [TOUCH_BLINK_SETTINGS, EXPOSE_GC],
              },
              contextOptions: { hasTouch: true },
            }),
            instances: [{ browser: 'chromium' as const }],
            commands: testCommands,
          },
        },
      },
    ].filter(
      ({ test }) =>
        !part ||
        (part === 'aux' ? test.name !== 'react18' : test.name === 'react18'),
    ),
  },
})
