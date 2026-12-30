import { createHash } from 'node:crypto'

// One row per collected case. Scope by environment, never by shard or runner.
export interface Observation {
  suite: string
  file: string
  name: string
  state: string
  id?: string
}

export interface Inventory {
  profile: string
  sha: string
  complete: boolean
  fingerprint?: string
  cases: Observation[]
}

export function scope(suite: string) {
  return suite
    .replace(/^timings-\d+-/, 'timings-')
    .replace(/^(engines-(?:firefox|webkit)|react18)-(?:\d+|aux)$/, '$1')
}

export function caseIdentity(row: Observation) {
  return JSON.stringify([
    scope(row.suite),
    row.file.replaceAll('\\', '/'),
    row.name,
  ])
}

export function executed(row: Observation) {
  return ['passed', 'failed', 'timedOut'].includes(row.state)
}

export function inventory(
  profile: string,
  sha: string,
  complete: boolean,
  cases: Observation[],
): Inventory {
  const entries = cases.map(({ suite, file, name, state, id }) => ({
    suite: scope(suite),
    file: file.replaceAll('\\', '/'),
    name,
    state,
    id,
  }))
  const fingerprint =
    complete && entries.length
      ? createHash('sha256')
          .update(
            JSON.stringify([
              profile,
              sha,
              entries
                .map(row => [caseIdentity(row), executed(row)] as const)
                .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
            ]),
          )
          .digest('hex')
      : undefined
  return { profile, sha, complete, cases: entries, fingerprint }
}

export function compareComposition(current: Inventory, reviewed?: Inventory) {
  if (!current.complete) return { status: 'incomplete' }
  if (
    !reviewed?.complete ||
    reviewed.profile !== current.profile ||
    !reviewed.cases.length
  )
    return { status: 'unavailable' }
  const index = (list: Observation[]) =>
    new Map(list.map(row => [caseIdentity(row), row]))
  const before = index(reviewed.cases)
  const after = index(current.cases)
  if (
    before.size !== reviewed.cases.length ||
    after.size !== current.cases.length
  )
    return { status: 'ambiguous' }
  const added = current.cases.filter(row => !before.has(caseIdentity(row)))
  const changes = []
  for (const row of reviewed.cases) {
    const next = after.get(caseIdentity(row))
    if (!next) {
      const possible = added.filter(
        test => (row.id && row.id === test.id) || row.name === test.name,
      )
      changes.push({
        change: 'removed',
        ...row,
        possible: possible.map(caseIdentity),
      })
    } else if (executed(row) && !executed(next)) {
      changes.push({ change: 'no longer executed', ...next })
    }
  }
  for (const row of added) changes.push({ change: 'added', ...row })
  return { status: 'compared', sha: reviewed.sha, changes }
}
