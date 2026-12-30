type Binding = { file: string; id?: string; title?: string }
interface Scenario {
  expect: string
  with?: string[]
  tests: Binding[]
}
interface Feature {
  title: string
  exports: string[]
  reviewed: boolean
  scenarios: Record<string, Scenario>
}
export type Catalog = Record<string, Record<string, Feature>>
interface Result {
  file: string
  suite: string
  name: string
  state: string
  key: string
  attempts: number
}

const slug = /^[a-z][a-z0-9-]*$/
function check(ok: unknown, where: string): asserts ok {
  if (!ok) throw new Error('Invalid functional catalog at ' + where)
}

function validate(catalog: Catalog) {
  check(Object.keys(catalog).length, 'root')
  const ids = new Set<string>()
  const bindings = new Map<string, string>()
  const variants = new Map<string, string>()
  for (const [area, entries] of Object.entries(catalog)) {
    check(slug.test(area) && Object.keys(entries).length, area)
    const owned = new Set<string>()
    for (const [key, feature] of Object.entries(entries)) {
      const id = area + '.' + key
      ids.add(id)
      check(slug.test(key) && feature.title.trim(), id)
      check(typeof feature.reviewed === 'boolean', id)
      check(Array.isArray(feature.exports), id)
      for (const name of feature.exports) {
        check(name.trim() && !owned.has(name), id + ' export ' + name)
        owned.add(name)
      }
      check(Object.keys(feature.scenarios).length, id)
    }
  }
  for (const [area, entries] of Object.entries(catalog)) {
    for (const [key, feature] of Object.entries(entries)) {
      const owner = area + '.' + key
      for (const [name, s] of Object.entries(feature.scenarios)) {
        const id = owner + '.' + name
        check(slug.test(name) && s.expect.trim() && Array.isArray(s.tests), id)
        check(!s.with || Array.isArray(s.with), id)
        for (const target of s.with ?? [])
          check(target !== owner && ids.has(target), id + ' → ' + target)
        check(
          new Set(s.with).size === (s.with?.length ?? 0),
          id + ' duplicate participant',
        )
        for (const test of s.tests) {
          check(
            /^(apps|tests|tools|libs)\/.+\.(test|spec)\.tsx?$/.test(
              test.file,
            ) && !test.file.split('/').includes('..'),
            id,
          )
          check(
            test.id === undefined
              ? test.title?.trim()
              : test.title === undefined && /^[A-Z]+\d+[a-z]?$/.test(test.id),
            id,
          )
          // A whole ID and an exact title under it would count the same result twice.
          const prefix =
            test.id ?? /^([A-Z]+\d+[a-z]?)[: ]/.exec(test.title!)?.[1]
          if (prefix) {
            const family = JSON.stringify([test.file, prefix])
            const kind = test.id ? 'id' : 'title'
            check(
              !variants.has(family) || variants.get(family) === kind,
              id + ' overlaps ' + prefix,
            )
            variants.set(family, kind)
          }
          const identity = JSON.stringify([test.file, test.id, test.title])
          const previous = bindings.get(identity)
          check(
            !previous,
            id + ' shares a test with ' + previous + ' ' + identity,
          )
          bindings.set(identity, id)
        }
      }
    }
  }
}

function baseline(file: string) {
  if (
    file.includes('/stories/__tests__/visual/') ||
    /\.browser\.test\.tsx?$/.test(file)
  )
    return 'browser'
  if (file.startsWith('tests/integration/')) return 'integration'
  return 'unit'
}

const projectFor = (level: string) =>
  level === 'browser' ? 'browser (chromium)' : level

// Compare only the leaf. An enclosing describe may have its own test ID.
function resolve(test: Binding, files: Map<string, Result[]>) {
  const { file, id, title } = test
  const e2e = file.startsWith('apps/grid-e2e/e2e/')
  const level = e2e ? 'e2e' : baseline(file)
  const project = e2e ? 'playwright' : projectFor(level)
  const matches = (files.get(file) ?? []).filter(row => {
    const leaf = row.name.split(' > ').at(-1)!
    return id
      ? leaf.startsWith(id + ':') || leaf.startsWith(id + ' ')
      : leaf === title
  })
  const ambiguous = new Set(matches.map(row => row.name)).size > 1
  const states = matches.map(row => row.state)
  const status = ambiguous
    ? 'ambiguous'
    : !states.length
      ? 'not-run'
      : states.some(s => s === 'failed' || s === 'timedOut')
        ? 'failed'
        : states.every(s => s === 'passed')
          ? 'passed'
          : states.every(s => s === 'skipped' || s === 'todo')
            ? 'skipped'
            : 'incomplete'
  return {
    ...test,
    project,
    level,
    status,
    executed:
      !ambiguous &&
      states.length > 0 &&
      states.every(s => ['passed', 'failed', 'timedOut'].includes(s)),
    records: matches.map(row => row.key),
    recovered: matches.some(row => row.state === 'passed' && row.attempts > 1),
  }
}

