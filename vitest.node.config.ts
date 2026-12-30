import { publicEntries } from './tools/build/publicEntries.ts'

import { defineConfig, defineProject } from 'vitest/config'

export function unitProject(
  include: string[],
  name: 'unit' | 'integration' | 'architecture' = 'unit',
) {
  return defineProject({
    resolve: {
      alias: {
        ...publicEntries,
      },
    },
    test: {
      name,
      include,
      // Самопроверка perf:compare — настоящие прогоны, `npm run perf:selftest`.
      exclude: [
        '**/node_modules/**',
        'tests/**/*.selftest.test.ts',
        '**/*.browser.test.{ts,tsx}',
      ],
      // node по умолчанию; DOM-тесты реактивности задают happy-dom докблоком
      // `// @vitest-environment happy-dom` пофайлово.
      environment: 'node',
      setupFiles: ['./tools/testing/nodeEnvironment.setup.ts'],
    },
  })
}

export const nodeProjects = [
  unitProject([
    'libs/*/**/test/**/*.test.{ts,tsx}',
    '{apps/storybook-*,tools/storybook}/unit/**/*.test.{ts,tsx}',
  ]),
  unitProject(['tests/integration/**/*.test.{ts,tsx}'], 'integration'),
  unitProject(['tests/architecture/**/*.test.{ts,tsx}'], 'architecture'),
]

export default defineConfig({ test: { projects: nodeProjects } })
