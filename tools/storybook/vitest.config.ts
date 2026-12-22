import { defineConfig } from 'vitest/config'
import { unitProject } from '../../vitest.node.config.ts'
import { browserBase, browserProject } from '../../vitest.shared.ts'

export default defineConfig({
  ...browserBase,
  test: {
    projects: [
      browserProject([
        'tools/storybook/stories/__tests__/visual/**/*.{test,spec}.{ts,tsx}',
      ]),
      unitProject(['tools/storybook/unit/**/*.test.{ts,tsx}']),
    ],
  },
})
