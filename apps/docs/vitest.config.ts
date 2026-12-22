import { publicEntries } from '../../tools/build/publicEntries.ts'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: publicEntries },
  test: {
    name: 'apps/docs',
    include: ['apps/docs/tests/**/*.test.ts'],
    environment: 'node',
  },
})
