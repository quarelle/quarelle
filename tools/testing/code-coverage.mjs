import { spawnSync } from 'node:child_process'

const groups = {
  unit: ['--project=unit', '--maxWorkers=1', '--testTimeout=30000'],
  integration: ['--project=integration', '--maxWorkers=2'],
  browser: ['--project=browser (chromium)', '--maxWorkers=2'],
}
const group = process.argv[2]
if (!Object.hasOwn(groups, group))
  throw Error('Expected unit, integration or browser')
const { status, error } = spawnSync(
  process.execPath,
  [
    'node_modules/vitest/vitest.mjs',
    'run',
    ...groups[group],
    '--coverage.enabled',
    '--coverage.provider=v8',
    '--coverage.include=libs/**/src/**/*.{ts,tsx}',
    '--coverage.include=packages/*/src/**/*.{ts,tsx}',
    '--coverage.reporter=json-summary',
    '--coverage.reporter=json',
    '--coverage.reporter=html',
    '--coverage.reporter=text-summary',
    '--coverage.reportsDirectory=coverage/' + group,
    '--coverage.reportOnFailure',
  ],
  {
    stdio: 'inherit',
    // Браузерные тесты видят только переменные с префиксом VITE_.
    env: { ...process.env, QUARELLE_COVERAGE: group, VITE_COVERAGE: group },
  },
)
if (error) throw error
process.exitCode = status ?? 1
