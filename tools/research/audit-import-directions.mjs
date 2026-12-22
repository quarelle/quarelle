// Research only. Run after audit-module-map.mjs. No change to Nx or CI.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'

const { catalog, edges, files, withinGroup } = JSON.parse(
  readFileSync('tmp/module-map.json', 'utf8'),
)
// Classify by responsibility. Delivery tags must not decide scope.
const scopes = {
  ui: [
    'alert bubble button-controls choice-contract field-contract checkbox-view field-frame list-item placeholder popup-surface tooltip ui-artwork ui-locale ui-theme',
    'calendar check-input checkbox collection-presentation field-layout menu-sections option-list radio segment-editing segments select-trigger time-field validation',
    'calendar-entry checkbox-group combobox date-field form menu numeric-field panel-stack phone-field segmented-links select selection-display switch tag text-editing text-link ui-entry',
  ].join(' '),
  grid: 'grid-actions grid-appearance grid-chrome grid-columns grid-composition grid-contracts grid-entry grid-feedback grid-keyboard grid-localization grid-overflow grid-rendering grid-rows grid-values grid-viewport grid-writes',
  plugins: [
    ...Object.values(catalog)
      .flat()
      .filter(name => name.startsWith('feature-')),
    'plugin-drag plugin-entry plugin-menus plugin-operations plugin-row-models plugin-selection plugin-toolbar plugin-values tree-decoration',
  ].join(' '),
  legacy: 'compatibility',
}
const base = new Map(
  Object.entries(scopes).flatMap(([scope, names]) =>
    names.split(' ').map(name => [name, scope]),
  ),
)
// The original inventory describes delivery groups. Split technical files by
// purpose before evaluating directions, including edges hidden within a group.
const technical = {
  react: {
    'react-refs': 'ui/assignRef',
    'react-effects': 'util/useLatest util/useIsomorphicLayoutEffect',
    'react-version': 'util/reactVersion',
    'react-store': 'util/useSyncExternalStore',
    'react-commit': 'util/oneCommit',
    'react-presence': 'ui/usePresence',
    'react-preload': 'util/preloadable',
    'react-virtual': 'vendor/tanstack-virtual/react-virtual/index',
  },
  virtualization: {
    'virtual-core':
      'vendor/tanstack-virtual/virtual-core/index vendor/tanstack-virtual/virtual-core/ios-gesture vendor/tanstack-virtual/virtual-core/lazy-measurements vendor/tanstack-virtual/virtual-core/scroll-classifier vendor/tanstack-virtual/virtual-core/utils',
  },
  ui: {
    'web-animation': 'ui/animateUi',
    'selection-model': 'ui/selection/selectionModel/index',
    'group-form': 'ui/selection/groupKeys',
    'inline-content': 'ui/composition',
    'component-roles': 'ui/useRoleComponent ui/roleTypes',
    'popup-snapshot': 'util/levelSnapshot',
    'load-more-policy': 'util/shouldLoadMore',
  },
  grid: { 'grid-menu-contract': 'util/menuModel' },
  plugins: {
    'number-parsing': 'util/parseNumber',
    'edit-id': 'util/randomId',
    'work-scheduling': 'util/timeSlice',
    'deferred-input': 'util/useDebouncedCallback',
  },
}
// Independent leaves have no scope. Two product-local modules are leaves too.
const leaves = {
  'log-policy': 'lib/util/logger',
  'promise-result': 'lib/util/thenable',
  'literal-match': 'lib/util/searchMatch',
  'css-timing': 'lib/util/cssTime',
  'long-press': 'lib/util/longPress',
  decimal: 'lib/util/decimal',
  'percent-scale': 'lib/util/percent',
  'unit-forms': 'lib/util/measure',
}
const products = ['ui', 'grid', 'plugins']
const leafConsumers = {
  'log-policy': products,
  'promise-result': products,
  'literal-match': products,
  'css-timing': ['ui', 'grid', 'module:react-presence'],
  'long-press': products,
  decimal: products,
  'percent-scale': ['ui', 'plugins'],
  'unit-forms': ['ui', 'plugins'],
  'number-parsing': ['plugins'],
  'web-animation': ['ui'],
}
const split = new Map(
  Object.entries(leaves).map(([name, path]) => [path, { scope: null, name }]),
)
const assigned = new Map()
for (const [scope, modules] of Object.entries(technical)) {
  for (const [name, paths] of Object.entries(modules)) {
    for (const path of paths.split(' ')) {
      const key = path.startsWith('vendor/') ? path : 'lib/' + path
      assert(!split.has(key), key)
      split.set(key, { scope, name })
    }
  }
}
const oldGroups = new Set([
  'react-bindings',
  'async-loading',
  'diagnostics',
  'motion',
  'virtualization',
])
for (const [path, { name }] of Object.entries(files)) {
  const key = path.replace(/\.tsx?$/, '')
  const row = split.get(key)
  if (oldGroups.has(name) || path.startsWith('lib/util/')) assert(row, path)
  if (row) {
    assigned.set(path, row)
    split.delete(key)
  }
}
assert.equal(split.size, 0, 'Unknown technical file: ' + [...split.keys()])
const byName = new Map()
const fileModules = new Map()
for (const [path, { name }] of Object.entries(files)) {
  const item = assigned.get(path) ?? { name, scope: base.get(name) }
  assert(
    item.scope || (item.scope === null && Object.hasOwn(leaves, item.name)),
    path,
  )
  if (byName.has(item.name)) assert.equal(byName.get(item.name), item.scope)
  byName.set(item.name, item.scope)
  fileModules.set(path, item.name)
}
for (const name of byName.keys()) {
  if (byName.get(name) === null)
    assert(Object.hasOwn(leafConsumers, name), name)
}
for (const name of Object.keys(leafConsumers)) assert(byName.has(name), name)
const reactImports = []
const leafImports = []
for (const [path, name] of fileModules) {
  const scope = byName.get(name)
  if (
    !Object.hasOwn(leafConsumers, name) &&
    name !== 'selection-model' &&
    scope !== 'virtualization'
  )
    continue
  const source = readFileSync('src/' + path, 'utf8')
  for (const { fileName } of ts.preProcessFile(source, true, true)
    .importedFiles) {
    if (Object.hasOwn(leafConsumers, name))
      leafImports.push({ path, name, fileName })
    if (/^react(?:-dom)?(?:\/|$)/.test(fileName))
      reactImports.push({ path, name, fileName })
  }
}
const allowed = {
  virtualization: [],
  react: ['virtualization'],
  ui: ['react'],
  grid: ['react', 'ui', 'virtualization'],
  plugins: ['react', 'ui', 'grid'],
  legacy: ['grid', 'plugins', 'ui'],
}
const allLinks = [...edges, ...withinGroup].map(edge => ({
  ...edge,
  from: fileModules.get(edge.path),
  to: fileModules.get(edge.target),
}))
const links = allLinks.filter(e => e.from !== e.to)
const consumersByPath = Object.fromEntries(
  [...assigned].map(([path, item]) => [
    path,
    {
      ...item,
      importers: [
        ...new Set(allLinks.filter(e => e.target === path).map(e => e.path)),
      ].sort(),
    },
  ]),
)
const summary = {}
const reverse = []
for (const edge of links) {
  const source = byName.get(edge.from)
  const target = byName.get(edge.to)
  // Scope alone cannot prevent an independent model pulling in its own view.
  const modelDependency = edge.from === 'selection-model'
  const nonUiChoice = edge.to === 'selection-model' && source !== 'ui'
  const outgoingLeaf = Object.hasOwn(leafConsumers, edge.from)
  const callers = leafConsumers[edge.to]
  const deniedLeaf =
    callers &&
    !callers.includes(source) &&
    !callers.includes('module:' + edge.from)
  if (source !== null && source === target) {
    if (modelDependency || outgoingLeaf || deniedLeaf) reverse.push(edge)
    continue
  }
  const key =
    (source ?? 'module:' + edge.from) + ' -> ' + (target ?? 'module:' + edge.to)
  const row = (summary[key] ??= { code: 0, type: 0, style: 0 })
  row[edge.kind]++
  if (outgoingLeaf || target === null) {
    if (outgoingLeaf || modelDependency || deniedLeaf) reverse.push(edge)
    continue
  }
  const directCore =
    target === 'virtualization' &&
    edge.from !== 'react-virtual' &&
    !(edge.from === 'grid-entry' && edge.kind === 'type')
  if (
    !allowed[source].includes(target) ||
    directCore ||
    deniedLeaf ||
    modelDependency ||
    nonUiChoice
  )
    reverse.push(edge)
}
const counts = {}
for (const scope of byName.values())
  if (scope !== null) counts[scope] = (counts[scope] ?? 0) + 1
writeFileSync(
  'tmp/import-directions.json',
  JSON.stringify(
    {
      counts,
      leaves,
      leafConsumers,
      leafImports,
      byName: Object.fromEntries(byName),
      consumersByPath,
      reactImports,
      allowed,
      summary,
      reverse,
    },
    null,
    2,
  ),
)
console.table(summary)
console.log(
  'Leaf modules:',
  Object.keys(leaves),
  'Outgoing imports:',
  leafImports,
)
console.log('Direct React imports in independent modules:', reactImports)
console.log(counts, 'Reverse edges:', reverse.length)

if (reverse.length) {
  console.table(
    reverse.map(({ path, target, kind }) => ({ path, target, kind })),
  )
  process.exitCode = 1
}
