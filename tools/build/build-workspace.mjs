import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import ts from 'typescript'
import { build } from 'vite'
import { componentStyles } from './browserEntries.ts'
import { BUILD_TARGET } from '../../browser-targets.ts'
import { withExtensions } from './declarations.ts'
import { saveMaps, workerMaps } from './sourceMaps.mjs'
import { splitFields, emitFields } from './field-runtime.mjs'

const root = resolve(import.meta.dirname, '../..')
const project = process.cwd()
const core = project === join(root, 'packages/core')
const plugins = project === join(root, 'packages/plugins')
const ui = project === join(root, 'packages/ui')
const controlsEntry = join(root, 'packages/plugins-runtime/src/index.ts')
const controls = project === dirname(dirname(controlsEntry))
const primitives = join(root, 'packages/core-runtime/src')
const sharedPackage = project === dirname(primitives)
if (!core && !ui && !plugins && !sharedPackage && !controls)
  throw Error('Run from a package directory')
const outDir = join(project, 'dist')
let fieldMaps = {}
let workerMap
const entries = { index: join(project, 'src/index.ts') }
const bridge = '@quarelle/core-runtime/internal'
const shared = new Map()
const stage = join(primitives, '../.field-build/fields.json')
if (sharedPackage)
  entries.baseFields = join(dirname(controlsEntry), 'baseFields.ts')
