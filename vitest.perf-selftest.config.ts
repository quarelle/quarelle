import { defineConfig } from 'vitest/config'

// Самопроверка `perf:compare` (ADR 0099, PF15–PF16): настоящие прогоны перф-кейсов,
// ~20 мин — вне `npm test`. Запуск: `npm run perf:selftest`.
export default defineConfig({
  test: {
    name: 'perf-selftest',
    include: ['tests/**/*.selftest.test.ts'],
    environment: 'node',
    fileParallelism: false,
  },
})