function rollup(items: { status: string }[]) {
  const states = new Set(items.map(item => item.status))
  for (const state of ['failed', 'ambiguous', 'missing', 'incomplete'])
    if (states.has(state)) return state
  return states.size === 1 ? items[0]!.status : 'incomplete'
}

export function functionalCoverage(catalog: Catalog, results: Result[]) {
  validate(catalog)
  const files = new Map<string, Result[]>()
  const local = new Map<string, Result[]>()
  for (const row of results) {
    // React 18, browser compatibility, stories and guide replays cannot
    // substitute for a missing baseline run.
    const path = row.file.replaceAll('\\', '/')
    let file: string
    if (
      row.suite === 'playwright-local' ||
      row.suite === 'playwright-installed'
    )
      file = path.startsWith('apps/grid-e2e/e2e/')
        ? path
        : 'apps/grid-e2e/e2e/' + path
    else if (/^timings-\d+-(unit|integration|browser)$/.test(row.suite)) {
      const [project, ...parts] = path.split(':')
      file = parts.join(':')
      const level = baseline(file)
      if (project !== projectFor(level) || !row.suite.endsWith('-' + level))
        continue
    } else continue
    const destination = row.suite === 'playwright-local' ? local : files
    const list = destination.get(file) ?? []
    list.push(row)
    destination.set(file, list)
  }

  const delivery: {
    id: string
    scenario: string
    local: string
    localRecovered: boolean
    installedRecovered: boolean
    installed: string
    records: { local: string[]; installed: string[] }
  }[] = []
  const features = []
  const scenarios = []
  const areas = []
  for (const [area, entries] of Object.entries(catalog)) {
    for (const [key, feature] of Object.entries(entries)) {
      const id = area + '.' + key
      const children = Object.entries(feature.scenarios).map(([name, s]) => {
        const tests = s.tests.map(test => {
          const result = resolve(test, files)
          if (result.level === 'e2e') {
            const unpacked = resolve(test, local)
            delivery.push({
              id: test.id ?? test.title!,
              scenario: id + '.' + name,
              local: unpacked.status,
              installed: result.status,
              localRecovered: unpacked.recovered,
              installedRecovered: result.recovered,
              records: { local: unpacked.records, installed: result.records },
            })
          }
          return result
        })
        return {
          id: id + '.' + name,
          feature: id,
          area,
          expect: s.expect,
          participants: s.with ?? [],
          status: tests.length ? rollup(tests) : 'missing',
          mapped: tests.length > 0,
          executed: tests.length > 0 && tests.every(t => t.executed),
          recovered: tests.some(t => t.recovered),
          tests,
        }
      })
      scenarios.push(...children)
      features.push({
        id,
        area,
        title: feature.title,
        exports: feature.exports,
        reviewed: feature.reviewed,
        status: rollup(children),
        mapped: children.every(s => s.mapped),
        executed: children.every(s => s.executed),
        recovered: children.some(s => s.recovered),
        total: children.length,
        bound: children.filter(s => s.tests.length).length,
        passed: children.filter(s => s.status === 'passed').length,
      })
    }
    const group = features.filter(f => f.area === area)
    const rows = scenarios.filter(s => s.area === area)
    const reviewed = group.filter(f => f.reviewed).length
    const metrics = (items: typeof rows | typeof group) => {
      const count = (n: number) => ({ count: n, ratio: n / items.length })
      return {
        total: items.length,
        mapped: count(items.filter(i => i.mapped).length),
        executed: count(items.filter(i => i.executed).length),
        passed: count(items.filter(i => i.status === 'passed').length),
        flaky: count(
          items.filter(i => i.status === 'passed' && i.recovered).length,
        ),
      }
    }
    const bound = rows.filter(s => s.tests.length).length
    areas.push({
      area,
      features: group.length,
      reviewed,
      inventoryComplete: reviewed === group.length,
      fullyBound: group.filter(f => f.bound === f.total).length,
      scenarios: rows.length,
      bound,
      missing: rows.length - bound,
      passed: rows.filter(s => s.status === 'passed').length,
      failed: rows.filter(s => s.status === 'failed').length,
      featureMetrics: metrics(group),
      scenarioMetrics: metrics(rows),
    })
  }
  return { version: 2, areas, features, scenarios, delivery }
}
