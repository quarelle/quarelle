import { defineConfig } from 'vitest/config'
import { unitProject } from '../../vitest.node.config.ts'
import {
  browserBase,
  browserProject,
  storyProjects,
} from '../../vitest.shared.ts'

export default defineConfig({
  ...browserBase,
  test: {
    projects: [
      browserProject([
        'apps/storybook-grid/stories/__tests__/visual/**/*.{test,spec}.{ts,tsx}',
      ]),
      unitProject(['apps/storybook-grid/unit/**/*.test.{ts,tsx}']),
      ...storyProjects('grid'),
    ],
  },
})
