import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expectedAttempt } from './quality-manifest.mjs'

// The download action scopes artifacts to this run but includes prior attempts.
const [kind, destination] = process.argv.slice(2)
const attempt = Number(process.env.GITHUB_RUN_ATTEMPT)
const coverage = kind === 'coverage'
if (!coverage && kind !== 'shard') throw Error('Unknown part type')
const attempts = new Map()
for (let n = 2; n <= attempt; n++) {
  const pages = JSON.parse(readFileSync('tmp/attempt-' + n + '.json', 'utf8'))
  const names = pages.flatMap(page => page.jobs.map(job => job.name))
  if (!names.length) throw Error('Missing job provenance for attempt ' + n)
  attempts.set(n, names)
}
mkdirSync(destination, { recursive: true })
for (let i = 1; i <= 8; i++) {
  const job =
    (coverage ? 'Code coverage (browser ' : 'Tests (shard ') + i + '/8)'
  const prefix = coverage
    ? 'coverage-part-'
    : 'shard-profile-' + process.env.GITHUB_RUN_ID + '-'
  const source = join(
    'tmp/parts',
    prefix + i + '-' + expectedAttempt(job, attempts, attempt),
  )
  const files = coverage
    ? ['part-' + i + '.json']
    : readdirSync(source).filter(
        file => file.startsWith('timings-' + i + '-') && file.endsWith('.json'),
      )
  if (!files.length) throw Error('Empty part: ' + source)
  for (const file of files)
    copyFileSync(join(source, file), join(destination, file))
}
