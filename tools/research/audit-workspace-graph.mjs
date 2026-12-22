// Run after pnpm run build:packages. Optional argument: an unpacked consumer's node_modules/@quarelle.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'
import { checkFormRegistries } from '../../tests/consumers/check-form-registries.mjs'

import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const root = resolve(
  process.argv.slice(2).find(arg => !arg.startsWith('--')) ?? 'packages',
)
const entry = name => join(root, name, 'dist/index.js')
const require = createRequire(entry('core'))
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const esm = name => import(pathToFileURL(entry(name)).href)
const cjs = name => require(entry(name))
const providerTest = (from, to) => {
  const host = {}
  function Probe() {
    return to.useUiPortalContainer() === host ? 'shared' : 'split'
  }
  return renderToStaticMarkup(
    createElement(from.UiPortalProvider, { value: host }, createElement(Probe)),
  )
}
for (const [format, load] of [
  ['esm', esm],
  ['require', cjs],
]) {
  const primitives = await load('core-runtime')
  const ui = await load('ui')
  const changed = Object.keys(primitives).filter(k => primitives[k] !== ui[k])
  console.log(
    format,
    'different exports',
    changed,
    'portal',
    providerTest(primitives, ui),
  )
}
console.log(
  'Mixed ESM provider / CJS consumer',
  providerTest(await esm('core-runtime'), cjs('ui')),
)
console.log(
  'Mixed CJS provider / ESM consumer',
  providerTest(cjs('core-runtime'), await esm('ui')),
)
const names = ['core', 'plugins', 'ui', 'core-runtime', 'plugins-runtime']
const files = new Map()
const duplicates = new Map()
for (const name of names) {
  const dist = join(root, name, 'dist')
  for (const path of readdirSync(dist, { recursive: true })) {
    const key = path.replaceAll('\\', '/')
    if (!/\.(js|css)$/.test(key) || !/^(lib|vendor|node_modules)\//.test(key))
      continue
    const source = key.replace(/^.*node_modules\//, 'npm/')
    const file = join(dist, path).replaceAll('\\', '/')
    const info = { name, source, file }
    files.set(file, info)
    if (!duplicates.has(source)) duplicates.set(source, [])
    duplicates.get(source).push(info)
  }
}
const groups = {}
const overlap = []
for (const [source, items] of duplicates) {
  if (items.length < 2) continue
  const key =
    items.map(x => x.name).join('+') +
    ' ' +
    (source.startsWith('npm/')
      ? source.split('/')[1]
      : source.endsWith('.css')
        ? 'css'
        : 'local')
  const contents = items.map(i => readFileSync(i.file))
  const hashes = contents.map(x => createHash('sha256').update(x).digest('hex'))
  const group = (groups[key] ??= { paths: 0, identical: 0, bytes: 0 })
  group.paths++
  if (new Set(hashes).size === 1) group.identical++
  group.bytes += contents.reduce((s, x) => s + x.length, 0)
  if (
    contents.some(
      x => x.includes('createContext') || x.includes('new WeakMap('),
    )
  )
    console.log('State candidate', source)
  overlap.push({
    source,
    packages: items.map(x => x.name),
    identical: new Set(hashes).size === 1,
  })
}
console.table(groups)
console.log(
  'Total',
  overlap.length,
  'byte-identical',
  overlap.filter(x => x.identical).length,
)
if (process.env.AUDIT_DETAILS) console.log(JSON.stringify(overlap))
console.log(
  'scenario | JS gzip bytes | CSS gzip bytes | repeated paths | groups (rendered bytes across all copies)',
)
const grid = ['DataGrid', 'useCreateTable']
const editors = ['columnFiltering', 'cellEditing']
const fields = [
  'Calendar',
  'RadioGroup',
  'TimeField',
  'ListBox',
  'Checkbox',
  'Segments',
  'Form',
  'SelectTrigger',
]
const drag = ['columnDragging', 'rowDragging']
for (const [name, parts] of Object.entries({
  grid: { core: grid },
  sorting: { core: grid, plugins: ['columnSorting'] },
  pinOnly: { core: grid, plugins: ['rowPinning'] },
  pinning: { core: grid, plugins: ['rowPinning', ...drag] },
  dragRows: { core: grid, plugins: ['rowDragging'] },
  dragCols: { core: grid, plugins: ['columnDragging'] },
  dragBoth: { core: grid, plugins: drag },
  editors: { core: grid, plugins: editors },
  forms: { core: grid, ui: fields },
  combined: { core: grid, plugins: editors, ui: fields },
  list: { ui: ['ListBox'] },
  gridList: { core: grid, ui: ['ListBox'] },
  primitiveButton: { 'core-runtime': ['Button'] },
  full: { core: '*', plugins: '*', ui: '*', 'core-runtime': '*' },
})) {
  const imports = Object.entries(parts).map(
    ([pkg, keys], i) =>
      'import ' +
      (keys === '*' ? '* as m' + i : '{' + keys.join(',') + '}') +
      ' from ' +
      JSON.stringify(join(root, pkg, 'dist/index.js').replaceAll('\\', '/')) +
      '\n',
  )
  const exports = Object.values(parts)
    .map((keys, i) => (keys === '*' ? 'm' + i : keys.join(',')))
    .join(',')
  const code = imports.join('') + 'globalThis.audit=[' + exports + ']'
  const { output } = await build({
    configFile: false,
    root: resolve(root, 'core'),
    publicDir: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'audit',
        resolveId(id) {
          if (id === 'audit') return '\0audit'
        },
        load(id) {
          if (id === '\0audit') return code
        },
      },
    ],
    build: {
      write: false,
      reportCompressedSize: false,
      rollupOptions: { input: 'audit' },
    },
  })
  const included = new Map()
  let js = 0,
    css = 0
  for (const chunk of output) {
    if (chunk.type === 'asset') {
      if (chunk.fileName.endsWith('.css')) css += gzipSync(chunk.source).length
      continue
    }
    js += gzipSync(chunk.code).length
    for (const [id, m] of Object.entries(chunk.modules)) {
      const info = files.get(id)
      if (!info || !m.renderedLength) continue
      if (!included.has(info.source)) included.set(info.source, [])
      included
        .get(info.source)
        .push({ name: info.name, length: m.renderedLength })
    }
  }
  if (['grid', 'list', 'gridList', 'primitiveButton'].includes(name)) {
    const owners =
      included.get('vendor/tanstack-virtual/react-virtual/index.js') ?? []
    assert.deepEqual(
      owners.map(item => item.name),
      name === 'primitiveButton' ? [] : ['core-runtime'],
      name + ' virtualizer owners',
    )
  }
  const repeated = [...included].filter(([, items]) => items.length > 1)
  const stats = {}
  for (const [path, items] of repeated) {
    const key = path.startsWith('npm/')
      ? path.split('/')[1]
      : path.split('/').slice(0, 3).join('/')
    const group = (stats[key] ??= { count: 0, bytes: 0 })
    group.count++
    group.bytes += items.reduce((s, x) => s + x.length, 0)
  }
  console.log(name, js, css, repeated.length, JSON.stringify(stats))
  if (process.env.AUDIT_DETAILS) console.log(JSON.stringify(repeated))
}

if (process.argv.includes('--browser')) {
  const { chromium } = await import('playwright')
  const browser = await chromium.launch()
  try {
    await checkFormRegistries(root, browser)
    console.log('Calendar and form registries verified across ui and plugins')
  } finally {
    await browser.close()
  }
}
