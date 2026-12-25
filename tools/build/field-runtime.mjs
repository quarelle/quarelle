// ADR 0425. Partition the emitted graph, including lazy chunks, before packing.
import { dirname, posix } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'
import { replaceSpecifier } from './sourceMapColumns.ts'

export function splitFields(context, bundle, stage) {
  const chunks = Object.values(bundle).filter(c => c.type === 'chunk')
  function reachable(roots) {
    const seen = new Set(roots)
    for (const chunk of seen)
      for (const id of [...chunk.imports, ...chunk.dynamicImports])
        if (bundle[id]?.type === 'chunk') seen.add(bundle[id])
    return seen
  }
  const entry = bundle['baseFields.js']
  if (!entry) throw Error('Missing Base UI field entry')
  const core = reachable(chunks.filter(c => c.isEntry && c !== entry))
  if (core.has(entry)) throw Error('Core depends on the field adapter')
  const fields = [...reachable([entry])].filter(c => !core.has(c))
  // Number the bridge modules independently of the bundler's traversal order.
  const targets = [
    ...new Set(fields.flatMap(c => [...c.imports, ...c.dynamicImports])),
  ]
    .filter(id => core.has(bundle[id]))
    .sort()
  const bridges = new Map()
  for (const target of targets) {
    const id = 'field-deps/' + bridges.size
    bridges.set(target, id)
    const source = JSON.stringify('../' + target)
    const code =
      'export * from ' +
      source +
      ';\n' +
      (bundle[target].exports.includes('default')
        ? 'export {default} from ' + source + ';\n'
        : '')
    context.emitFile({ type: 'asset', fileName: id + '.js', source: code })
  }
  const output = {}
  for (const chunk of fields) {
    const file = chunk.fileName
    if (chunk !== entry && !file.includes('node_modules/@base-ui/'))
      throw Error('Unexpected field dependency: ' + file)
    let code = chunk.code
    const map = chunk.map ? JSON.parse(chunk.map.toString()) : null
    if (chunk === entry && !map) throw Error('Missing Base UI field source map')
    const imports = ts.preProcessFile(code, true, true).importedFiles
    for (const { fileName: spec, pos, end } of imports.reverse()) {
      if (!spec.startsWith('.')) continue
      const target = posix.join(posix.dirname(file), spec)
      const dep = bundle[target]
      if (!dep) throw Error('Unresolved field import: ' + target)
      if (!core.has(dep)) continue
      if (!bridges.has(target)) throw Error('Missing field bridge: ' + target)
      const next = '@quarelle/core-runtime/internal/' + bridges.get(target)
      if (code.slice(pos + 1, end + 1) !== spec)
        throw Error('Invalid specifier: ' + spec)
      replaceSpecifier(map, code, pos + 1, end + 1, next)
      code = code.slice(0, pos + 1) + next + code.slice(end + 1)
    }
    output[file] = { code, map }
  }
  for (const file of Object.keys(output)) {
    delete bundle[file]
    delete bundle[file + '.map']
  }
  mkdirSync(dirname(stage), { recursive: true })
  writeFileSync(stage, JSON.stringify(output))
}

export function emitFields(context, stage) {
  const maps = {}
  const fields = JSON.parse(readFileSync(stage, 'utf8'))
  for (const [fileName, { code, map }] of Object.entries(fields)) {
    context.emitFile({ type: 'asset', fileName, source: code })
    if (map) maps[fileName] = map
  }
  return maps
}
