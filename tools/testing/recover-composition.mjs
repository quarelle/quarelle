// Offline rehearsal for a reviewed SHA. Does not change the master pointer.
import { readFileSync, writeFileSync } from 'node:fs'
import { inventory, compareComposition, scope } from './testComposition.ts'
import { manifest } from './quality-manifest.mjs'

const [profile, sha, fingerprint, destination, current, ...inputs] =
  process.argv.slice(2)
const sources = {
  ci: ['docker-ci'],
  release: ['docker-verify-release'],
  pre: ['docker-prerelease', 'parity'],
  'pre-barrier': ['docker-prerelease', 'parity'],
}
const required = Object.hasOwn(sources, profile) && sources[profile]
if (
  !required ||
  !/^[a-f0-9]{40}$/.test(sha) ||
  inputs.length !== required.length
)
  throw Error(
    'Expected a full profile, reviewed SHA, fingerprint, destination, current composition and matching inputs',
  )

const suites = new Set(manifest(profile).map(s => scope(s.suite)))
const cases = inputs.flatMap((file, i) => {
  const data = JSON.parse(readFileSync(file, 'utf8'))
  if (!data.complete || data.sha !== sha || data.profile !== required[i])
    throw Error('Incomplete or incompatible source: ' + file)
  return data.cases.filter(c => suites.has(scope(c.suite)))
})
const recovered = inventory(profile, sha, true, cases)
if (
  compareComposition(recovered, recovered).status !== 'compared' ||
  recovered.fingerprint !== fingerprint
)
  throw Error('Reviewed composition could not be reproduced')
const comparison = compareComposition(
  JSON.parse(readFileSync(current, 'utf8')),
  recovered,
)
if (comparison.status !== 'compared')
  throw Error('Current composition ' + comparison.status)
writeFileSync(destination, JSON.stringify(recovered), { flag: 'wx' })
console.log(JSON.stringify(comparison))
