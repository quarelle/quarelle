// Compare the same set of emitted files across distribution strategies.
// This is an additive payload model, not an estimate of compressed archives.
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { strict as assert } from 'node:assert'
const dir = resolve(process.argv[2])
const p = JSON.parse(readFileSync(join(dir, 'consumers.json'), 'utf8'))
const names = Object.keys(p).filter(
  n =>
    !['core', 'catalog', 'exportFormats'].includes(n) && !n.startsWith('ui-'),
)
const words = s => s.split(' ')
const functional = {
  Строки: words(
    'rowSelection rowSelectionModel rowGrouping rowGroupingModel rowExpanding rowExpandingModel rowPinning rowPinningModel treeLines rowActions',
  ),
  Колонки: words(
    'columnSorting columnSortingModel columnPinning columnSizing columnVisibility columnAggregation columnTotals textWrap',
  ),
  Поиск: words(
    'columnFiltering columnFilteringModel quickSearch quickSearchModel',
  ),
  Редактор: words(
    'cellEditing cellErrors cellSelection cellSelectionModel editHistory unsavedChanges valueChangeFlash',
  ),
  Меню: words('actionMenus headerActionMenu rowActionMenu contextMenu'),
  Загрузка: words(
    'serverRowModel pagination paginationModel infiniteScroll backToTop statusSummary failureLog',
  ),
  Перетаскивание: words('columnDragging rowDragging'),
  Экспорт: words('dataExport dataExportModel exportFormats'),
}
const scenarios = {
  'Своя панель': words('quickSearchModel columnSortingModel'),
  'Правка и выделение': words('cellSelection cellEditing'),
  'Выбор и видимость': words('rowSelection columnVisibility'),
  'Действия заголовка': words('columnSorting columnSizing headerActionMenu'),
  'Настройки представления': words(
    'quickSearch columnVisibility columnSorting',
  ),
  'Сводка с пагинацией': words(
    'rowSelection columnSorting columnFiltering columnVisibility headerActionMenu rowPinning rowActions rowActionMenu columnPinning rowGrouping rowExpandingModel columnAggregation quickSearch pagination statusSummary',
  ),
}
assert.deepEqual(
  Object.values(functional).flat().sort(),
  [...names, 'exportFormats'].sort(),
)
const all = [...names, 'exportFormats']
const cache = new Map()
function measure(set) {
  let bytes = 0
  for (const x of set) {
    if (!cache.has(x)) cache.set(x, statSync(join(dir, 'raw', x)).size)
    bytes += cache.get(x)
  }
  return bytes
}
const ids = roots =>
  new Set(roots.flatMap(n => Object.keys(p[n])).filter(x => !p.core[x]))
const delta = (a, b) => new Set([...a].filter(x => !b.has(x)))
const catalog = ids(['catalog'])
for (const n of all) assert(!delta(ids([n]), catalog).size, n)
const expensive = files =>
  [
    ...new Set(
      [...files].flatMap(x =>
        [
          x.includes('react-day-picker/') ? 'Calendar' : null,
          x.includes('@dnd-kit/') ? 'DnD' : null,
          x.endsWith('/xlsxBuild.js') ? 'XLSX' : null,
          x.includes('country-flag-icons') ? 'Flags' : null,
        ].filter(Boolean),
      ),
    ),
  ]
    .sort()
    .join()
const union = (a, b) => new Set([...a, ...b])
const groups = Object.values(functional)
function cluster(limit) {
  const hybrid = all.map(n => [n])
  // Merge only when every individual user pays at most the limit extra.
  // Avoid pulling a new expensive subsystem even for small archives.
  for (;;) {
    let best
    const sets = hybrid.map(ids)
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++) {
        if (
          !groups.some(
            g => g.includes(hybrid[i][0]) && g.includes(hybrid[j][0]),
          )
        )
          continue
        const a = sets[i],
          b = sets[j]
        if (expensive(a) !== expensive(b)) continue
        const combined = union(a, b)
        const members = [...hybrid[i], ...hybrid[j]]
        const cost =
          measure(combined) - Math.min(...members.map(n => measure(ids([n]))))
        if (cost > limit) continue
        const saved = measure(a) + measure(b) - measure(combined)
        if (
          !best ||
          saved > best.saved ||
          (saved === best.saved && cost < best.cost)
        )
          best = { i, j, saved, cost, members }
      }
    if (!best) break
    hybrid[best.i] = best.members
    hybrid.splice(best.j, 1)
  }
  return hybrid
}
const hybrid = cluster(64000)
const select = (ns, groups) =>
  ids(groups.filter(g => ns.some(n => g.includes(n))).flat())
