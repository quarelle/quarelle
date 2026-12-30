// `pnpm run test:engines`: движки идут по очереди (ADR 0084, §5).

import { spawnSync } from 'node:child_process'

const VITEST = 'node_modules/vitest/vitest.mjs'
const CONFIG = 'vitest.engines.config.ts'
const args = process.argv.slice(2)
const runs = ['engines (firefox)', 'engines (webkit)', 'mobile*']

const requested = process.env.QUARELLE_ENGINE_PART
let matched = false
let failed = false
for (const project of runs) {
  // Bound the lifetime of the WebKit connection. Keep targeted CLI runs intact.
  const parts =
    args.length || project === 'mobile*'
      ? 1
      : project === 'engines (webkit)'
        ? 5
        : 2
  for (let part = 1; part <= parts; part++) {
    const suffix = parts > 1 ? '-' + part : ''
    const suite = project.replace(/[^a-z]+/g, '-').replace(/-$/, '') + suffix
    if (
      requested &&
      requested !== suite &&
      project !== 'engines (' + requested + ')'
    )
      continue
    matched = true
    const flags = parts > 1 ? ['--shard=' + part + '/' + parts] : args
    const { status } = spawnSync(
      process.execPath,
      [VITEST, 'run', '--config', CONFIG, '--project', project, ...flags],
      {
        stdio: 'inherit',
        env: {
          ...process.env,
          QUARELLE_ENGINE_NAME: suite,
        },
      },
    )
    if (status !== 0) failed = true
  }
}
if (!matched) throw Error('Unknown engine part: ' + requested)
process.exit(failed ? 1 : 0)
