import { spawnSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'

const groups = {
  unit: ['--project=unit', '--maxWorkers=1', '--testTimeout=30000'],
  integration: ['--project=integration', '--maxWorkers=2'],
  browser: ['--project=browser (chromium)', '--maxWorkers=2'],
}
const [group, step] = process.argv.slice(2)
if (!Object.hasOwn(groups, group))
  throw Error('Expected unit, integration or browser')
if (step && (group !== 'browser' || !/^(?:[1-8]|merge)$/.test(step)))
  throw Error('Expected browser part 1–8 or merge')

// Chromium не выдерживает весь набор под V8 за один запуск: каждая часть начинает с нового.
const parts = [1, 2, 3, 4, 5, 6, 7, 8]
const root = 'node_modules/.cache/coverage-parts/'
const blob = part => root + 'blobs/part-' + part + '.json'

function run(directory, reporters, args) {
  const { status, error } = spawnSync(
    process.execPath,
    [
      'node_modules/vitest/vitest.mjs',
      'run',
      ...groups[group],
      ...args,
      '--coverage.enabled',
      '--coverage.provider=v8',
      '--coverage.include=libs/**/src/**/*.{ts,tsx}',
      '--coverage.include=packages/*/src/**/*.{ts,tsx}',
      ...reporters.map(name => '--coverage.reporter=' + name),
      '--coverage.reportsDirectory=' + directory,
      '--coverage.reportOnFailure',
    ],
    {
      stdio: 'inherit',
      // Браузерные тесты видят только переменные с префиксом VITE_.
      env: { ...process.env, QUARELLE_COVERAGE: group, VITE_COVERAGE: group },
    },
  )
  if (error) throw error
  if (status !== 0) process.exitCode = status ?? 1
}

const report = args =>
  run(
    'coverage/' + group,
    ['json-summary', 'json', 'html', 'text-summary'],
    args,
  )
function measure(part) {
  rmSync(blob(part), { force: true })
  run(
    root + 'report-' + part,
    ['text-summary'],
    [
      '--shard=' + part + '/' + parts.length,
      '--reporter=default',
      '--reporter=blob',
      '--outputFile.blob=' + blob(part),
    ],
  )
}
function merge() {
  const missing = parts.map(blob).filter(file => !existsSync(file))
  if (missing.length)
    throw Error('Missing coverage parts: ' + missing.join(', '))
  report(['--merge-reports=' + root + 'blobs'])
}

if (group !== 'browser') report([])
else if (step === 'merge') merge()
else if (step) measure(step)
else {
  parts.forEach(measure)
  merge()
}
