// Research only. Run after audit-module-map and audit-import-directions.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
const read = name => JSON.parse(readFileSync('tmp/' + name + '.json', 'utf8'))
const r = read('module-map'),
  a = read('import-directions')
const key = f => a.consumersByPath[f]?.name ?? r.files[f].name
const files = Object.keys(r.files).filter(f => a.byName[key(f)] === 'ui')
const set = new Set(files)
const edges = [...r.edges, ...r.withinGroup].filter(e => set.has(e.path))
// Highest responsibility of each current group. The two view rows share a layer.
const roles = {
  model: 'selection-model load-more-policy',
  contract: 'group-form inline-content field-contract choice-contract',
  adapter:
    'web-animation popup-snapshot validation check-input component-roles ui-locale',
  view: 'ui-theme ui-artwork tooltip button-controls bubble placeholder checkbox-view field-frame field-layout collection-presentation segment-editing selection-display popup-surface select-trigger',
  widget:
    'alert calendar checkbox checkbox-group combobox date-field form list-item menu menu-sections numeric-field option-list panel-stack phone-field radio segmented-links segments select switch tag text-editing text-link time-field',
  entry: 'calendar-entry ui-entry',
}
const groups = Object.entries(roles).flatMap(([role, list]) =>
  list.split(' ').map(name => [name, role]),
)
const role = Object.fromEntries(groups)
assert.equal(groups.length, Object.keys(role).length)
assert.deepEqual(new Set(files.map(key)), new Set(Object.keys(role)))
const inside = edges.filter(e => set.has(e.target))
const ui = f => 'lib/ui/' + f
// Replace only the named imports with leaf contracts or focused helpers.
// These names model dependency targets, not new projects or physical packages.
const redirects = {
  'Popup/centerSelected.ts': 'popup-position',
  'Popup/useTriggerWidth.ts': 'popup-position',
  'Field/useClearFocus.ts': 'input-interaction',
  'Field/useClippedValue.ts': 'input-interaction',
  'Radio/useRadioNavigation.ts': 'radio-navigation',
}
function projected(e) {
  const name =
    e.target.startsWith('lib/ui/') &&
    redirects[e.target.slice('lib/ui/'.length)]
  return name || key(e.target)
}
function cycles(pairs) {
  const graph = new Map()
  for (const [x, y] of pairs) {
    if (!graph.has(x)) graph.set(x, new Set())
    graph.get(x).add(y)
  }
  const reach = new Map()
  for (const x of graph.keys()) {
    const seen = new Set([x])
    for (const y of seen) for (const z of graph.get(y) ?? []) seen.add(z)
    reach.set(x, seen)
  }
  const result = new Set()
  for (const [x, seen] of reach) {
    const component = [...seen].filter(y => reach.get(y)?.has(x)).sort()
    if (component.length > 1) result.add(component.join(' '))
  }
  return [...result].sort()
}
function analyze(target) {
  const pairs = inside
    .map(e => [key(e.path), target(e), e.kind])
    .filter(([x, y]) => y && x !== y)
  const links = [...new Set(pairs.map(([x, y]) => x + ' -> ' + y))].sort()
  return {
    cycles: cycles(pairs),
    codeCycles: cycles(pairs.filter(p => p[2] === 'code')),
    widgetLinks: links.filter(l =>
      l.split(' -> ').every(x => role[x] === 'widget'),
    ),
    upward: links.filter(l => {
      const [x, y] = l.split(' -> ')
      return role[x] === 'view' && role[y] === 'widget'
    }),
  }
}
// Follow only code imports inside UI, including lazy imports and reexports.
// A scope starts at every direct UI consumer, not at a bundle entry.
function viewReach(roots) {
  const reached = new Set(roots)
  for (const path of reached) {
    assert(set.has(path), path)
    for (const edge of inside)
      if (edge.path === path && edge.kind === 'code') reached.add(edge.target)
  }
  const names = [...new Set([...reached].map(key))].sort()
  return {
    files: [...reached].sort(),
    groups: names.filter(name => ['view', 'widget'].includes(role[name])),
  }
}
const consumers = Object.fromEntries(
  ['grid', 'plugins'].map(scope => [
    scope,
    viewReach(
      r.edges
        .filter(
          e =>
            e.kind === 'code' &&
            a.byName[key(e.path)] === scope &&
            set.has(e.target),
        )
        .map(e => e.target),
    ),
  ]),
)
const examples = Object.fromEntries(
  [
    'Popup/PopupSurface',
    'Popup/Popover',
    'Popup/Menu',
    'Select/Select',
    'Combobox/Combobox',
  ].map(path => [path, viewReach([ui(path + '.tsx')])]),
)
const viewGroups = [...roles.view.split(' '), ...roles.widget.split(' ')]
const byConsumer = Object.groupBy(viewGroups, name =>
  consumers.grid.groups.includes(name)
    ? 'grid'
    : consumers.plugins.groups.includes(name)
      ? 'pluginsOnly'
      : 'neither',
)
const result = {
  consumers,
  examples,
  byConsumer,
  files: files.length,
  css: files.filter(f => f.endsWith('.css')).length,
  groups: groups.length,
  roles,
  actual: analyze(e => key(e.target)),
  projected: analyze(projected),
  changes: inside
    .filter(e => projected(e) !== key(e.target))
    .map(e => [e.path, e.target, projected(e)]),
  grid: edges.filter(e => a.byName[key(e.target)] === 'grid'),
}
writeFileSync('tmp/ui-layers.json', JSON.stringify(result, null, 2) + '\n')
console.log(result.actual, result.projected, result.changes.length)
