// Tree-shaking плагинов (ADR 0010, IV3): потребитель, импортирующий один плагин из
// `@quarelle/plugins`, не получает в сборке кода остальных. Для каждого
// плагина собираем vite-приложение из одного импорта поверх `dist` и смотрим, модули
// каких плагинов (`dist/plugins/features/<плагин>/`) попали в сборку. Запуск: после
// `pnpm run build` — `pnpm run check:tree-shaking`. Интерфейс несёт свою модель
// (ADR 0120, MP11): ему разрешены модели по цепочке `entry.model`, модели интерфейс — нет.
// `DataGrid` с `useCreateTable` без плагинов не тянет модулей плагинов кроме базы, а размер
// его сборки после gzip держится в бюджете `tools/build/core-budget.json` (ADR 0163, LB3–LB4), импорта
// `@dnd-kit/*` в ней нет: перетаскивание — в плагинах (ADR 0168, DM2).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

import { getCountries } from 'libphonenumber-js/min'
import { build } from 'vite'
import { checkUiKit } from '../../tests/consumers/check-ui-kit.mjs'
import { reportGrid, staticChunks } from '../research/report-grid-bundle.mjs'

const root = process.cwd()

await checkUiKit()
const dist = resolve(root, 'packages/plugins/dist/index.js')
const distIndex = resolve(root, 'packages/core/dist/index.js')
const budgetPath = resolve(root, 'tools/build/core-budget.json')
/** Допуск бюджета: рост больше него роняет проверку, уменьшение — подсказка (LB4). */
const BUDGET_TOLERANCE = 0.01
const work = resolve(root, 'node_modules/.cache/check-tree-shaking')
rmSync(work, { recursive: true, force: true })
mkdirSync(work, { recursive: true })

const exported = await import(pathToFileURL(dist).href)
/** Экспорты-фабрики плагинов: вызов без аргументов даёт запись с `id`. */
const plugins = Object.entries(exported)
  .filter(([name, value]) => {
    if (/^(?:use)?[A-Z]/.test(name) || typeof value !== 'function') return false
    try {
      return typeof value()?.id === 'string'
    } catch {
      return false
    }
  })
  .map(([name]) => name)

/** Модели, которые несёт плагин: цепочка `entry.model` его записи. */
const modelsOf = name => {
  const ids = new Set()
  for (let model = exported[name]().model; model; model = model.model) {
    ids.add(model.id)
  }
  return ids
}

const PLUGIN_MODULE = /\/dist\/plugins\/features\/([^/]+)\//

const importPath = file => JSON.stringify(file.split('\\').join('/'))

/** Сборка приложения из одного импорта: каталоги плагинов в ней и размер после gzip. */
const bundle = async (name, source, exclude, plugins = []) => {
  const external = [
    /^react(\/|$)/,
    /^react-dom(\/|$)/,
    /^@tanstack\//,
    /^@dnd-kit\//,
  ]
  const entry = resolve(work, `${name}.js`)
  writeFileSync(entry, source)
  const result = await build({
    configFile: false,
    plugins,
    logLevel: 'silent',
    build: {
      write: false,
      minify: true,
      lib: { entry, formats: ['es'], fileName: name },
      rollupOptions: {
        external: exclude
          ? (id, importer) =>
              external.some(pattern => pattern.test(id)) ||
              exclude(id, importer)
          : external,
      },
    },
  })
  const chunks = (Array.isArray(result) ? result : [result])
    .flatMap(output => output.output)
    .filter(chunk => chunk.type === 'chunk')
  const pluginDirs = new Set(
    chunks
      .flatMap(chunk => chunk.moduleIds)
      .map(id =>
        PLUGIN_MODULE.exec(id.split('\\').join('/'))?.[1]?.replace(
          /-([a-z])/g,
          (_, letter) => letter.toUpperCase(),
        ),
      )
      .filter(Boolean),
  )
  const gzip = chunks.reduce(
    (sum, chunk) => sum + gzipSync(chunk.code).length,
    0,
  )
  const externals = new Set(
    chunks.flatMap(chunk => [...chunk.imports, ...chunk.dynamicImports]),
  )
  const modules = chunks.flatMap(chunk => chunk.moduleIds)
  const flagChunks = chunks.filter(chunk =>
    chunk.moduleIds.some(
      id => id.includes('country-flag-icons') && id.includes('.svg'),
    ),
  )
  return { plugins: pluginDirs, gzip, externals, modules, flagChunks, chunks }
}

