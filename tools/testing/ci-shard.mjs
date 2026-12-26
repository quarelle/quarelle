import { spawnSync } from 'node:child_process'
import {
  existsSync,
  rmSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'

const shards = [1, 2, 3, 4, 5, 6, 7, 8]
const part = process.argv[2]
const merge = part === 'merge'
if (!merge && !shards.includes(Number(part)))
  throw new Error('Expected shard 1–' + shards.length + ' or merge')
const runId = process.env.QUARELLE_RUN_ID || 'manual'
if (!/^[a-zA-Z0-9_-]+$/.test(runId)) throw Error('Invalid run ID')
const root = 'node_modules/.cache/contrast-reports/' + runId
const profile =
  process.env.QUARELLE_TIMING_PROFILE || 'tools/testing/shard-profile.json'
mkdirSync(root, { recursive: true })
const projects = {
  unit: 'unit',
  integration: 'integration',
  architecture: 'architecture',
  browser: 'browser (chromium)',
  light: 'storybook-*-light (chromium)',
  dark: 'storybook-*-dark (chromium)',
}
const phases = Object.keys(projects)
const timing = (n, stage) => root + '/timings-' + n + '-' + stage + '.json'

// Run suites separately. Parallel tabs interfere with layout and motion checks.
function run(stage) {
  const output = timing(part, stage)
  const project = projects[stage]
  const args = stage === 'browser' ? ['--project', 'touch*'] : []
  args.push('--shard=' + part + '/' + shards.length)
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
      },
    },
  )
  if (result.error) throw result.error
  if (result.status !== 0) process.exitCode = 1
}

if (merge) {
  const missing = shards
    .flatMap(n => phases.map(stage => timing(n, stage)))
    .filter(file => !existsSync(file))
  if (missing.length)
    throw Error('Missing shard reports: ' + missing.join(', '))
  saveProfile()
} else {
  for (const stage of phases) run(stage)
}

function saveProfile() {
  const inventories = new Map()
  const files = Object.create(null)
  for (const n of shards) {
    let elapsed = 0
    for (const stage of phases) {
      const result = JSON.parse(readFileSync(timing(n, stage), 'utf8'))
      elapsed += result.elapsedMs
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
    console.log('Shard ' + n + ': ' + Math.round(elapsed / 1000) + ' s')
  }
  for (const [stage, { seen, size }] of inventories)
    if (seen !== size) throw Error('Missing test modules: ' + stage)
  writeFileSync(root + '/profile.json', JSON.stringify({ files }) + '\n')
}
