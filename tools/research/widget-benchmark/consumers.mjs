// Run against the unpartitioned graph.mjs output. No npm installation.
import { build } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, posix, resolve } from 'node:path'
import { strict as assert } from 'node:assert'
const root = resolve(process.argv[2])
const distribution = process.argv.includes('--distribution')
const { info, starts } = JSON.parse(
  readFileSync(join(root, 'graph.json'), 'utf8'),
)
const files = new Map()
function read(id) {
  if (!files.has(id)) files.set(id, readFileSync(join(root, 'raw', id), 'utf8'))
  return files.get(id)
}
const other =
  'ROW_DRAGGING_COLUMN_ID ROW_SELECTION_COLUMN_ID ROW_EXPANDING_COLUMN_ID ROW_ACTIONS_COLUMN_ID allLabelSets cellRangesToHtml cellRangesToTsv countViewSettingsValue exportFormats hasSelectedCells useColumnVisibilityController useEditHistory usePaginationController useQuickSearchController'.split(
    ' ',
  )
const names = [
  ...read('plugins.js')
    .split('export {')
    .at(-1)
    .matchAll(/\bas (\w+)/g),
]
  .map(x => x[1])
  .filter(x => !other.includes(x))
assert(names.includes('columnSorting'))
const output = {}
for (const name of [
  'core',
  'catalog',
  ...names,
  ...(distribution ? [...other, 'ui'] : ['exportFormats']),
  ...Object.keys(starts).filter(n => n.startsWith('ui-')),
]) {
  const entry =
    name === 'ui' || name.startsWith('ui-')
      ? name + '.js'
      : name === 'core'
        ? 'core.js'
        : 'plugins.js'
  const code =
    name.startsWith('ui-') || ['catalog', 'core', 'ui'].includes(name)
      ? 'export * from "./' + entry + '"'
      : 'export { ' + name + ' } from "./plugins.js"'
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'trace-emitted-files',
        enforce: 'pre',
        resolveId(id, importer) {
          if (id === 'probe') return '\0probe'
          if (id.startsWith('#qrl-css/')) return { id, external: true }
          if (!id.startsWith('.')) return { id, external: true }
          const key = posix.join(posix.dirname(importer.slice(1)), id)
          assert(info[key], key)
          return { id: '\0' + key, moduleSideEffects: false }
        },
        load(id) {
          if (!id.startsWith('\0')) return null
          return id === '\0probe' ? code : read(id.slice(1))
        },
      },
    ],
    build: {
      write: false,
      reportCompressedSize: false,
      minify: false,
      lib: { entry: 'probe', formats: ['es'], fileName: () => 'index.js' },
      rollupOptions: { input: 'probe', preserveEntrySignatures: 'strict' },
    },
  })
  const modules = {}
  for (const chunk of result.output ?? result[0].output)
    if (chunk.type === 'chunk')
      for (const [id, m] of Object.entries(chunk.modules)) {
        if (!id.startsWith('\0') || id === '\0probe') continue
        const key = id.slice(1)
        if (!info[key]) continue
        modules[key] = m.renderedExports
        for (const [, css] of read(key).matchAll(/['"]#qrl-css\/([^'"]+)['"]/g))
          modules[css] = []
      }
  assert(Object.keys(modules).length > 0, name)
  output[name] = modules
  console.log(name, Object.keys(modules).length)
}
writeFileSync(
  join(root, distribution ? 'distribution.json' : 'consumers.json'),
  JSON.stringify(output, null, 2),
)