const menuProviders = new Set([
  'actionMenus',
  'columnPinning',
  'rowPinning',
  'columnAggregation',
  'headerActionMenu',
  'rowActionMenu',
])
const menuModules = ids =>
  ids.filter(id =>
    /\/plugins\/action-menu\/src\/Action(Inline)?Menu\.js$/.test(
      id.replaceAll('\\', '/'),
    ),
  )

const failures = []
// Diagnostic only. Count emitted code, including lazy chunks, not type imports.
function reportPlugin(name, { chunks, gzip }) {
  if (!process.argv.includes('--plugin-report')) return
  const initial = [...staticChunks(chunks)].reduce(
    (sum, chunk) => sum + gzipSync(chunk.code).length,
    0,
  )
  const ui = new Set()
  for (const chunk of chunks) {
    for (const [id, module] of Object.entries(chunk.modules)) {
      if (
        module.renderedLength &&
        id.replaceAll('\\', '/').includes('/dist/ui/')
      )
        ui.add(id)
    }
  }
  console.log(
    `[plugin-report] ${name} initial=${initial} gzip=${gzip} uiModules=${ui.size}`,
  )
}
for (const name of plugins) {
  const result = await bundle(
    name,
    `import { ${name} } from ${importPath(dist)}\nconsole.log(${name})\n`,
  )
  reportPlugin(name, result)
  const included = result.plugins
  if (
    menuModules(result.modules).length !== (menuProviders.has(name) ? 2 : 0)
  ) {
    failures.push(`${name}: проверьте подключение меню действий через плагин`)
  }
  if (!included.has(name)) {
    failures.push(
      `${name}: в сборке нет модулей самого плагина — проверка его не видит`,
    )
    continue
  }
  const models = modelsOf(name)
  const leaked = [...included].filter(
    other => other !== name && !models.has(other),
  )
  if (leaked.length > 0) {
    failures.push(`${name}: в сборку попали ${leaked.join(', ')}`)
  }
}
const author = await bundle(
  'definePlugin',
  `import { definePlugin } from ${importPath(distIndex)}\nconsole.log(definePlugin)\n`,
)
if (menuModules(author.modules).length)
  failures.push('definePlugin загружает код меню действий')

// LB3–LB4: `DataGrid` без плагинов. База каталогов плагинов только сокращается.
const budget = JSON.parse(readFileSync(budgetPath, 'utf8'))
const gridSource = `import { DataGrid, useCreateTable } from ${importPath(distIndex)}\nconsole.log(DataGrid, useCreateTable)\n`
const grid = await bundle('dataGrid', gridSource)
const baseMenuModules = modules =>
  modules.filter(id =>
    id.replaceAll('\\', '/').includes('/node_modules/@base-ui/react/menu/'),
  )
const baseMenu = baseMenuModules(grid.modules)
if (baseMenu.length)
  failures.push('DataGrid без плагинов загружает меню Base UI: ' + baseMenu[0])
if (process.argv.includes('--preset-report')) {
  const { reportPresets } = await import('../research/report-presets.mjs')
  await reportPresets(bundle, gridSource, importPath(dist))
}
reportPlugin('DataGrid+useCreateTable', grid)
if (process.argv.includes('--plugin-report')) {
  reportPlugin(
    'useCreateTable',
    await bundle(
      'useCreateTable',
      `import { useCreateTable } from ${importPath(distIndex)}\nconsole.log(useCreateTable)\n`,
    ),
  )
}
// OAM4: не допустить возвращения резервного импорта даже при запасе по LB4.
if (menuModules(grid.modules).length)
  failures.push('DataGrid без плагинов содержит меню действий')
