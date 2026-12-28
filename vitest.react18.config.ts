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
import { browserBase as base } from './vitest.shared.ts'
import { testCommands } from './vitest.commands.ts'

// Прогон на React 18 (ADR 0091, EV1): браузерные наборы `npm test` с React и React DOM
// 18 из `tools/react18` (`npm ci --prefix tools/react18`). Не барьер — обязателен перед
// публикацией в npm. Запуск: npm run test:react18

const react18 = (name: string) =>
  fileURLToPath(new URL(`./${REACT18_ROOT}/${name}`, import.meta.url))

const excluded = REACT18_EXCLUSIONS.map(exclusion => exclusion.file)

// Проекты идут по очереди (`groupOrder`): страницы разных проектов получают одинаковые
// ключи сессий CDP, и одновременные трассы мешают друг другу.
const modes = ['react18', 'react18-legacy'] as const
const shared = (name: (typeof modes)[number]) => ({
  setupFiles: [
    './vitest.setup.ts',
    ...(name === 'react18-legacy' ? ['./tools/react18/legacy.ts'] : []),
  ],
  fileParallelism: false,
})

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
  cacheDir: 'node_modules/.vite-react18',
  test: {
    ...suiteTimings('react18'),
    projects: [
      ...modes.map(name => ({
        extends: true as const,
        test: {
          ...shared(name),
          name,
          sequence: { groupOrder: modes.indexOf(name) },
          include: [
            'tools/react18/renderer.test.tsx',
            '{tests,libs}/**/*.{test,spec}.{ts,tsx}',
            '{apps/storybook-*,tools/storybook}/stories/**/*.{test,spec}.{ts,tsx}',
          ],
          exclude: [
            ...configDefaults.exclude,
            ...pausedContrastSuites,
            'tests/**',
            'libs/**/test/**',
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
      })),
      {
        extends: true,
        test: {
          // Серверный рендер (EV4, EV6) в node: зависимости проходят через Vite, иначе
          // node подгрузил бы им React 19 из корня мимо алиасов.
          name: 'react18-unit',
          sequence: { groupOrder: modes.length },
          include: [SSR_SUITE],
          environment: 'node',
          setupFiles: ['./vitest.react18.setup.ts'],
          server: {
            deps: { inline: [/^(?!.*tools[\\/]react18).*node_modules/] },
          },
        },
      },
      ...modes.map(name => ({
        extends: true as const,
        test: {
          ...shared(name),
          name: name + '-touch',
          sequence: { groupOrder: modes.length + 1 + modes.indexOf(name) },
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
      })),
    ],
  },
})
