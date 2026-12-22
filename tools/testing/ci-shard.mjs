import { spawnSync } from 'node:child_process'
import {
  existsSync,
  rmSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'

const part = process.argv[2]
const merge = part === 'merge'
if (!merge && !/^[1-4]$/.test(part ?? ''))
  throw new Error('Expected shard 1–4 or merge')
const guideFiles = ['guide-fresh.test.tsx']
const runId = process.env.QUARELLE_RUN_ID || 'manual'
if (!/^[a-zA-Z0-9_-]+$/.test(runId)) throw Error('Invalid run ID')
const root = 'node_modules/.cache/contrast-reports/' + runId
const profile =
  process.env.QUARELLE_TIMING_PROFILE || 'tools/testing/shard-profile.json'
mkdirSync(root, { recursive: true })
const reports = n => [root + '/fresh-' + n + '.json']
const phases = ['unit', 'browser', 'guides', 'light', 'dark']
const timing = (n, stage) => root + '/timings-' + n + '-' + stage + '.json'
let phase = 0

// Run suites separately. Parallel tabs interfere with layout and motion checks.
function run(project, args, env = {}) {
  const output = timing(part, merge ? 'merge' : phases[phase++])
  rmSync(output, { force: true })
  rmSync(output + '.plan.json', { force: true })
  const result = spawnSync(
    process.execPath,
    ['node_modules/vitest/vitest.mjs', 'run', '--project', project, ...args],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        QUARELLE_TIMING_PROFILE: profile,
        QUARELLE_TIMING_OUTPUT: output,
        QUARELLE_VITE_CACHE: 'node_modules/.vite-ci-' + part,
        VITE_QRL_TIMING_PROFILE: profile,
        VITE_QRL_RUN: runId,
        VITE_QRL_REPORT_DIR: root,
        QUARELLE_SEPARATE_GUIDES: '',
        VITE_CONTRAST_PART: '',
        ...env,
      },
    },
  )
  if (result.error) throw result.error
  if (result.status !== 0) process.exitCode = 1
}

if (merge) {
  const missing = [1, 2, 3, 4]
    .flatMap(reports)
    .filter(file => !existsSync(file))
  if (missing.length)
    throw new Error('Missing guide reports: ' + missing.join(', '))
  run('browser (chromium)', guideFiles, { VITE_CONTRAST_PART: 'merge' })
  if (!process.exitCode) saveProfile()
} else {
  for (const file of reports(part)) rmSync(file, { force: true })
  const shard = '--shard=' + part + '/4'
  run('unit', ['--project', 'touch*', shard])
  run('browser (chromium)', [shard], { QUARELLE_SEPARATE_GUIDES: '1' })
  run('browser (chromium)', guideFiles, { VITE_CONTRAST_PART: part })
  run('storybook-*-light (chromium)', [shard])
  run('storybook-*-dark (chromium)', [shard])
}

function saveProfile() {
  const inventories = new Map()
  const files = Object.create(null),
    guides = Object.create(null)
  for (const n of [1, 2, 3, 4]) {
    const report = JSON.parse(readFileSync(reports(n)[0], 'utf8'))
    Object.assign(guides, report.durations)
    let elapsed = 0
    for (const stage of phases) {
      const result = JSON.parse(readFileSync(timing(n, stage), 'utf8'))
      elapsed += result.elapsedMs
      if (stage === 'guides') continue
      const plan = JSON.parse(
        readFileSync(timing(n, stage) + '.plan.json', 'utf8'),
      )
      const inventory = inventories.get(stage) ?? {
        digest: plan.digest,
        size: plan.size,
        seen: 0,
      }
      const actual = result.files.map(file => file.key).sort()
      if (
        plan.part !== n ||
        plan.digest !== inventory.digest ||
        JSON.stringify(plan.selected) !== JSON.stringify(actual)
      )
        throw Error('Shard coverage mismatch: ' + stage + ' ' + n)
      inventory.seen += actual.length
      inventories.set(stage, inventory)
      for (const file of result.files) {
        if (file.key in files) throw Error('Duplicate test module: ' + file.key)
        files[file.key] = Math.max(
          1,
          Math.round(file.setupMs + file.importMs + file.testMs),
        )
      }
    }
    console.log(
      'Shard ' +
        n +
        ': ' +
        Math.round(elapsed / 1000) +
        ' s, ' +
        report.stories.length +
        ' guides',
    )
  }
  for (const [stage, { seen, size }] of inventories)
    if (seen !== size) throw Error('Missing test modules: ' + stage)
  writeFileSync(
    root + '/profile.json',
    JSON.stringify({ files, guides }) + '\n',
  )
}