const exportsOf = (n, includeCore) =>
  new Set(
    Object.entries(p[n])
      .filter(
        ([x]) =>
          x.startsWith('lib/ui/') &&
          !x.startsWith('lib/ui/icons/') &&
          (includeCore || !p.core[x]),
      )
      .flatMap(([, a]) =>
        a.filter(x => /^[A-Z][a-z]/.test(x) && !x.endsWith('Context')),
      ),
  )
const fields = Object.keys(p).filter(n =>
  /^ui-(.*field|text-area.*|calendar)$/.test(n),
)
const controls = words(
  'ui-checkbox ui-checkbox-group ui-radio-group ui-switch ui-segments ui-segmented-links',
)
const lists = words(
  'ui-select ui-select-trigger ui-combobox ui-list-box ui-list-box-skeleton',
)
function families(min) {
  const extra = []
  if (min.has('lib/ui/Calendar/TimeField.js')) extra.push(...fields)
  if (
    ['Radio', 'Checkbox', 'Segments'].some(n =>
      min.has('lib/ui/' + n + '/' + n + '.js'),
    )
  )
    extra.push(...controls)
  if (min.has('lib/ui/SelectTrigger/SelectTrigger.js')) extra.push(...lists)
  return union(min, ids(extra))
}
const kb = n => (n / 1000).toFixed(1).replace('.', ',')
const data = {}
for (const g of [
  all.map(n => [n]),
  cluster(32000),
  hybrid,
  cluster(128000),
  groups,
]) {
  const xs = names
    .map(n => measure(delta(select([n], g), ids([n]))))
    .sort((a, b) => a - b)
  const masks = new Set(
    [...catalog]
      .map(x =>
        g
          .flatMap((entries, i) => (entries.some(n => p[n][x]) ? [i] : []))
          .join(),
      )
      .filter(Boolean),
  )
  console.log(g.length, masks.size, kb((xs[21] + xs[22]) / 2), kb(xs.at(-1)))
}
const table = []
const cols = [
  'Фабрика',
  'Нужно',
  'Каталог +',
  'По функциям +',
  'Гибрид +',
  'Семейства UI +',
]
for (const [n, ns] of [
  ...all.map(n => [n, [n]]),
  ...Object.entries(scenarios),
]) {
  const min = ids(ns)
  const variants = [
    catalog,
    select(ns, groups),
    select(ns, hybrid),
    families(min),
  ]
  const over = variants.map(v => delta(v, min))
  const row = [measure(min), ...over.map(measure)]
  table.push([
    n,
    ...row.map((v, i) => kb(v) + ' / ' + (i ? over[i - 1] : min).size),
  ])
  data[n] = {
    roots: ns,
    bytes: row,
    files: [min.size, ...over.map(s => s.size)],
    heavy: [min, ...over].map(expensive),
    needed: [...min],
    extra: over.map(s => [...s]),
  }
}
function md(head, rows) {
  return [head, head.map(() => '---'), ...rows]
    .map(r => '| ' + r.join(' | ') + ' |')
    .join('\n')
}
const ui = all.map(n => {
  const extra = exportsOf(n, false)
  const common = [...exportsOf(n, true)].filter(x => !extra.has(x))
  return [
    n,
    [...extra].sort().join(', ') || '—',
    common.sort().join(', ') || '—',
  ]
})
const layout = g =>
  md(
    ['Группа', 'Состав', 'КБ'],
    Object.entries(g).map(([k, v]) => [k, v.join(', '), kb(measure(ids(v)))]),
  )
const result = [
  md(cols, table.slice(all.length)),
  md(cols, table.slice(0, all.length)),
  md(['Фабрика', 'Дополнительно', 'Уже в ядре'], ui),
  layout(functional),
  layout(Object.fromEntries(hybrid.map((g, i) => [i + 1, g]))),
].join('\n\n')
writeFileSync(join(dir, 'tables.md'), result)
writeFileSync(
  join(dir, 'cases.json'),
  JSON.stringify({ functional, hybrid, data }, null, 2),
)
console.log(
  names.length,
  hybrid.length,
  kb(measure(catalog)),
  expensive(catalog),
)
