// Isolated multi-entry control. Build each module once, including third-party code.
import { build } from 'vite'
import ts from 'typescript'
import { mkdirSync, writeFileSync, mkdtempSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve, join } from 'node:path'
import { componentStyles } from '../../build/browserEntries.ts'
import { withExtensions } from '../../build/declarations.ts'
import { BUILD_TARGET } from '../../browser-targets.ts'
const start = performance.now()
const root = mkdtempSync(resolve('tmp/graph-'))
console.log(root)
const slash = s => s.replaceAll('\\', '/')
const save = (name, data) => {
  const f = join(root, name)
  mkdirSync(dirname(f), { recursive: true })
  writeFileSync(f, data)
}
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile).config
const inputs = [
  'src/uiKit.ts',
  'packages/core/src/index.ts',
  'packages/plugins/src/index.ts',
].map(p => resolve(p))
const options = ts.parseJsonConfigFileContent(
  { ...config, include: [], files: inputs },
  ts.sys,
  process.cwd(),
).options
const program = ts.createProgram(inputs, {
  ...options,
  rootDir: process.cwd(),
  outDir: join(root, 'raw/types'),
  declaration: true,
  emitDeclarationOnly: true,
})
const checker = program.getTypeChecker()
const api = checker.getSymbolAtLocation(program.getSourceFile(inputs[0]))
const entries = { ui: inputs[0], core: inputs[1], plugins: inputs[2] }
const widgetBySource = new Map()
const entry = (name, code) => {
  save('entry/' + name + '.ts', code)
  entries[name] = join(root, 'entry', name + '.ts')
}
for (const symbol of checker.getExportsOfModule(api)) {
  if (symbol.name.startsWith('use') || symbol.name.endsWith('Provider'))
    continue
  const target = checker.getAliasedSymbol(symbol)
  if (!target.valueDeclaration) continue
  const file = target.valueDeclaration.getSourceFile().fileName
  if (!widgetBySource.has(file)) widgetBySource.set(file, [])
  widgetBySource
    .get(file)
    .push(
      target.name === symbol.name
        ? target.name
        : target.name + ' as ' + symbol.name,
    )
}
if (widgetBySource.size !== 40) throw Error('check groups')
for (const [file, exports] of widgetBySource) {
  const name = exports[0]
    .split(' ')
    .at(-1)
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
  entry(
    'ui-' + name,
    'export { ' +
      exports.join(', ') +
      " } from '" +
      slash(relative(join(root, 'entry'), file)).replace(/\.tsx?$/, '') +
      "'\n",
  )
}
for (const name of [
  'columnSorting',
  'columnFiltering',
  'cellEditing',
  'columnFilteringModel',
  'columnSortingModel',
  'rowSelection',
]) {
  entry(
    'plugin-' + name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(),
    'export { ' + name + " } from '../../../src/lib/plugins/" + name + "'\n",
  )
}
const result = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  plugins: [componentStyles()],
  resolve: {
    alias: [
      {
        find: /^use-sync-external-store\/shim(?:\/.*)?$/,
        replacement: resolve('src/lib/util/useSyncExternalStore.ts'),
      },
    ],
  },
  build: {
    target: BUILD_TARGET,
    cssCodeSplit: true,
    outDir: join(root, 'raw'),
    reportCompressedSize: false,
    lib: {
      entry: entries,
      formats: ['es'],
      fileName: (_, n) =>
        n.replace('xlsx.worker.ts?worker&inline', 'xlsx.worker.inline') + '.js',
    },
    rollupOptions: {
      external: [/^react(?:\/|$)/, /^react-dom(?:\/|$)/, /^@tanstack\//],
      output: {
        preserveModules: true,
        preserveModulesRoot: resolve('src'),
        banner: c => (c.isEntry ? "'use client';" : ''),
      },
    },
  },
})
const info = {}
for (const c of result.output ?? result[0].output)
  if (c.type === 'chunk') info[c.fileName] = [...c.imports, ...c.dynamicImports]
const sourceMap = {}
const emitted = program.emit(undefined, (path, text) => {
  const k = slash(relative(join(root, 'raw'), path))
  const src = resolve(k.slice(6).replace(/\.d\.ts$/, ''))
  sourceMap[src] = k
  save(
    'raw/' + k,
    withExtensions(
      text.replace(/^import ['"][^'"]+\.css['"];?\s*/gm, ''),
      dirname(src),
    ),
  )
})
if (emitted.diagnostics.length) throw Error('declaration generation failed')
const starts = {}
for (const [name, file] of Object.entries(entries)) {
  let src = file.replace(/\.ts$/, '')
  if (name.startsWith('ui-') || name.startsWith('plugin-')) {
    const spec = ts.preProcessFile(readFileSync(file, 'utf8')).importedFiles[0]
      .fileName
    src = resolve(dirname(file), spec)
    if (!sourceMap[src]) src = join(src, 'index')
  }
  if (!sourceMap[src] || !info[name + '.js'])
    throw Error('Entry ' + name + ' ' + src)
  starts[name] = [name + '.js', sourceMap[src]]
}
save('graph.json', JSON.stringify({ info, starts }, null, 2))
console.log(
  'built',
  Object.keys(info).length,
  Object.keys(sourceMap).length,
  Math.round(performance.now() - start),
)