const provided = await bundle(
  'gridWithMenus',
  gridSource +
    `import { actionMenus, headerActionMenu, columnPinning } from ${importPath(dist)}\nconsole.log(actionMenus, headerActionMenu, columnPinning)\n`,
)
if (!baseMenuModules(provided.modules).length)
  failures.push('Сборка с actionMenus должна подключать меню Base UI')
if (
  baseMenuModules(
    [...staticChunks(provided.chunks)].flatMap(chunk => chunk.moduleIds),
  ).length
)
  failures.push(
    'Меню Base UI попало в начальную загрузку таблицы с actionMenus',
  )
const menus = provided.chunks.filter(
  chunk => menuModules(chunk.moduleIds).length,
)
if (
  menus.length !== 1 ||
  menuModules(provided.modules).length !== 2 ||
  staticChunks(provided.chunks).has(menus[0])
) {
  failures.push(
    'Несколько поставщиков меню должны использовать один отложенный чанк',
  )
}
if (process.argv.includes('--grid-report')) {
  await reportGrid(grid, pattern =>
    bundle('dataGrid', gridSource, (id, importer) =>
      Boolean(
        importer &&
        id.startsWith('.') &&
        pattern.test(resolve(dirname(importer), id).replaceAll('\\', '/')),
      ),
    ),
  )
}
// ADR 0279, 0290. Only numeric controls and PhoneField use Maskito.
const hasMask = result =>
  result.modules.some(id => /@maskito|useNumericMask/.test(id))
// ADR 0290. Phone metadata belongs to PhoneField only.
const hasPhone = result =>
  [...result.modules, ...result.externals].some(id =>
    /intl-tel-input|country-flag-icons|libphonenumber-js|@maskito[\\/]phone|[\\/]Field[\\/](?:phoneAdapter|countryFlagLoader)\./.test(
      id,
    ),
  )
