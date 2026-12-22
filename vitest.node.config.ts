import { publicEntries } from './tools/build/publicEntries.ts'

import { defineProject } from 'vitest/config'

// Конфиг модульных тестов логики (tests/**) — проект `unit` в
// vitest.config.ts, идёт в `npm test`. Отдельно: `npm test -- --project unit`.
export function unitProject(include: string[]) {
  return defineProject({
    resolve: {
      alias: {
        ...publicEntries,
      },
    },
    test: {
      name: 'unit',
      include,
      // Самопроверка perf:compare — настоящие прогоны, `npm run perf:selftest`.
      exclude: ['**/node_modules/**', 'tests/**/*.selftest.test.ts'],
      // node по умолчанию; DOM-тесты реактивности задают happy-dom докблоком
      // `// @vitest-environment happy-dom` пофайлово.
      environment: 'node',
    },
  })
}

export default unitProject([
  'tests/**/*.test.{ts,tsx}',
  'libs/*/**/test/**/*.test.{ts,tsx}',
  '{apps/storybook-*,tools/storybook}/unit/**/*.test.{ts,tsx}',
])
