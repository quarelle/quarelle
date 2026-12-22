// Research only. Run after building the five packages and audit-ui-layers.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, normalizePath } from 'vite'
const read = name => JSON.parse(readFileSync('tmp/' + name + '.json', 'utf8'))
const r = read('module-map'),
  a = read('import-directions'),
  v = read('ui-layers')
const groups = new Set([
  ...v.roles.view.split(' '),
  ...v.roles.widget.split(' '),
])
const key = f => a.consumersByPath[f]?.name ?? r.files[f].name
const byFile = new Map(
  Object.keys(r.files)
    .filter(f => /\.tsx?$/.test(f))
    .map(f => [f.replace(/\.tsx?$/, '.js'), f]),
)
const entry = p => normalizePath(resolve('packages', p, 'dist/index.js'))
const names = Object.keys(await import(pathToFileURL(entry('plugins')).href))
  .filter(n => /^[a-z]/.test(n))
  .sort()
const grid = ['core', 'DataGrid,useCreateTable']
const scenarios = {
  grid: [grid],
  core: [['core', '*']],
  plugins: [['plugins', '*']],
  ui: [['ui', '*']],
  combined: [grid, ['plugins', '*']],
}
for (const name of names) scenarios[name] = [grid, ['plugins', name]]
const results = {}
async function measure([name, parts]) {
  const code =
    parts
      .map(
        ([pkg, keys], i) =>
          'import ' +
          (keys === '*' ? '* as m' + i : '{' + keys + '}') +
          ' from ' +
          JSON.stringify(entry(pkg)),
      )
      .join('\n') +
    '\nglobalThis.audit=[' +
    parts.map(([, keys], i) => (keys === '*' ? 'm' + i : keys)).join(',') +
    ']'
  const { output } = await build({
    configFile: false,
    root: resolve('packages/core'),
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
  const chunks = output.filter(c => c.type === 'chunk')
  const sync = new Set(chunks.filter(c => c.isEntry).map(c => c.fileName))
  assert(sync.size)
  for (const file of sync)
    for (const dep of chunks.find(c => c.fileName === file)?.imports ?? [])
      sync.add(dep)
  const internal = {}
  const files = new Set(),
    initial = new Set(),
    unknown = new Set(),
    owners = new Set()
  for (const chunk of chunks)
    for (const [id, m] of Object.entries(chunk.modules)) {
      if (!m.renderedLength) continue
      const match = normalizePath(id).match(
        /\/packages\/(core-runtime|plugins-runtime|ui|plugins|core)\/dist\/(.+)$/,
      )
      if (!match) continue
      if (/\.css(\.js)?$/.test(match[2])) continue
      owners.add(match[1])
      if (match[1].endsWith('-runtime'))
        (internal[match[1]] ??= new Set()).add(match[2])
      const f = byFile.get(match[2])
      if (!f) {
        if (match[2].startsWith('lib/ui/') && !match[2].endsWith('.css.js'))
          unknown.add(match[2])
        continue
      }
      if (a.byName[key(f)] !== 'ui') continue
      files.add(f)
      if (sync.has(chunk.fileName)) initial.add(f)
    }
  const view = fs =>
    [...new Set([...fs].map(key).filter(k => groups.has(k)))].sort()
  const data = {
    internal: Object.fromEntries(
      Object.entries(internal).map(([k, paths]) => [k, [...paths].sort()]),
    ),
    owners: [...owners].sort(),
    unknown: [...unknown],
    groups: view(files),
    initial: view(initial),
    files: [...files].sort(),
    lazy: [...files].filter(f => !initial.has(f)).sort(),
  }
  assert(data.files.length, name)
  assert.deepEqual(data.unknown, [], name)
  return data
}
for (const [name, parts] of Object.entries(scenarios)) {
  results[name] = await measure([name, parts])
  if (name === 'grid' || name === 'combined')
    console.log(name, results[name].groups, results[name].unknown)
}
const difference = (xs, ys) => xs.filter(x => !ys.includes(x))
assert.deepEqual(results.grid.owners, ['core', 'core-runtime'])
assert.deepEqual(results.grid.groups, [...v.byConsumer.grid].sort())
assert.deepEqual(
  difference(results.combined.groups, results.grid.groups),
  [...v.byConsumer.pluginsOnly].sort(),
)
const extra = difference(results.combined.files, results.grid.files)
assert.deepEqual(difference(extra, results.ui.files), [])
for (const source of extra) {
  const file = source.replace(/\.tsx?$/, '.js')
  assert(
    results.combined.internal['plugins-runtime'].includes(file),
    'Unexpected UI owner for plugin dependency: ' + source,
  )
}
for (const f of extra)
  assert(
    names.some(name => results[name].files.includes(f)),
    f,
  )
for (const name of names) assert(!results[name].owners.includes('ui'), name)
console.log(
  names.length,
  'exports;',
  names.filter(n => results[n].owners.includes('plugins-runtime')).length,
  'use second package;',
  extra.length,
  'additional UI files',
)
writeFileSync(
  'tmp/view-consumers.json',
  JSON.stringify(results, null, 2) + '\n',
)