if (hasPhone(grid)) failures.push('DataGrid импортирует телефонную маску')
if (hasMask(grid)) failures.push('DataGrid импортирует маску числового поля')
for (const name of [
  'Field',
  'TextField',
  'TextArea',
  'TextAreaPopover',
  'Select',
  'Combobox',
  'Calendar',
  'DateField',
  'DateTimeRangeField',
  'DateRangeField',
  'DateTimeField',
  'TimeField',
  'PhoneField',
  'NumberField',
  'DecimalField',
]) {
  const result = await bundle(
    name,
    'export { ' +
      name +
      ' } from ' +
      importPath(resolve(root, 'packages/ui/dist/index.js')),
  )
  console.log(
    '[check-tree-shaking] ' + name + ' — ' + result.gzip + ' байт gzip',
  )
  if (
    (name === 'DateField' || name === 'DateRangeField') &&
    result.modules.some(id =>
      /\/Calendar\/(?:DateTimeRangeField|DateTimeField|TimeField)\.js$/.test(
        id.replaceAll('\\', '/'),
      ),
    )
  )
    failures.push(name + ' включает редактор времени (ADR 0369, 0370)')
  if (name === 'PhoneField') {
    const flags = result.flagChunks
    const initial = staticChunks(result.chunks)
    const expected = getCountries().map(iso => iso + '.svg')
    const pending = new Set(expected)
    for (const chunk of flags) {
      const assets = chunk.moduleIds.filter(
        id => id.includes('country-flag-icons') && id.includes('.svg'),
      )
      const file = assets[0]?.match(/[\\/]([A-Z]{2}\.svg)\./)?.[1]
      if (
        !chunk.isDynamicEntry ||
        initial.has(chunk) ||
        assets.length !== 1 ||
        !pending.delete(file)
      )
        failures.push(
          'PhoneField: ожидался отдельный ленивый SVG в ' + chunk.fileName,
        )
    }
    if (!expected.length || pending.size)
      failures.push('PhoneField: неполный набор SVG ' + [...pending].join(', '))
    const lazyBytes = flags.reduce(
      (sum, chunk) => sum + gzipSync(chunk.code).length,
      0,
    )
    console.log(
      '[check-tree-shaking] PhoneField без флагов — ' +
        (result.gzip - lazyBytes) +
        ' байт gzip, флаги отдельно — ' +
        lazyBytes,
    )
  }
  if (hasPhone(result) !== (name === 'PhoneField'))
    failures.push('Неожиданные телефонные зависимости для ' + name)
  if (
    hasMask(result) !==
    (name === 'NumberField' || name === 'DecimalField' || name === 'PhoneField')
  )
    failures.push('Неожиданный состав маски для ' + name)
}
for (const name of [...grid.plugins].sort()) {
  if (!(name in budget.pluginModules)) {
    failures.push(`DataGrid без плагинов: в сборку попал плагин ${name}`)
  }
}
// DM2: перетаскивание — в плагинах, dnd-kit без них в сборку не попадает (ADR 0168).
for (const id of [...grid.externals].sort()) {
  if (id.startsWith('@dnd-kit/')) {
    failures.push(`DataGrid без плагинов: в сборке импорт ${id}`)
  }
}
// CH10, CH13: механика выделения ячеек, контекстного меню и линий дерева — в плагинах,
// без них в сборку не попадает (ADR 0170).
const FLAG_MECHANICS = [
  ['выделения ячеек', /cell-?selection|clipboard/i],
  ['контекстного меню', /context-?menu/i],
  ['линий дерева', /tree-?lines|tree-?branches/i],
  // PK11: список вариантов и календарь кита — только у плагинов (ADR 0183).
  ['списка вариантов кита', /\/ui\/list-box\//],
  ['календаря кита', /\/ui\/calendar\//],
]
for (const id of grid.modules) {
  const path = id.split('\\').join('/')
  // Только модули библиотеки: у Base UI свои модули меню в `dist/node_modules`.
  const at = path.search(/\/dist\/(?:ui|grid|runtime|plugins)\//)
  if (at < 0) continue
  const own = path.slice(at)
  for (const [name, pattern] of FLAG_MECHANICS) {
    if (pattern.test(own)) {
      failures.push(`DataGrid без плагинов: в сборке модуль ${name} ${path}`)
    }
  }
}
for (const [name, reason] of Object.entries(budget.pluginModules)) {
  if (!grid.plugins.has(name)) {
    failures.push(
      `DataGrid без плагинов: ${name} в сборке нет — уберите запись из core-budget.json`,
    )
  }
  if (reason.length < 10) {
    failures.push(`core-budget.json: у ${name} нет причины`)
  }
}
const limit = Math.floor(budget.gzipBytes * (1 + BUDGET_TOLERANCE))
if (grid.gzip > limit) {
  failures.push(
    `DataGrid без плагинов: ${grid.gzip} байт gzip больше бюджета ${budget.gzipBytes} + 1 % — новое значение записывают в core-budget.json осознанно`,
  )
} else if (grid.gzip < budget.gzipBytes * (1 - BUDGET_TOLERANCE)) {
  console.log(
    `[check-tree-shaking] DataGrid без плагинов — ${grid.gzip} байт gzip: меньше бюджета ${budget.gzipBytes}, снизьте запись в core-budget.json`,
  )
}
rmSync(work, { recursive: true, force: true })

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(`[check-tree-shaking] ${failure}`)
  }
  process.exit(1)
}
console.log(
  `[check-tree-shaking] OK — ${plugins.length} плагинов, импорт одного не тянет остальные; DataGrid без плагинов — ${grid.gzip} байт gzip (бюджет ${budget.gzipBytes})`,
)
