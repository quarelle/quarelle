import { nodeProjects } from './vitest.node.config.ts'
import { TimedSequencer, timingReporter } from './tools/testing/ciTimings.ts'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

import {
  TOUCH_BLINK_SETTINGS,
  TOUCH_SUITE,
} from './examples/storybook/shared/__tests__/engines.ts'
import { EXPOSE_GC } from './.storybook/collectGarbage.ts'
import { testCommands } from './vitest.commands.ts'
import {
  browserBase,
  browserProject,
  localBrowserTests,
  storyProjects,
} from './vitest.shared.ts'

// Aggregate entry for existing CI shards, including memory and touch suites.
export default defineConfig({
  ...browserBase,
  ...(process.env.QUARELLE_VITE_CACHE
    ? { cacheDir: process.env.QUARELLE_VITE_CACHE }
    : {}),
  test: {
    ...(process.env.QUARELLE_TIMING_OUTPUT
      ? {
          reporters: [
            'default' as const,
            timingReporter(process.env.QUARELLE_TIMING_OUTPUT),
          ],
          sequence: { sequencer: TimedSequencer },
        }
      : {}),
    projects: [
      browserProject([
        ...localBrowserTests,
        '{apps/storybook-*,tools/storybook}/stories/**/*.{test,spec}.{ts,tsx}',
      ]),
      {
        extends: true,
        test: {
          // Экран с касаниями в Chromium (ADR 0086): без наведения, грубый указатель.
          name: 'touch',
          sequence: { groupOrder: 1 },
          include: [TOUCH_SUITE],
          setupFiles: ['./vitest.setup.ts'],
          fileParallelism: false,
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
            instances: [{ browser: 'chromium' }],
            commands: testCommands,
          },
        },
      },
      ...storyProjects('grid'),
      ...storyProjects('ui'),
      ...nodeProjects,
    ],
  },
})
