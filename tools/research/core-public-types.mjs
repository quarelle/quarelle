import ts from 'typescript'
import console from 'node:console'
import { URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

const entry = 'packages/core/dist/index.d.ts'
if (!fs.existsSync(entry)) throw Error('Run pnpm run build:packages first')
const program = ts.createProgram([entry], {
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  skipLibCheck: true,
  noEmit: true,
})
const checker = program.getTypeChecker()
const resolve = s =>
  s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s
const root = checker.getSymbolAtLocation(program.getSourceFile(entry))
const names = new Map()
const data = {}
for (const item of checker.getExportsOfModule(root)) {
  const s = resolve(item)
  if (!s.declarations) throw Error(item.name)
  if (!(s.flags & ts.SymbolFlags.Type)) continue
  names.set(s, item.name)
  data[item.name] = {
    file: path
      .relative(
        'packages/core/dist/types/src',
        s.declarations[0].getSourceFile().fileName,
      )
      .replaceAll('\\', '/'),
    via: [],
    imports: [],
  }
}
for (const [sym, name] of names) {
  const visit = node => {
    if (ts.isIdentifier(node)) {
      const other = names.get(resolve(checker.getSymbolAtLocation(node)))
      if (other && other !== name && !data[other].via.includes(name))
        data[other].via.push(name)
    }
    ts.forEachChild(node, visit)
  }
  for (const d of sym.declarations) visit(d)
}
function scan(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = dir + '/' + f.name
    if (f.isDirectory()) {
      if (
        ![
          'node_modules',
          'dist',
          'coverage',
          'storybook-static',
          '.astro',
          '.cache',
        ].includes(f.name) &&
        !f.isSymbolicLink()
      )
        scan(file)
      continue
    }
    if (!/\.tsx?$/.test(file)) continue
    const src = fs.readFileSync(file, 'utf8')
    if (!/gridCore|src\/index|@tessera-grid\/(core|tessera)['"]/.test(src))
      continue
    const ast = ts.createSourceFile(file, src, ts.ScriptTarget.Latest)
    for (const node of ast.statements) {
      if (
        !ts.isImportDeclaration(node) ||
        !/(?:^@tessera-grid\/(?:core|tessera)|\/(?:src\/index|gridCore)(?:\.js)?)$/.test(
          node.moduleSpecifier.text,
        )
      )
        continue
      const b = node.importClause?.namedBindings
      if (!b || !ts.isNamedImports(b)) continue
      for (const spec of b.elements) {
        const row = data[(spec.propertyName ?? spec.name).text]
        if (row && !row.imports.includes(file)) row.imports.push(file)
      }
    }
  }
}
for (const dir of ['apps', 'examples', 'tools', 'src/lib/__tests__']) scan(dir)
const doc = fs.readFileSync(
  new URL('../../docs/research/core-public-types.md', import.meta.url),
  'utf8',
)
const rows = doc.split('## Сохранить')[1].split('## Как воспроизвести')[0]
const listed = new Set()
for (const line of rows.split('\n')) {
  if (!line.startsWith('|')) continue
  const [, group, values] = line.split('|')
  const count = group.match(/\((\d+)\)/)
  const keys = Array.from(
    (count ? values : group).matchAll(/`(\w+)`/g),
    m => m[1],
  )
  if (count && keys.length !== Number(count[1])) throw Error(group)
  for (const key of keys) {
    if (!Object.hasOwn(data, key) || listed.has(key)) throw Error(key)
    listed.add(key)
  }
}
for (const key of Object.keys(data))
  if (!listed.has(key)) throw Error('Missing ' + key)
console.error(
  listed.size,
  'types,',
  Object.values(data).filter(t => t.imports.length).length,
  'directly imported',
)
console.log(JSON.stringify(data, null, 2))
