// Model proposed npm ownership on the emitted JS/CSS graph. No package writes.
import { readFileSync, statSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
const dir = resolve(process.argv[2])
const read = name => readFileSync(join(dir, name), 'utf8')
const p = JSON.parse(read('distribution.json'))
const { info } = JSON.parse(read('graph.json'))
const split = s => s.split(' ')
const plugins = {
  sorting: 'columnSorting columnSortingModel',
  search:
    'quickSearch quickSearchModel columnFilteringModel useQuickSearchController',
  filters: 'columnFiltering',
  editing: 'cellEditing',
  'edit-history':
    'editHistory useEditHistory unsavedChanges valueChangeFlash cellErrors',
  'cell-selection':
    'cellSelection cellSelectionModel cellRangesToHtml cellRangesToTsv hasSelectedCells',
  'row-selection': 'rowSelection rowSelectionModel ROW_SELECTION_COLUMN_ID',
  hierarchy:
    'rowGrouping rowGroupingModel rowExpanding rowExpandingModel treeLines ROW_EXPANDING_COLUMN_ID',
  'row-pinning': 'rowPinning rowPinningModel',
  columns:
    'columnVisibility useColumnVisibilityController columnTotals textWrap',
  'column-sizing': 'columnSizing',
  'column-actions': 'columnPinning columnAggregation',
  menus:
    'actionMenus contextMenu headerActionMenu rowActionMenu rowActions ROW_ACTIONS_COLUMN_ID',
  pagination: 'pagination paginationModel usePaginationController',
  loading: 'serverRowModel infiniteScroll backToTop statusSummary failureLog',
  drag: 'columnDragging rowDragging ROW_DRAGGING_COLUMN_ID',
  export: 'dataExport dataExportModel exportFormats',
}
const ui = {
  'ui-calendar': 'calendar time-field',
  'ui-date-fields':
    'date-field date-time-field date-range-field date-time-range-field',
  'ui-phone': 'phone-field',
  'ui-numeric': 'number-field',
  'ui-menu': 'menu',
  'ui-choice':
    'radio-group checkbox checkbox-group segments segmented-links switch',
  'ui-list': 'list-box list-box-skeleton select-trigger',
  'ui-fields': 'field text-area text-field form text-area-popover',
  'ui-select': 'select combobox tag',
  'ui-primitives':
    'button bubble text-link icon-button skeleton spinner stub empty-state alert tooltip popover navigation-item list-item panel-stack',
}
const roots = {
  core: ['core'],
  ...Object.fromEntries(Object.entries(plugins).map(([k, v]) => [k, split(v)])),
  ...Object.fromEntries(
    Object.entries(ui).map(([k, v]) => [k, split(v).map(n => 'ui-' + n)]),
  ),
}
const assigned = Object.values(roots).flat()
assert.deepEqual(
  assigned.sort(),
  Object.keys(p)
    .filter(
      n =>
        !['catalog', 'ui', 'countViewSettingsValue', 'allLabelSets'].includes(
          n,
        ),
    )
    .sort(),
)
const uses = new Map()
for (const [k, names] of Object.entries(roots))
  for (const n of names)
    for (const id in p[n]) {
      if (!uses.has(id)) uses.set(id, new Set())
      uses.get(id).add(k)
    }
for (const id of Object.keys(p.ui))
  if (![...(uses.get(id) ?? [])].some(n => n.startsWith('ui-')))
    uses.set(id, new Set([...(uses.get(id) ?? []), 'ui-primitives']))
for (const id of Object.keys(p.catalog))
  if (!uses.has(id)) uses.set(id, new Set(['plugins']))
// Track static re-exports too. Split the catalog wrapper by named export at source.
const refs = id =>
  !id.endsWith('.js')
    ? []
    : [
        ...(id === 'standardPlugins.js'
          ? ['actionMenuPlugins.js']
          : (info[id] ?? [])),
        ...[...read('raw/' + id).matchAll(/['"]#qrl-css\/([^'"]+)['"]/g)].map(
          x => x[1],
        ),
      ]
const included = new Map()
function walk(id, k) {
  if (!info[id] && !id.endsWith('.css')) return
  if (!included.has(id)) included.set(id, new Set())
  if (included.get(id).has(k)) return
  included.get(id).add(k)
  for (const ref of refs(id)) walk(ref, k)
}
for (const [id, ns] of uses) for (const k of ns) walk(id, k)
uses.clear()
for (const [id, ns] of included) uses.set(id, ns)
const owners = new Map()
const files = {},
  edges = {}
const group = key => {
  files[key] ??= []
  edges[key] ??= new Set()
}
for (const key of [...Object.keys(roots), 'ui', 'plugins']) group(key)
const isUI = k => k.startsWith('ui-')
function owner(names, id) {
  if (names.length > 1)
    names = names.filter(n => !['plugins', 'ui'].includes(n))
  const widgets = names.filter(
    k => isUI(k) && !(k === 'ui-date-fields' && names.includes('ui-calendar')),
  )

  if (names.includes('core')) return widgets.length ? 'ui-primitives' : 'core'
  const clients = names.filter(x => !isUI(x))
  if (widgets.length) {
    if (widgets.includes('ui-primitives')) return 'ui-primitives'
    if (
      names.length === 2 &&
      names.includes('ui-phone') &&
      names.includes('editing')
    )
      return 'combobox-runtime'
    if (
      names.length === 2 &&
      names.includes('ui-phone') &&
      names.includes('ui-numeric')
    )
      return 'mask-runtime'
    if (id.startsWith('lib/util/')) return 'ui-primitives'
    if (!clients.length && widgets.length === 1) return widgets[0]
    if (
      !clients.length &&
      widgets.every(x =>
        ['ui-phone', 'ui-numeric', 'ui-fields', 'ui-select'].includes(x),
      )
    )
      return 'ui-fields'
    if (widgets.length === 1 && ['ui-menu', 'ui-choice'].includes(widgets[0]))
      return widgets[0]
    if (
      widgets.length === 1 &&
      widgets[0] === 'ui-calendar' &&
      clients.every(n => ['filters', 'editing'].includes(n))
    )
      return 'ui-calendar'
    if (
      clients.every(n => ['filters', 'editing', 'pagination'].includes(n)) &&
      widgets.every(x => ['ui-calendar', 'ui-list', 'ui-select'].includes(x))
    )
      return 'ui-list'
    return 'ui-shared'
  }
  if (names.length === 1) return names[0]
  if (
    names.every(k =>
      [
        'menus',
        'column-actions',
        'row-pinning',
        'drag',
        'column-sizing',
      ].includes(k),
    )
  )
    return 'menu-runtime'
  if (names.every(k => ['search', 'filters'].includes(k))) return 'filter-model'
  return 'plugin-runtime'
}
for (const [id, set] of uses) {
  const key = owner([...set], id)
  group(key)
  files[key].push(id)
  owners.set(id, key)
}
const add = (a, b) => {
  if (b && a !== b) edges[a].add(b)
}
for (const [id, names] of uses)
  for (const name of names) add(name, owners.get(id))
for (const name of Object.keys(plugins)) {
  add(name, 'core')
  add('plugins', name)
}
for (const name of Object.keys(ui)) add('ui', name)

for (const [id, key] of owners) {
  if (!id.endsWith('.js')) continue
  for (const ref of refs(id)) {
    const dep = owners.get(ref)
    if (!dep || key === dep) continue
    add(key, dep)
  }
}
const bytes = list =>
  list.reduce((s, x) => s + statSync(join(dir, 'raw', x)).size, 0)
const paths = {}
for (const key of Object.keys(edges)) {
  const set = new Set([key])
  for (const n of set) for (const d of edges[n]) set.add(d)
  paths[key] = [...set]
}
for (const [key, deps] of Object.entries(edges)) {
  for (const d of deps)
    assert(!paths[d].includes(key), 'Cycle: ' + key + ' -> ' + d)
}
const flat = ns => [...new Set(ns.flatMap(k => paths[k]))]
const installed = ns => flat(ns).flatMap(k => files[k])
const heavy = {
  calendar: /node_modules\/(react-day-picker|date-fns)\/|lib\/ui\/Calendar\//,
  phone: /node_modules\/(libphonenumber-js|country-flag-icons)\//,
  drag: /node_modules\/@dnd-kit\//,
  xlsx: /\/xlsxBuild\.js$/,
  mask: /node_modules\/@maskito\//,
}
const detect = ids =>
  Object.keys(heavy).filter(key => ids.some(x => heavy[key].test(x)))
for (const k of Object.keys(plugins)) {
  const list = paths[k]
  assert.deepEqual(
    list.filter(n => plugins[n]),
    [k],
    k,
  )
  assert(!list.includes('ui') && !list.includes('plugins'), k)
  assert.deepEqual(
    detect(installed([k])),
    {
      filters: ['calendar'],
      editing: ['calendar'],
      drag: ['drag'],
      export: ['xlsx'],
    }[k] ?? [],
    k,
  )
}
assert.deepEqual(paths.core.sort(), ['core', 'ui-primitives'])
for (const [k, v] of Object.entries(ui)) {
  assert(!paths[k].includes('core') && !paths[k].includes('plugins'))
  for (const n of split(v))
    for (const id in p['ui-' + n]) assert(paths[k].includes(owners.get(id)), id)
}
assert(
  !paths.plugins.includes('ui-phone') && !paths.plugins.includes('ui-numeric'),
)
for (const id in p.catalog) assert(paths.plugins.includes(owners.get(id)), id)
for (const id in p.ui) assert(paths.ui.includes(owners.get(id)), id)
assert.equal(uses.size, Object.values(files).flat().length)
const base = bytes(installed(['core']))
const summary = {}
for (const list of [
  ...Object.keys(files).map(k => [k]),
  ['sorting', 'search', 'pagination', 'row-selection'],
  ['filters', 'editing'],
  ['ui', 'plugins'],
]) {
  const ids = installed(list)
  const total = bytes(ids)
  const name = list.join('+')
  const deps = flat(list)
  const row = {
    count: deps.length,
    bytes: total,
    delta: deps.includes('core') ? total - base : null,
    features: detect(ids),
    deps,
  }
  summary[name] = row
  console.log(
    name,
    row.count,
    Math.round(total / 1000),
    Math.round(row.delta / 1000),
    row.features.join(),
  )
}
writeFileSync(
  join(dir, 'boundaries.json'),
  JSON.stringify({ roots, files, summary }, null, 2),
)
