import { defineConfig } from '@playwright/test'
import { resolve } from 'node:path'

const url = process.env.QUARELLE_E2E_URL
const directory = resolve(
  import.meta.dirname,
  '../../tmp/grid-e2e',
  process.env.QUARELLE_E2E_MODE || 'local',
)
export default defineConfig({
  testDir: './e2e',
  outputDir: resolve(directory, 'attachments'),
  forbidOnly: true,
  workers: 1,
  reporter: [
    ['line'],
    ['./coverageReporter.ts'],
    ['json', { outputFile: resolve(directory, 'results.json') }],
    ['html', { outputFolder: resolve(directory, 'html'), open: 'never' }],
  ],
  use: {
    baseURL: url || 'http://127.0.0.1:4197',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: url
    ? undefined
    : {
        command:
          'node ../../tests/consumers/check-workspace-packages.mjs --local --serve',
        url: 'http://127.0.0.1:4197',
        timeout: 240_000,
        gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
      },
})
