// Research inventory. Run after build:packages and audit-package-owners.mjs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'
import ts from 'typescript'
import { packageNames, packageEdges } from '../workspace/workspacePackages.ts'
import { auditSourceProjects } from './audit-source-projects.mjs'

const rows = JSON.parse(readFileSync('tmp/package-owners.json', 'utf8'))
const emitted = new Map()
for (const { path, owner } of rows) {
  if (!/^(lib|vendor)\//.test(path)) continue
  if (emitted.has(path)) throw Error('Multiple JS owners: ' + path)
  emitted.set(path, owner)
}
const assignments = new Map()
// Keep source ownership distinct from where Vite emits a JS wrapper.
const files = readdirSync('src', { recursive: true })
  .map(p => p.replaceAll('\\', '/'))
  .filter(
    p =>
      p !== 'styles/global.css' &&
      !/(^|\/)(__tests__|stories|__fixtures__|__mocks__|__benchmarks__)\/|\.(test|spec|stories)\./.test(
        p,
      ) &&
      /\.(tsx?|css)$/.test(p),
  )
const stem = p => p.replace(/\.(tsx?|css)$/, '').replace(/\.module$/, '')
const actual = p =>
  emitted.get(p.endsWith('.css') ? p + '.js' : stem(p) + '.js')
function assign(owner, groups) {
  for (const [name, pattern] of Object.entries(groups)) {
    const match = new RegExp('^(?:' + pattern + ')(?:/|$)')
    const matches = files.filter(p => {
      const path = stem(p).replace(/^lib\//, '')
      if (p.endsWith('/tokens.css')) return match.test('theme-tokens')
      if (!p.startsWith('lib/') && !p.startsWith('vendor/'))
        return match.test('entry/' + path)
      return match.test(
        path + (/\/Checkbox\.module\.css$/.test(p) ? '-style' : ''),
      )
    })
    if (!matches.length) throw Error('No matches: ' + name)
    for (const p of matches) {
      if (assignments.has(p)) throw Error('Two modules: ' + p)
      assignments.set(p, { name, owner })
    }
  }
}
assign('core', {
  'grid-entry': 'entry/gridCore',
  'grid-contracts': 'types',
  'grid-composition':
    'core/(commonFeature.*|coreState|createHooks|createSlots|createState|definePlugin|effectiveState|features|plugin.*|reactivity|renderSlots|renderVersion|useCreateTable|useTableEffects)',
  'grid-columns':
    'core/(autosize|column.*|createColumns|defaultColumn|displayColumns|flexColumns|headerGroups|headerSpans|headSizes|servicePresence|useControlledLayout)',
  'grid-values': 'core/(cellValue|dataTypeFormat|dataTypes|lookup)',
  'grid-rows':
    'core/(bodyContributions|bodyEdges|dataChanges|dataMode|expandAll|incrementalCoreRowModel|pagination|rowChanges|rowEngine|rowHierarchy|rowNesting|rowPosition|rowSelectionAll|rowSource|rowSourceWindow)',
  'grid-writes':
    'core/(cellWrites|drafts|rowTransactions|touchedCell|transactionOutcome)',
  'grid-viewport':
    'core/(dataFollow|fastScroll|rowHeights|rowListFollow|rowSizes|scroll.*|stickyGeometry|virtualization)|grid/(columnWindow|VirtualCenterSpacer|useScrollbarWidthVar|useRowHeights|rowPortions|rowsGetter)',
  'grid-keyboard':
    'core/(announcer|cancelInteraction|inertProp|inputModality|keyboard.*|shortcuts|widgetNavigation)|grid/(LiveRegion|Shortcuts|treeAria)',
  'grid-actions':
    'core/(actionOwners|actions|debugActions|dragSession|headerActions|lazyOpening|lazyPlaceholder|panels)|util/menuModel|grid/(headerActions|handleMenu|useDragPointerY)',
  'grid-feedback':
    'core/(cancellation|failures|flashes|highlights|loadError|loadingDisplay|serverActions|skeletonOptions|statusIndicators|stubs)|grid/(CellFailureMark|flash.*|highlight|loadError|PendingRow|SkeletonBody|skeleton.*|stubs|useLoadingDisplay|useSkeleton.*)|grid/controls/(CellIssue|LinearProgress|LoadMoreError|Question|StatusIcon)',
  'grid-chrome':
    'core/(panelContext|footer|statusBar|tableView|toolbar|useVisibleViewSettingsSections|viewSettings)|grid/(CustomPanel|Footer.*|SettingsPanels|StatusBar|Toolbar|ViewSettings)|grid/controls/ToolbarButton',
  'grid-localization': 'core/localization|grid/GridLocaleProvider',
  'grid-appearance':
    'core/(iconReference|fieldRoles|rowMotionTiming)|grid/(ActionPlacement|icons|gridTheme|columnMotion|rowMotion|rowReveal)|grid/controls/(components|cellControls)|grid/theme/(index|themeSource|themeTokens|types)',
  'grid-overflow':
    'core/overflowText|grid/(FullTextPopover|OverflowTooltip|tooltip)',
  'grid-rendering':
    'grid/(Body.*|cell.*|CellWrapper.*|columnSizes|DataGrid.*|dataGridTypes|getTableHeight|Head.*|headCellParams|layout|PinnedEdgesAttribute|pluginWrappers|RightFillerBodyColumn|rowCells|ScrollingAttribute|StickyRows|TableEndRow|useCalculateColumnSizes|useControlColumnSizes|useFlexColumns)',
})
assign('plugins', {
  'plugin-entry':
    'plugins/index|entry/(plugins|standardPlugins|labelSets|actionMenuPlugins|drag)',
  'plugin-drag': 'shared/(dnd|dragOverlay|edgeScroll|rowMoves)',
  'plugin-selection': 'shared/(SelectionRequest|fillSeries)',
  'plugin-toolbar':
    'plugins/panelControls|shared/(panelControls|openStatusSource|toolbarPlacement|transformSection|statusIndicators)',
  'tree-decoration': 'shared/treeLines',
  'plugin-menus': 'shared/(actionMenu|handleMenu|popup|ProductActionMenu)',
  'plugin-values':
    'shared/(cellValues|numericUnit|calendar|wallTime|options)|util/parseNumber',
  'plugin-operations':
    'shared/(cellHooks|failedAttempts|featureController|objectPending|objectTarget|ownWrites)|util/(oneCommit|randomId|useDebouncedCallback)',
  'plugin-row-models':
    'shared/(aggregation|filtering|rowModels|rowPinning|serverAggregations)|util/timeSlice',
})
for (const folder of readdirSync('src/lib/plugins', {
  withFileTypes: true,
}).filter(d => d.isDirectory())) {
  const name = folder.name.replace(/[A-Z]/g, c => '-' + c.toLowerCase())
  assign('plugins', { ['feature-' + name]: 'plugins/' + folder.name })
}
assign('core-runtime', {
  virtualization: 'vendor/tanstack-virtual',
  decimal: 'util/decimal',
  'react-bindings':
    'util/(reactVersion|useIsomorphicLayoutEffect|useLatest|useSyncExternalStore)|ui/(roleTypes|assignRef|composition|useRoleComponent)',
  'async-loading': 'util/(thenable|preloadable)',
  diagnostics: 'util/logger',
  motion: 'ui/(animateUi|usePresence)|util/cssTime',
  'ui-locale': 'ui/UiLocaleProvider|ui/Popup/PortalLanguage',
  'icon-contract': 'util/iconComponent',
  'ui-theme':
    'theme-tokens|ui/(theme/(theme|themeTokens|portalContainer|portalTheme)|typography|visuallyHidden|ringStates|choiceLabel)',
  'ui-artwork':
    'ui/icons/(EmptyStateIllustration|emptyStateSvg|loadErrorSvg|uiIcons)',
  'button-controls':
    'ui/(Button|IconButton|buttonStates/(index|appearance|useButtonStates|useErrorFlash))',
  alert: 'ui/Alert',
  bubble: 'ui/Bubble',
  placeholder: 'ui/(Stub|Skeleton|Spinner)',
  'list-item': 'ui/ListItem',
  tooltip: 'ui/Tooltip|util/longPress',
  'popup-surface':
    'ui/Popup/(ActionMenu|finalFocus|ItemButton|.*Context|navigationItemProps|offset|nestedPopup|Popover|Popup|Popup.*|scrollFade|tokens|usePanelBody|usePopupExit|useScrollFade)|util/levelSnapshot',
  'field-contract': 'ui/Field/(fieldProps|textProps)',
  'choice-contract':
    'ui/Checkbox/checkboxProps|ui/Switch/switchProps|ui/selection/choiceProps',
  'field-frame':
    'ui/Field/(Field|FieldError|SearchField|SearchMatch|FieldContext|TextAreaContext|tokens)|util/searchMatch',
  'checkbox-view':
    'ui/Checkbox/(Checkbox-style|CheckboxContext|CheckboxView|tokens)',
})
assign('plugins-runtime', {
  validation: 'ui/Form/validation',
  'check-input': 'ui/Form/useCheckInput',
  'field-layout': 'ui/Field/(FieldLayout|useFieldForm|useFieldMessage)',
  calendar:
    'ui/Calendar/(Calendar|calendarDates|calendarLocale|calendarTypes|tokens)',
  'time-field': 'ui/Calendar/(TimeField|timeValue)',
  'segment-editing':
    'ui/Calendar/(dateSegments|useSegmentEdit|useSegmentValidation)',
  'selection-model': 'ui/selection/(groupKeys|selectionModel)',
  'collection-presentation':
    'ui/selection/(collection|SelectionFeedback|useCollectionPresentation|optionContent)',
  'option-list': 'ui/ListBox|util/shouldLoadMore',
  'number-format': 'util/(percent|measure)',
  'menu-sections':
    'ui/Popup/(centerSelected|MenuParts|MenuSections|useTriggerWidth)',
  radio: 'ui/Radio',
  checkbox: 'ui/Checkbox/Checkbox',
  'select-trigger': 'ui/SelectTrigger',
  segments: 'ui/Segments/(Segments|tokens)',
})
assign('ui', {
  'ui-entry': 'entry/uiKit',
  'search-field': 'ui/SearchField',
  'date-field': 'ui/Calendar/Date.*',
  'calendar-entry': 'ui/Calendar/index',
  'phone-field': 'ui/Field/(Phone.*|phoneAdapter|countryFlagLoader)',
  'text-editing':
    'ui/Field/(TextField|TextArea|TextAreaPopover|useClearFocus|useClippedValue|useTextControl)',
  form: 'ui/Form/Form',
  'numeric-field': 'ui/NumericField',
  menu: 'ui/Popup/Menu',
  'panel-stack': 'ui/Popup/PanelStack',
  'selection-display':
    'ui/selection/(SelectionSummary|useListPopup|useSelectionSummary)',
  'checkbox-group': 'ui/Checkbox/CheckboxGroup',
  combobox: 'ui/Combobox',
  select: 'ui/Select',
  'segmented-links': 'ui/Segments/(index|SegmentedLinks)',
  switch: 'ui/Switch/(Switch|index)',
  tag: 'ui/Tag',
  'text-link': 'ui/TextLink',
})
const missing = files.filter(p => !assignments.has(p))
if (missing.length) throw Error('Missing: ' + missing.join(', '))
for (const p of files) {
  const a = assignments.get(p)
  a.actual = actual(p)
  if (a.actual && a.owner !== a.actual)
    console.log('Reassign', p, a.actual, '->', a.owner)
}
const withinGroup = []
const externalLinks = []
const edges = [],
  unresolved = [],
  external = new Map()
for (const [path, a] of assignments) {
  const text = readFileSync('src/' + path, 'utf8')
  const types = new Set()
  const runtime = new Set()
  if (!path.endsWith('.css')) {
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest)
    for (const node of source.statements) {
      if (
        (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly) ||
        (ts.isExportDeclaration(node) &&
          node.isTypeOnly &&
          node.moduleSpecifier)
      )
        types.add(node.moduleSpecifier.text)
      else if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier
      )
        runtime.add(node.moduleSpecifier.text)
    }
  }
  const imports = path.endsWith('.css')
    ? [...text.matchAll(/(?:@import|from)\s+['"]([^'"]+)/g)].map(m => m[1])
    : ts.preProcessFile(text, true, true).importedFiles.map(i => i.fileName)
  for (const spec of new Set(imports)) {
    if (!spec.startsWith('.') && !spec.startsWith('@/')) {
      const id = spec
        .split('/')
        .slice(0, spec.startsWith('@') ? 2 : 1)
        .join('/')
      if (!external.has(id)) external.set(id, new Set())
      external.get(id).add(a.name)
      externalLinks.push({ path, spec })
      continue
    }
    const root = (
      spec.startsWith('@/')
        ? spec.slice(2)
        : posix.join(posix.dirname(path), spec)
    ).split('?')[0]
    const target = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
      .map(ext => root + ext)
      .find(k => assignments.has(k))
    if (!target) {
      unresolved.push({ path, spec })
      continue
    }
    const b = assignments.get(target)
    const links = a.name === b.name ? withinGroup : edges
    links.push({
      kind:
        types.has(spec) && !runtime.has(spec)
          ? 'type'
          : target.endsWith('.css')
            ? 'style'
            : 'code',
      from: a.name,
      to: b.name,
      path,
      target,
      allowed: a.owner === b.owner || packageEdges[a.owner].includes(b.owner),
    })
  }
}
const modules = [...new Set([...assignments.values()].map(x => x.name))].sort()
function groups(links, nodes = modules) {
  const reach = new Map(nodes.map(m => [m, new Set()]))
  for (const { from, to } of links) reach.get(from).add(to)
  for (const set of reach.values())
    for (const dep of set) for (const d of reach.get(dep)) set.add(d)
  return nodes
    .map(m => nodes.filter(n => reach.get(m).has(n) && reach.get(n).has(m)))
    .filter((g, i) => g.length && g[0] === nodes[i])
}
const coreFiles = files.filter(path => assignments.get(path).owner === 'core')
const sourceProjects = auditSourceProjects(
  assignments,
  [...edges, ...withinGroup],
  externalLinks,
  groups,
)
writeFileSync(
  'tmp/source-projects.json',
  JSON.stringify(sourceProjects, null, 2),
)
console.log(
  'Source cycles (including types):',
  sourceProjects.cycles.map(c => c.files.length),
)
if (sourceProjects.violations.length) {
  console.error('Source project boundaries:', sourceProjects.violations)
  process.exitCode = 1
}
const coreCodeCycles = groups(
  [...edges, ...withinGroup]
    .filter(
      e =>
        e.kind === 'code' &&
        assignments.get(e.path).owner === 'core' &&
        assignments.get(e.target).owner === 'core',
    )
    .map(e => ({ from: e.path, to: e.target })),
  coreFiles,
)
// Проверяем именно декларации поставки: TypeScript удаляет часть импортов
// исходников и добавляет ссылки import() для выведенных типов.
function auditCoreDeclarations() {
  const root = 'packages/core/dist'
  const declarations = new Set(
    readdirSync(root, { recursive: true })
      .map(path => path.replaceAll('\\', '/'))
      .filter(path => path.endsWith('.d.ts')),
  )
  if (!declarations.has('index.d.ts'))
    throw Error('Build core before the audit')
  const links = []
  for (const from of declarations) {
    const source = ts.createSourceFile(
      from,
      readFileSync(posix.join(root, from), 'utf8'),
      ts.ScriptTarget.Latest,
    )
    function visit(node) {
      const specifier = ts.isImportTypeNode(node)
        ? node.argument.literal?.text
        : node.moduleSpecifier?.text
      if (specifier?.startsWith('.')) {
        const path = posix.join(posix.dirname(from), specifier)
        const base = path.replace(/\.js$/, '')
        const to = [base + '.d.ts', base + '/index.d.ts', path].find(file =>
          declarations.has(file),
        )
        if (!to)
          throw Error('Unresolved declaration: ' + from + ' -> ' + specifier)
        links.push({ from, to })
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  return {
    files: declarations.size,
    links: links.length,
    cycles: groups(links, [...declarations]),
  }
}
const coreDeclarations = auditCoreDeclarations()
console.log('Core declarations:', coreDeclarations)
if (coreDeclarations.cycles.length) process.exitCode = 1
const cycles = groups(edges),
  codeCycles = groups(edges.filter(e => e.kind === 'code'))
const remaining = groups(edges.filter(e => e.allowed))
const boundary = edges.filter(e => !e.allowed)
const catalog = Object.fromEntries(
  packageNames.map(pkg => [
    pkg,
    modules.filter(m =>
      [...assignments.values()].some(a => a.owner === pkg && a.name === m),
    ),
  ]),
)
const delivery = Object.fromEntries(
  packageNames.map(pkg => [pkg, readdirSync('packages/' + pkg + '/src')]),
)
if (unresolved.length) throw Error(JSON.stringify(unresolved))
const vendors = {}
for (const row of rows.filter(r => r.path.startsWith('npm/'))) {
  const vendor = (vendors[row.group] ??= {})
  vendor[row.owner] = (vendor[row.owner] ?? 0) + row.bytes
}
const resources = { 'country-flag-icons': 'phone-field' }
const report = {
  resources,
  vendors,
  catalog,
  delivery,
  files: Object.fromEntries(
    [...assignments].sort(([a], [b]) => a.localeCompare(b)),
  ),
  external: Object.fromEntries(
    [...external].map(([k, v]) => [k, [...v].sort()]),
  ),
  edges,
  withinGroup,
  cycles,
  codeCycles,
  coreCodeCycles,
  coreDeclarations,
  remaining,
  boundary,
  unresolved,
}
writeFileSync('tmp/module-map.json', JSON.stringify(report, null, 2))
console.log(
  files.length,
  modules.length,
  'edges',
  edges.length,
  'unresolved',
  unresolved.length,
  'boundaries',
  boundary.length,
)
console.log(
  'Connected groups with cycles',
  cycles.map(g => g.length),
  'within owners',
  remaining.map(g => g.length),
)
const lines = [
  '# Каталог логических модулей Quarelle',
  '',
  '[Выводы и методика](module-ownership.md). Снимок для ревью. Раздел задаёт целевого владельца, текущие пути даны относительно src. Полная раскладка по файлам доступна в tmp/module-map.json после запуска проверки.',
  '',
]
for (const [pkg, names] of Object.entries(catalog)) {
  lines.push(
    '## ' + pkg,
    '',
    '| Модуль | Файлов | Пример исходника |',
    '| --- | ---: | --- |',
  )
  for (const name of names) {
    const paths = files.filter(p => assignments.get(p).name === name).sort()
    const sample =
      paths.find(p => p.endsWith('/' + p.split('/').at(-2) + '.tsx')) ??
      paths.find(p => p.endsWith('.tsx')) ??
      paths.find(p => p.endsWith('.ts')) ??
      paths[0]
    lines.push('| `' + name + '` | ' + paths.length + ' | `' + sample + '` |')
  }
  lines.push('')
}
writeFileSync('tmp/module-catalog.md', lines.join('\n'))

const baseTypeImports = edges.filter(e => e.from === 'grid-contracts')
if (baseTypeImports.length) {
  console.error('Unexpected dependencies of TanStack types:', baseTypeImports)
  process.exitCode = 1
}
if (coreCodeCycles.length) {
  console.error('Unexpected core file cycles:', coreCodeCycles)
  process.exitCode = 1
}
if (boundary.length) {
  console.table(
    boundary.map(({ path, target, kind }) => ({ path, target, kind })),
  )
  process.exitCode = 1
}
