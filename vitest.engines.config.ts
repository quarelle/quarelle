import { suiteTimings } from './tools/testing/ciTimings.ts'
import { pausedContrastSuites } from './tools/testing/pausedContrast.ts'
import { playwright } from '@vitest/browser-playwright'
import { devices } from 'playwright'
import { configDefaults, defineConfig } from 'vitest/config'

import {
  ENGINE_EXCLUSIONS,
  MOBILE_SUITE,
  TOUCH_SUITE,
} from './examples/storybook/shared/__tests__/engines.ts'
import { browserBase as base, localBrowserTests } from './vitest.shared.ts'
import { testCommands } from './vitest.commands.ts'

// Прогон в движках (ADR 0084): все визуальные наборы в Firefox и WebKit, кроме
// исключений с причиной, и мобильная эмуляция с касаниями. Не барьер — обязателен
// перед публикацией в npm. Запуск: npm run test:engines

const { defaultBrowserType: _iphoneEngine, ...iphone } = devices['iPhone 15']
const { defaultBrowserType: _pixelEngine, ...pixel } = devices['Pixel 7']

const shared = {
  setupFiles: ['./vitest.setup.ts'],
  fileParallelism: false,
}

export default defineConfig({
  ...base,
  // Полный прогон долго держит страницы открытыми. Другой набор не должен
  // обновлять URL предсборки зависимостей под уже открытой страницей.
  cacheDir:
    'node_modules/.vite-engines' +
    (process.env.QUARELLE_ENGINE_PART
      ? '-' + process.env.QUARELLE_ENGINE_PART
      : ''),
  test: {
    ...suiteTimings(process.env.QUARELLE_ENGINE_NAME ?? 'engines'),
    projects: [
      {
        extends: true,
        test: {
          ...shared,
          name: 'engines',
          include: [
            ...localBrowserTests,
            '{apps/storybook-*,tools/storybook}/stories/__tests__/visual/**/*.{test,spec}.{ts,tsx}',
          ],
          exclude: [
            ...configDefaults.exclude,
            ...pausedContrastSuites,
            ...ENGINE_EXCLUSIONS.map(exclusion => exclusion.file),
          ],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'firefox' }, { browser: 'webkit' }],
            commands: testCommands,
          },
        },
      },
      {
        extends: true,
        test: {
          ...shared,
          name: 'mobile',
          include: [MOBILE_SUITE, TOUCH_SUITE],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [
              {
                browser: 'webkit',
                name: 'iphone',
                provider: playwright({ contextOptions: iphone }),
              },
              {
                browser: 'chromium',
                name: 'pixel',
                provider: playwright({ contextOptions: pixel }),
              },
            ],
            commands: testCommands,
          },
        },
      },
    ],
  },
})
