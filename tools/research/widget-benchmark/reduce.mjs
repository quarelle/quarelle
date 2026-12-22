// Model a merge by contracting the existing dependency graph, including transitive edges.
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
const dir = resolve(process.argv[2])
const { files, summary, roots } = JSON.parse(
  readFileSync(join(dir, 'boundaries.json'), 'utf8'),
)
const keys = Object.keys(files)
assert.equal(keys.length, 36)
const sizes = Object.fromEntries(
  keys.map(k => [
    k,
    files[k].reduce((s, id) => s + statSync(join(dir, 'raw', id)).size, 0),
  ]),
)
const all = {}
const isolated = {
  query: ['sorting', 'search'],
  'ui-fields': ['ui-fields', 'ui-shared'],
  'column-actions': ['column-actions', 'column-sizing'],
}
const conservative = { ...isolated }
delete conservative.query
const plugins = Object.keys(roots).filter(
  k => k !== 'core' && !k.startsWith('ui-'),
)
assert.equal(plugins.length, 17)
const compact = {
  search: ['search', 'filter-model'],
  menus: ['menus', 'menu-runtime'],
  'column-actions': ['column-actions', 'column-sizing'],
  'ui-fields': ['ui-fields', 'ui-shared'],
}
const smaller = {
  ...compact,
  query: ['search', 'filter-model', 'sorting'],
  layout: ['column-actions', 'column-sizing', 'row-pinning'],
}
delete smaller.search
delete smaller['column-actions']
const stress = {
  ...smaller,
  rows: ['hierarchy', 'loading'],
  selection: ['columns', 'row-selection'],
  changes: ['cell-selection', 'edit-history'],
  'ui-calendar': ['ui-calendar', 'ui-date-fields'],
}
for (const merges of [{}, conservative, isolated, compact, smaller, stress]) {
  const target = Object.fromEntries(keys.map(k => [k, k]))
  const taken = new Set()
  for (const [name, parts] of Object.entries(merges))
    for (const k of parts) {
      assert(keys.includes(k) && !taken.has(k))
      taken.add(k)
      target[k] = name
    }
  const groups = [...new Set(Object.values(target))]
  const closures = {}
  for (const g of groups) {
    const set = new Set([g])
    for (const a of set)
      for (const k of keys)
        if (target[k] === a) for (const d of summary[k].deps) set.add(target[d])
    closures[g] = [...set]
  }
  for (const g of groups)
    for (const d of closures[g])
      if (g !== d) assert(!closures[d].includes(g), g + '->' + d)
  const rows = {}
  for (const [scenario, orig] of Object.entries(summary)) {
    const deps = [
      ...new Set(scenario.split('+').flatMap(k => closures[target[k]])),
    ]
    const included = keys.filter(k => deps.includes(target[k]))
    assert(orig.deps.every(k => included.includes(k)))
    const features = [
      ...new Set(included.flatMap(k => summary[k].features)),
    ].sort()
    assert.deepEqual(features, [...orig.features].sort(), scenario)
    if ([isolated, conservative].includes(merges) && plugins.includes(scenario))
      assert(
        !deps.some(
          k =>
            k !== target[scenario] && plugins.map(x => target[x]).includes(k),
        ),
      )
    if (merges === conservative) assert(deps.length <= orig.count)
    const bytes = included.reduce((sum, k) => sum + sizes[k], 0)
    if (scenario === 'core' || scenario === 'ui-primitives')
      assert.equal(bytes, orig.bytes)
    rows[scenario] = {
      deps,
      bytes,
      extra: bytes - orig.bytes,
      count: deps.length,
      added: included.filter(k => !orig.deps.includes(k)),
    }
  }
  all[groups.length] = { merges, rows }
}
for (const k of Object.keys(summary))
  console.log(
    k,
    ...[36, 34, 33, 32, 30, 26].map(n => {
      const r = all[n].rows[k]
      return r.count + '/' + Math.round(r.extra / 1000)
    }),
  )
writeFileSync(join(dir, 'reduced.json'), JSON.stringify(all, null, 2))
