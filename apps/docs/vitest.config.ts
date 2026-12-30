import { publicEntries } from '../../tools/build/publicEntries.ts'
import { suiteTimings } from '../../tools/testing/ciTimings'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const search = mode === 'header-search'
  return {
    resolve: { alias: publicEntries },
    test: {
      ...suiteTimings(search ? 'header-search' : 'docs'),
      name: search ? 'header-search' : 'apps/docs',
      include: search
        ? ['apps/docs/scripts/header-search.test.mjs']
        : ['apps/docs/tests/**/*.test.ts'],
      ...(search ? { testTimeout: 90_000 } : {}),
      environment: 'node',
    },
  }
})
