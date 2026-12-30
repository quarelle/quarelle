// Fetch only a maintainer-selected master revision. A missing reference is
// informational. Never promote a recent green run to replace it.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { inventory, compareComposition } from './testComposition.ts'

const [workflow, profile, out] = process.argv.slice(2)
const command = (bin, ...args) =>
  execFileSync(bin, args, {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  }).trim()

function fetchReviewed() {
  const history = command(
    'git',
    'log',
    '--first-parent',
    '--format=%(trailers:key=Tests-Reviewed,valueonly)',
    'origin/master',
  )
  const trailer = history
    .split(/\r?\n/)
    .find(line => line.startsWith(profile + ' '))
  if (!trailer) return
  const sha = trailer.slice(profile.length + 1).trim()
  if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('Invalid Tests-Reviewed SHA')
  command('git', 'merge-base', '--is-ancestor', sha, 'origin/master')
  const api = path =>
    JSON.parse(
      command(
        'gh',
        'api',
        '--paginate',
        '--slurp',
        'repos/' + process.env.GITHUB_REPOSITORY + '/actions/' + path,
      ),
    )
  const release = ['release', 'pre-barrier'].includes(profile)
  const source = release ? 'release.yml' : workflow
  const branch = release ? '' : 'branch=master&'
  const runs = api(
    'workflows/' +
      source +
      '/runs?' +
      branch +
      'head_sha=' +
      sha +
      '&per_page=100',
  ).flatMap(p => p.workflow_runs)
  const matches = []
  for (const run of runs) {
    if (
      run.status !== 'completed' ||
      run.head_sha !== sha ||
      (workflow === 'ci.yml' || release
        ? run.event !== 'push'
        : !['workflow_dispatch', 'schedule'].includes(run.event))
    )
      continue
    const artifacts = api('runs/' + run.id + '/artifacts?per_page=100').flatMap(
      p => p.artifacts,
    )
    const prefix = workflow === 'ci.yml' ? 'quality-ci-' : 'quality-pre-'
    for (const artifact of artifacts) {
      if (
        !artifact.name.startsWith(prefix) ||
        !/^\d+$/.test(artifact.name.slice(prefix.length))
      )
        continue
      if (artifact.expired) throw Error('Reviewed artifact expired')
      mkdirSync('tmp', { recursive: true })
      const dir = mkdtempSync('tmp/accepted-')
      command(
        'gh',
        'run',
        'download',
        String(run.id),
        '-n',
        artifact.name,
        '-D',
        dir,
      )
      const data = JSON.parse(
        readFileSync(join(dir, 'composition.json'), 'utf8'),
      )
      if (data.sha !== sha || data.profile !== profile || !data.complete)
        continue
      const candidate = inventory(profile, sha, true, data.cases)
      const diff = compareComposition(candidate, matches[0] ?? candidate)
      const reverse = compareComposition(matches[0] ?? candidate, candidate)
      if (
        diff.status !== 'compared' ||
        diff.changes.length ||
        reverse.changes.length
      )
        throw Error('Ambiguous reviewed inventory')
      matches.push(candidate)
    }
  }
  if (!matches.length) throw Error('No complete reviewed composition')
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, 'reviewed.json'), JSON.stringify(matches[0]))
}
try {
  fetchReviewed()
} catch {
  console.log(
    '::notice::Reviewed composition unavailable. Check the trailer, artifact retention and matching runs.',
  )
}
