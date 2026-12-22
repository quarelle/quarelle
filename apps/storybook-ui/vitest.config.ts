import { defineConfig } from 'vitest/config'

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
        'apps/storybook-ui/stories/__tests__/visual/**/*.{test,spec}.{ts,tsx}',
      ]),
      ...storyProjects('ui'),
    ],
  },
})
