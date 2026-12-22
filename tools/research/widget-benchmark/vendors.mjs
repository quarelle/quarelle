// Only operates on an isolated benchmark workspace created by run.mjs.
import { join } from 'node:path'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'

export function prepare(root, mode) {
  const dir = join(root, 'packages/core-runtime')
  const manifest = join(dir, 'package.json')
  const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
  const add = (name, code) => {
    pkg.exports['./internal/' + name] = './dist/' + name + '.js'
    writeFileSync(join(dir, 'src', name + '.ts'), code + '\n')
  }
  if (mode !== 'icons') add('classes', "export {default,clsx} from 'clsx'")
  if (mode !== 'classes') {
    const names = new Set()
    const lib = join(root, 'src/lib')
    for (const file of readdirSync(lib, { recursive: true })) {
      if (!/\.tsx?$/.test(file)) continue
      const source = readFileSync(join(lib, file), 'utf8')
      if (!source.includes('lucide-react')) continue
      for (const stmt of ts.createSourceFile(
        file,
        source,
        ts.ScriptTarget.Latest,
      ).statements) {
        if (
          !ts.isImportDeclaration(stmt) ||
          stmt.moduleSpecifier.text !== 'lucide-react'
        )
          continue
        for (const item of stmt.importClause.namedBindings.elements)
          names.add((item.propertyName ?? item.name).text)
      }
    }
    console.log('Lucide named imports', names.size)
    add(
      'icons',
      'export {' + [...names].sort().join(',') + "} from 'lucide-react'",
    )
  }
  writeFileSync(manifest, JSON.stringify(pkg, null, 2))
}
