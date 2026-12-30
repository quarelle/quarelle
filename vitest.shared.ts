import { pausedContrastSuites } from './tools/testing/pausedContrast.ts'
import { publicEntries } from './tools/build/publicEntries.ts'
import { fileURLToPath } from 'node:url'

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import {
  configDefaults,
  defineConfig,
  type TestProjectInlineConfiguration,
} from 'vitest/config'

import {
  MOBILE_SUITE,
  TOUCH_SUITE,
} from './examples/storybook/shared/__tests__/engines.ts'
import { EXPOSE_GC } from './.storybook/collectGarbage.ts'
import { testCommands } from './vitest.commands.ts'

// Tests run in a real browser (Playwright/Chromium) because Quarelle's
// virtualization and performance behaviour depend on real layout and frame
// timing — neither of which jsdom provides. This config is intentionally
// separate from vite.config.ts (the library build) so the dts/lib-mode plugins
// never run under the test bundler.
export const browserBase = defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      ...publicEntries,
    },
  },
  optimizeDeps: {
    // Base UI `Menu` тянет `@base-ui/utils` (fastHooks), а TanStack — свой React
    // через ESM-interop; без пребандла vitest browser mode ломает единый React
    // (`import * as React` → null в useState). Пребандлим, чтобы esbuild собрал их
    // поддеревья с единым React.
    include: [
      '@base-ui/react/menu',
      '@base-ui/react/toolbar',
      '@base-ui/react/popover',
      '@base-ui/react/combobox',
      '@base-ui/react/checkbox',
      '@base-ui/react/radio',
      '@base-ui/react/radio-group',
      '@base-ui/react/select',
      '@mui/material/Alert',
      '@mui/material/Badge',
      '@mui/material/Box',
      '@mui/material/Chip',
      '@mui/material/LinearProgress',
      '@mui/material/Skeleton',
      '@mui/material/Tooltip',
      '@mui/material/Select',
      '@mui/material/Popover',
      '@mui/material/MenuItem',
      '@mui/material/Menu',
      '@mui/material/Dialog',
      '@mui/material/DialogActions',
      '@mui/material/DialogContent',
      '@mui/material/DialogTitle',
      '@mui/material/List',
      '@mui/material/ListItem',
      // Кит поповеров и контролов (ADR 0183) рисует элементы примитивов через `useRender`.
      '@base-ui/react/use-render',
      '@tanstack/react-table',
      '@tanstack/react-store',
      // Помощники историй каталога (ADR 0093): без пребандла Vite перестраивает зависимости
      // посреди прогона, и следующий набор не загружается.
      'storybook/internal/channels',
      'storybook/internal/core-events',
      'storybook/preview-api',
      'storybook/test',
    ],
  },
})

export const localBrowserTests = [
  'libs/**/test/**/*.browser.test.{ts,tsx}',
  'tests/integration/**/*.browser.test.{ts,tsx}',
]

export function browserProject(
  include: string[],
): TestProjectInlineConfiguration {
  return {
    extends: true,
    test: {
      name: 'browser',
      // A full run also starts the touch and Storybook browsers. Keep layout and
      // keyboard tests out of their startup/compilation work, as in Linux CI.
      sequence: { groupOrder: 2 },
      include,
      // Исключаем перф-тесты: они измеряются
      // на PROD-сборке отдельным vitest.perf.config.ts (dev-сборка завышает работу
      // кадра ~2×; бюджеты RAIL сверяются с прод-релизом).
      exclude: [
        ...configDefaults.exclude,
        ...pausedContrastSuites,
        'apps/storybook-grid/stories/__tests__/performance/**',
        // Замер покрытия замедляет снимки памяти до таймаута: утечки ловят обычный прогон и прод.
        ...(process.env.QUARELLE_COVERAGE
          ? [
              '**/guide-*.test.tsx',
              '**/touch-guides.test.tsx',
              '**/__tests__/memory/**',
            ]
          : []),
        // Касания — только в мобильной эмуляции `test:engines` (ADR 0084, CB4).
        MOBILE_SUITE,
        TOUCH_SUITE,
      ],
      setupFiles: ['./vitest.setup.ts'],
      // Файлы гоняются по одному: визуальные тесты сравнивают скриншоты реального
      // layout, а параллельные браузерные вкладки конкурируют за ресурсы и делают
      // рендер/тайминги нестабильными.
      fileParallelism: false,
      browser: {
        enabled: true,
        headless: true,
        // Реальный Chromium headless — визуальные тесты сверяют настоящий рендер.
        provider: playwright({
          launchOptions: {
            channel: 'chromium',
            // Chromium с --hide-scrollbars вычитает gutter из clientWidth,
            // но не учитывает его при ограничении scrollLeft и закреплении.
            ignoreDefaultArgs: ['--hide-scrollbars'],
            args: [EXPOSE_GC],
          },
        }),
        instances: [{ browser: 'chromium' }],
        commands: testCommands,
      },
    },
  }
}

export function catalogGlobals(theme: 'light' | 'dark') {
  return { theme, catalog: theme === 'light', renderOnly: theme === 'dark' }
}

export function storyProjects(app: 'grid' | 'ui') {
  const configDir = 'apps/storybook-' + app + '/.storybook'
  const storybookUrl = 'http://localhost:' + (app === 'grid' ? 6006 : 6007)
  // Каталог визуальных состояний (ADR 0093, VR1–VR2): каждая история — тест в
  // Chromium: рендер и axe в обеих темах, действия в светлой.
  return (['light', 'dark'] as const).map(
    (theme): TestProjectInlineConfiguration => ({
      extends: true,
      plugins: [
        storybookTest({
          configDir,
          storybookUrl,
          initialGlobals: catalogGlobals(theme),
        }),
      ],
      test: {
        name: `storybook-${app}-${theme}`,
        // Each theme drives a real Chromium instance. Run them in turn so
        // pointer gestures and guide transitions have the browser to themselves.
        sequence: {
          groupOrder: (app === 'grid' ? 3 : 5) + Number(theme === 'dark'),
        },
        setupFiles: [
          fileURLToPath(
            new URL('./.storybook/vitest.setup.ts', import.meta.url),
          ),
        ],
        fileParallelism: false,
        browser: {
          enabled: true,
          headless: true,
          commands: testCommands,
          provider: playwright({
            launchOptions: {
              channel: 'chromium',
              args: [EXPOSE_GC],
            },
            // Холст каталога — с уменьшенным движением, как снимки Chromatic (VR16).
            contextOptions: { reducedMotion: 'reduce' },
          }),
          instances: [{ browser: 'chromium' }],
        },
      },
    }),
  )
}