// The internal entries determine both runtime imports and declaration references.
const manifest = JSON.parse(
  readFileSync(join(primitives, '../package.json'), 'utf8'),
)
for (const [key, output] of Object.entries(manifest.exports)) {
  if (
    !key.startsWith('./internal') ||
    key.endsWith('.css') ||
    key.endsWith('/*')
  )
    continue
  const name = basename(
    typeof output === 'string' ? output : output.default,
    '.js',
  )
  const entry = join(primitives, name + '.ts')
  if (sharedPackage) entries[name] = entry
  // Lucide is shared selectively, unlike whole Base UI subpaths.
  if (name === 'lucide') continue
  const target = name === 'internal' ? bridge : bridge + '/' + name
  for (const { fileName } of ts.preProcessFile(readFileSync(entry, 'utf8'))
    .importedFiles) {
    const path = fileName.startsWith('.')
      ? resolve(primitives, fileName)
      : fileName
    shared.set(path, target)
    // An index in ui/<component>/src exposes the same component as its named entry.
    const folder = dirname(path)
    if (
      basename(folder) === 'src' &&
      basename(dirname(folder)).replaceAll('-', '') ===
        basename(path).toLowerCase()
    )
      shared.set(folder, target)
  }
}
if (ui || plugins || controls) {
  const base = dirname(controlsEntry)
  const exports = JSON.parse(
    readFileSync(join(base, '../package.json'), 'utf8'),
  ).exports
  for (const key of Object.keys(exports)) {
    if (key !== '.' && !key.startsWith('./internal/')) continue
    const name = key === '.' ? 'index' : basename(key)
    const source = join(base, name + '.ts')
    if (controls && name !== 'baseFields') {
      entries[name] = source
      continue
    }
    for (const { fileName } of ts.preProcessFile(readFileSync(source, 'utf8'))
      .importedFiles)
      shared.set(
        fileName.startsWith('.') ? resolve(base, fileName) : fileName,
        '@quarelle/plugins-runtime' + key.slice(1),
      )
  }
}
// Keep augmentation targets as real modules, not barrel re-exports.
if (core || plugins) {
  const extensions = join(root, 'packages/core/src/extensions.ts')
  const modules = {
    extensions,
    dataTypes: join(root, 'libs/grid/engine/src/values/dataTypes.ts'),
    pluginLabels: join(root, 'libs/grid/labels/src/pluginLabels.ts'),
  }
  if (core) Object.assign(entries, modules)
  if (plugins) {
    shared.set(
      join(
        root,
        'libs/grid/rendering/src/controls/cellControls/buttonVisibility.css',
      ),
      '@quarelle/core/internal/buttonVisibility.css',
    )
    for (const { fileName } of ts.preProcessFile(
      readFileSync(extensions, 'utf8'),
    ).importedFiles)
      shared.set(
        resolve(dirname(extensions), fileName),
        '@quarelle/core/internal/extensions',
      )
    for (const name of ['dataTypes', 'pluginLabels'])
      shared.set(modules[name].slice(0, -3), '@quarelle/core/internal/' + name)
  }
}
function sharedImport(dir, spec) {
  if (sharedPackage) return
  const key = spec.startsWith('.')
    ? resolve(dir, spec).replace(/[\\/]index$/, '')
    : spec
  return shared.get(key)
}
const lucideEntry = bridge + '/lucide'
// Split named imports before bundling. A star re-export would retain unrelated
// glyphs as side-effect imports in the preserved modules (ADR 0458).
const lucideNames = new Set()
const lucideSource = join(primitives, 'lucide.ts')
for (const statement of ts.createSourceFile(
  lucideSource,
  readFileSync(lucideSource, 'utf8'),
  ts.ScriptTarget.Latest,
).statements) {
  if (
    ts.isExportDeclaration(statement) &&
    statement.exportClause &&
    ts.isNamedExports(statement.exportClause)
  )
    for (const item of statement.exportClause.elements)
      lucideNames.add(item.name.text)
}
function splitLucideImports(code, id, options) {
  if (
    sharedPackage ||
    (!id.endsWith('.tsx') && !id.endsWith('.ts')) ||
    !code.includes('lucide-react')
  )
    return
  const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest)
  let result
  for (const node of [...source.statements].reverse()) {
    if (
      !ts.isImportDeclaration(node) ||
      node.moduleSpecifier.text !== 'lucide-react' ||
      node.importClause?.isTypeOnly
    )
      continue
    const bindings = node.importClause?.namedBindings
    if (!bindings || !ts.isNamedImports(bindings) || node.importClause.name)
      throw Error('Expected named Lucide imports in ' + id)
    const common = [],
      local = []
    for (const item of bindings.elements) {
      const name = (item.propertyName ?? item.name).text
      const target = lucideNames.has(name) ? common : local
      target.push(item.getText(source))
    }
    if (!common.length) continue
    const imports = [`import { ${common.join(', ')} } from '${lucideEntry}'`]
    if (local.length)
      imports.push(`import { ${local.join(', ')} } from 'lucide-react'`)
    result ??= options.magicString
    result.overwrite(node.getStart(source), node.end, imports.join('\n'))
  }
  if (result) return { code: result }
}
const partition = {
  name: 'quarelle-package-boundaries',
  enforce: 'pre',
  transform: splitLucideImports,
  resolveId(spec, importer) {
    if (!importer) return
    if (!sharedPackage) {
      if (spec === lucideEntry) return { id: spec, external: true }
      // Each local Lucide glyph imports its factory as a default export.
      if (
        spec === '../createLucideIcon.mjs' &&
        importer.replaceAll('\\', '/').includes('/lucide-react/dist/esm/icons/')
      )
        return { id: lucideEntry, external: true }
    }
    const entry = sharedImport(dirname(importer), spec)
    if (entry) return { id: entry, external: true }
    if (
      !sharedPackage &&
      resolve(dirname(importer), spec) ===
        join(root, 'libs/ui/theme/src/theme.css')
    )
      return ui ? { id: '#qrl-theme', external: true } : '\0shared-theme'
  },
  load(id) {
    if (id === '\0shared-theme') return 'export {}'
  },
  generateBundle(_, bundle) {
    if (sharedPackage) splitFields(this, bundle, stage)
    if (controls) fieldMaps = emitFields(this, stage)
    for (const chunk of Object.values(bundle)) {
      if (chunk.type !== 'chunk') continue
      if (
        [...chunk.imports, ...chunk.dynamicImports].some(id =>
          id.startsWith('@dnd-kit/'),
        )
      )
        this.error('Unbundled dnd-kit import: ' + chunk.fileName)
      for (const id of Object.keys(chunk.modules)) {
        const file = id.replaceAll('\\', '/')
        if (
          (!plugins &&
            /\/libs\/plugins\/|\/node_modules\/@dnd-kit\//.test(file)) ||
          (!ui &&
            !plugins &&
            /\/node_modules\/(@maskito|libphonenumber-js|country-flag-icons)\//.test(
              file,
            )) ||
          (!controls &&
            /\/node_modules\/(?:@daypicker|react-day-picker|date-fns|@date-fns)\//.test(
              file,
            )) ||
          (!sharedPackage &&
            (file.includes('/node_modules/@base-ui/') ||
              file.includes(
                '/libs/runtime/virtualization/src/tanstack-virtual/',
              ))) ||
          (!core && /\/libs\/grid\//.test(file))
        )
          this.error('Forbidden dependency: ' + file)
      }
    }
  },
}
await build({
  configFile: false,
  root,
  publicDir: false,
  plugins: [partition, componentStyles()],
  worker: {
    plugins: () => [
      workerMaps(outDir, entry => {
        workerMap = entry
      }),
    ],
    rolldownOptions: { output: { dir: outDir } },
  },
  resolve: {
    alias: [
      {
        find: /^use-sync-external-store\/shim(?:\/.*)?$/,
        replacement: join(
          root,
          'libs/runtime/react/src/useSyncExternalStore.ts',
        ),
      },
    ],
  },
  build: {
    target: BUILD_TARGET,
    sourcemap: 'hidden',
    cssCodeSplit: true,
    outDir,
    emptyOutDir: true,
    lib: {
      entry: entries,
      formats: ['es'],
      fileName: (_, name) =>
        name.replace('xlsx.worker.ts?worker&inline', 'xlsx.worker.inline') +
        '.js',
    },
    rollupOptions: {
      experimental: { nativeMagicString: true },
      external: [/^react(?:\/|$)/, /^react-dom(?:\/|$)/, /^@tanstack\//],
      output: {
        preserveModules: true,
        preserveModulesRoot: join(root, 'libs'),
        banner: chunk => (chunk.isEntry ? "'use client';" : ''),
      },
    },
  },
})
saveMaps(outDir, join(project, '.source-maps/index.json'), fieldMaps)
if (plugins) {
  if (!workerMap) throw Error('Missing inline XLSX worker map')
  writeFileSync(
    join(project, '.source-maps/worker.json'),
    JSON.stringify(workerMap),
  )
}
for (const file of ['LICENSE', 'THIRD_PARTY_LICENSES.txt'])
  copyFileSync(join(root, file), join(outDir, file))

if (plugins)
  appendFileSync(
    join(outDir, 'THIRD_PARTY_LICENSES.txt'),
    '\n\n' + readFileSync(join(project, 'THIRD_PARTY_LICENSES.txt'), 'utf8'),
  )

emitDeclarations()
function emitDeclarations() {
  const types = join(outDir, 'types')
  const config = ts.readConfigFile(join(root, 'tsconfig.json'), ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent(
    { ...config.config, include: [], files: Object.values(entries) },
    ts.sys,
    root,
  )
  const program = ts.createProgram(Object.values(entries), {
    ...options,
    // App aliases can turn inferred local types into package self-imports.
    // Only sharedImport below may introduce workspace package references.
    paths: undefined,
    rootDir: root,
    outDir: types,
    declaration: true,
    emitDeclarationOnly: true,
  })
  const emitted = new Map()
  const result = program.emit(undefined, (file, text) =>
    emitted.set(resolve(file), text),
  )
  if (result.diagnostics.length)
    throw Error(
      result.diagnostics
        .map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
        .join('\n'),
    )

  // Emit only the public type closure, including local module augmentations.
  const seen = new Set()
  function emit(file) {
    if (seen.has(file)) return
    seen.add(file)
    const sourceDir = resolve(root, relative(types, dirname(file)))
    const raw = emitted.get(file)
    if (!raw) throw Error('Missing declaration: ' + file)
    const text = withExtensions(
      raw
        .replace(/^import ['"][^'"]+\.css['"];?\s*/gm, '')
        .replace(
          /(['"])(\.\.?\/[^'"\n]+)\1/g,
          (match, q, spec) => q + (sharedImport(sourceDir, spec) ?? spec) + q,
        ),
      sourceDir,
    )
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
    for (const { fileName } of ts.preProcessFile(text).importedFiles) {
      if (fileName.startsWith('.'))
        emit(resolve(dirname(file), fileName.replace(/\.js$/, '.d.ts')))
    }
  }
  for (const [name, path] of Object.entries(entries)) {
    if (name === 'baseFields') continue
    // Style adapters and Base UI bridges are runtime-only entries.
    const key = name === 'internal' ? './internal' : './internal/' + name
    if (controls && name !== 'index') continue
    if (sharedPackage && typeof manifest.exports[key] === 'string') continue
    const entry = join(types, relative(root, path).replace(/\.ts$/, '.d.ts'))
    emit(entry)
    if (plugins && name === 'index') {
      // Registration can be erased from .d.ts even when it extends ColumnDef.
      // Keep those augmentations reachable without adding runtime imports.
      const imports = []
      for (const [file, text] of emitted) {
        if (
          seen.has(file) ||
          !file.startsWith(join(types, 'libs/plugins') + sep) ||
          !/^declare module ['"]@tanstack\/react-table['"]/m.test(text)
        )
          continue
        emit(file)
        const spec = relative(dirname(entry), file)
          .replaceAll('\\', '/')
          .replace(/\.d\.ts$/, '.js')
        imports.push(`import '${spec}'\n`)
      }
      appendFileSync(entry, imports.sort().join(''))
    }
    // Дополнение PluginLabels должно попасть в модуль, объявляющий интерфейс.
    if (core && name === 'pluginLabels') continue
    const target = relative(outDir, entry)
      .replaceAll('\\', '/')
      .replace(/\.d\.ts$/, '.js')
    writeFileSync(
      join(outDir, name + '.d.ts'),
      "export * from './" + target + "'\n",
    )
  }
}
