import { groups } from './code-metrics.mjs'

const stages = [
  'unit',
  'integration',
  'architecture',
  'browser',
  'light',
  'dark',
]
const smoke = ['E01', 'E02', 'E06', 'E23']
const full = Array.from(
  { length: 24 },
  (_, i) => 'E' + String(i + 1).padStart(2, '0'),
)

export function manifest(profile) {
  const expected = []
  function add(suite, owner, job, ids = []) {
    expected.push({ suite, owner, job, ids })
  }
  if (
    [
      'ci',
      'release',
      'docker-ci',
      'docker-verify-release',
      'docker-verify-coverage',
    ].includes(profile)
  ) {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8])
      for (const stage of stages)
        add(
          'timings-' + n + '-' + stage,
          'shard-' + n,
          'Tests (shard ' + n + '/8)',
        )
    add('browsers', 'browsers', 'Firefox and WebKit')
    add('playwright-local', 'packages', 'Packages and styles', smoke)
    if (!profile.startsWith('docker-') || profile === 'docker-verify-coverage')
      for (const g of groups)
        add('coverage-' + g, 'coverage-' + g, 'Code coverage (' + g + ')')
    if (profile === 'release')
      add('playwright-installed', 'packages', 'Packages and styles', full)
  }
  if (['pre', 'pre-barrier', 'parity'].includes(profile))
    add('parity', 'parity', 'Row engine parity on latest TanStack 9.x')
  if (
    [
      'pre',
      'pre-barrier',
      'docker-prerelease',
      'docker-verify-release',
      'docker-verify-coverage',
    ].includes(profile)
  ) {
    for (const suite of [
      'engines-firefox',
      'mobile',
      ...[1, 2, 3, 4, 5].map(i => 'engines-webkit-' + i),
    ])
      add(suite, 'engines', 'Full browser matrix')
    add('react18', 'react18', 'React 18')
    if (profile !== 'pre-barrier')
      add('playwright-installed', 'consumers', 'Consumer installation', full)
  }
  if (profile === 'perf') add('compare', 'compare', 'perf:compare')
  return expected
}

// GitHub can rerun just one matrix leg. Never fall back past its latest job.
export function expectedAttempt(job, attempts, current) {
  for (let n = current; n > 1; n--) {
    const names = attempts.get(n)
    if (
      !names ||
      names.some(name => name === job || name.endsWith(' / ' + job))
    )
      return n
  }
  return 1
}

export function inspect(expected, suites, cases, issues) {
  return expected.map(({ suite, ids }) => {
    const matches = suites.filter(s => s.suite === suite)
    const missing = ids.filter(
      id =>
        !cases.some(
          c =>
            c.suite === suite &&
            c.id === id &&
            ['failed', 'timedOut', 'passed'].includes(c.state),
        ),
    )
    const status = !matches.length
      ? 'missing'
      : matches.length > 1
        ? 'duplicate'
        : !matches[0].count || matches[0].partial || missing.length
          ? 'incomplete'
          : 'present'
    if (status !== 'present') issues.push([suite, status, ...missing].join(' '))
    return { suite, status, missing, attempt: matches[0]?.attempt }
  })
}
