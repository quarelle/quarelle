// Run after build:packages. Compare widget boundaries without publishing packages.
import assert from 'node:assert/strict'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import ts from 'typescript'
import { build } from 'vite'

const root = resolve(process.argv[2] ?? 'packages')
const entry = name => resolve(root, name, 'dist/index.js').replaceAll('\\', '/')
const ui = await import(pathToFileURL(entry('ui')).href)
const program = ts.createProgram(['src/uiKit.ts'], {
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  types: [],
})
const checker = program.getTypeChecker()
const api = checker.getSymbolAtLocation(program.getSourceFile('src/uiKit.ts'))
const groups = new Map()
for (const symbol of checker.getExportsOfModule(api)) {
  const name = symbol.name
  if (!(name in ui) || name.startsWith('use') || name.endsWith('Provider'))
    continue
  const source = checker
    .getAliasedSymbol(symbol)
    .valueDeclaration.getSourceFile().fileName
  const path = source
    .split('/lib/ui/')
    .pop()
    .replace(/\.tsx?$/, '.js')
    .replace(/^Calendar\/index.js$/, 'Calendar/Calendar.js')
  if (!groups.has(path)) groups.set(path, [])
  groups.get(path).push(name)
}
const widgets = [...groups.values()].flat()
console.log(
  'Exports',
  Object.keys(ui).length,
  'widgets',
  widgets.length,
  'implementation groups',
  groups.size,
)
// Follow emitted static imports, including re-exports, before tree-shaking.
// Stop at the next widget. Shared helper files are transparent in this model.
const links = new Map()
const files = new Map()
const canonical = file => file.replaceAll('\\', '/').replace(/\.tsx?$/, '.js')
for (const file of program.getSourceFiles()) {
  const id = canonical(resolve(file.fileName))
  if (
    !id.includes('/src/lib/') ||
    file.isDeclarationFile ||
    id.includes('/node_modules/')
  )
    continue
  const js = ts.transpileModule(file.text, {
    fileName: file.fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText
  files.set(
    id,
    ts
      .preProcessFile(js, true, true)
      .importedFiles.map(x => x.fileName)
      .filter(x => x.startsWith('.') && !x.endsWith('.css'))
      .map(x => canonical(resolve(dirname(id), x))),
  )
}
const uiRoot = canonical(resolve('src/lib/ui')) + '/'
for (const [file, names] of groups) {
  const origin = uiRoot + file
  assert.ok(files.has(origin), origin)
  const visited = new Set()
  const deps = new Set()
  function visit(id) {
    if (visited.has(id)) return
    visited.add(id)
    const target = groups.get(id.slice(uiRoot.length))
    if (id !== origin && target) {
      deps.add(target.join('+'))
      return
    }
    for (const child of files.get(id) ?? []) {
      const path = [child, child + '.js', child + '/index.js'].find(x =>
        files.has(x),
      )
      if (path) visit(path)
    }
  }
  visit(origin)
  links.set(names.join('+'), deps)
}
function closure(name, seen = new Set()) {
  for (const key of links.get(name))
    if (!seen.has(key)) {
      seen.add(key)
      closure(key, seen)
    }
  return seen
}
console.log(
  'Static edges',
  [...links.values()].reduce((s, x) => s + x.size, 0),
)
for (const name of links.keys()) {
  const all = closure(name)
  if (all.has(name))
    console.log(
      'Cycle',
      name,
      [...all].filter(k => closure(k).has(name)).join(' '),
    )
  if (
    [
      'Button',
      'Calendar',
      'Select',
      'PhoneField',
      'Combobox',
      'DateTimeRangeField',
    ].includes(name)
  )
    console.log('Before tree-shaking', name, all.size + 1, [...all].join(' '))
}

const graph = new Map()
const runs = [...groups.values()].map(names => [names.join('+'), 'ui', names])
runs.push(
  ['grid', 'core', ['DataGrid', 'useCreateTable']],
  ['plugins', 'plugins'],
  ['sorting', 'plugins', ['columnSorting']],
  ['ui', 'ui'],
)
for (const [name, pkg, keys] of runs) {
  const imports = keys ? '{' + keys.join(',') + '}' : '* as all'
  const code =
    'import ' +
    imports +
    ' from ' +
    JSON.stringify(entry(pkg)) +
    '; globalThis.audit=[' +
    (keys?.join(',') ?? 'all') +
    ']'
  const { output } = await build({
    root: resolve(root, pkg),
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'widget-audit',
        resolveId(id) {
          if (id === 'widget') return '\0widget'
        },
        load(id) {
          if (id === '\0widget') return code
        },
      },
    ],
    build: {
      write: false,
      reportCompressedSize: false,
      rollupOptions: { input: 'widget' },
    },
  })
  const paths = new Set()
  let js = 0,
    css = 0
  for (const chunk of output) {
    if (chunk.type === 'asset') {
      if (chunk.fileName.endsWith('.css')) css += gzipSync(chunk.source).length
      continue
    }
    js += gzipSync(chunk.code).length
    for (const [id, m] of Object.entries(chunk.modules)) {
      if (!m.renderedLength) continue
      const path = id.replaceAll('\\', '/').split('/dist/lib/ui/')[1]
      if (path) paths.add(path)
    }
  }
  const included = [...groups]
    .filter(([path]) => paths.has(path))
    .map(([, names]) => names.join('+'))
  if (pkg === 'ui' && keys)
    assert.ok(
      included.includes(name),
      'Check implementation mapping for ' + name,
    )
  graph.set(name, included)
  console.log(
    name,
    js,
    css,
    included.length,
    included.filter(k => k !== name).join(' '),
  )
}
for (const [name, deps] of graph) {
  const mutual = deps.filter(k => k !== name && graph.get(k)?.includes(name))
  if (mutual.length) console.log('Mutual inclusion', name, mutual)
}
