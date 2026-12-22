// ADR 0422. Compare emitted files with reachable JS from each public entry.
import { build } from 'vite'
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { packageNames } from '../workspace/workspacePackages.ts'
const normalize = p => p.replaceAll('\\', '/')
const files = new Map()
for (const owner of packageNames) {
  const dir = resolve('packages', owner, 'dist')
  for (const rel of readdirSync(dir, { recursive: true })) {
    if (!rel.endsWith('.js')) continue
    const id = normalize(join(dir, rel))
    const path = normalize(rel).replace(/^.*node_modules\//, 'npm/')
    const group = path.startsWith('npm/')
      ? path.match(/^npm\/((?:@[^/]+\/)?[^/]+)/)[1]
      : path.split('/').slice(0, 3).join('/')
    files.set(id, {
      owner,
      path,
      group,
      bytes: statSync(id).size,
      consumers: [],
    })
  }
}
for (const consumer of ['core', 'plugins', 'ui']) {
  const entry = normalize(resolve('packages', consumer, 'dist/index.js'))
  const { output } = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'ownership-audit',
        resolveId(id) {
          if (id === 'probe') return '\0probe'
        },
        load(id) {
          if (id === '\0probe')
            return (
              'import * as api from ' +
              JSON.stringify(entry) +
              '; globalThis.audit=api'
            )
        },
      },
    ],
    build: {
      write: false,
      reportCompressedSize: false,
      rollupOptions: { input: 'probe' },
    },
  })
  for (const chunk of output)
    if (chunk.type === 'chunk')
      for (const [id, info] of Object.entries(chunk.modules)) {
        const file = files.get(normalize(id))
        if (file && info.renderedLength && !file.consumers.includes(consumer))
          file.consumers.push(consumer)
      }
  if (
    ![...files.values()].some(
      f => f.owner === consumer && f.consumers.includes(consumer),
    )
  )
    throw Error('Missing ' + consumer)
}
// Follow the cross-package field bridges as well as local JS imports.
const base = resolve('packages/core-runtime/dist')
function closure(entries) {
  const ids = new Set(entries)
  for (const id of ids) {
    const code = readFileSync(id, 'utf8')
    for (const [, spec] of code.matchAll(
      /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"](\.[^'"]+\.js|@quarelle\/core-runtime\/internal\/field-deps\/\d+)['"]/g,
    )) {
      const target = normalize(
        spec.startsWith('.')
          ? resolve(dirname(id), spec)
          : resolve(base, spec.split('/internal/')[1] + '.js'),
      )
      if (!files.has(target)) throw Error('Missing local file ' + target)
      ids.add(target)
    }
  }
  return ids
}
const entry = normalize(resolve('packages/plugins-runtime/dist/baseFields.js'))
const controls = closure([entry])
const other = closure(
  readdirSync(base)
    .filter(x => x.endsWith('.js'))
    .map(x => normalize(join(base, x))),
)
if (other.has(entry)) throw Error('Fields imported by other primitive entries')
for (const id of controls) {
  if (id.startsWith(normalize(join(base, 'field-deps')) + '/')) continue
  if (other.has(id) !== (files.get(id).owner === 'core-runtime'))
    throw Error('Wrong field owner: ' + id)
  files.get(id).fields = other.has(id) ? 'shared' : 'exclusive'
}
for (const group of ['shared', 'exclusive']) {
  const list = [...controls].filter(id => files.get(id).fields === group)
  console.log(
    'baseFields',
    group,
    list.length,
    'files',
    list.reduce((s, id) => s + files.get(id).bytes, 0),
    'bytes',
    list.filter(id => readFileSync(id, 'utf8').includes('createContext'))
      .length,
    'context candidates',
  )
}
const rows = [...files.values()]
mkdirSync('tmp', { recursive: true })
writeFileSync('tmp/package-owners.json', JSON.stringify(rows, null, 2))
for (const owner of packageNames) {
  const totals = new Map()
  for (const f of rows.filter(f => f.owner === owner)) {
    const key = f.consumers.join('+') || 'no rendered JS'
    totals.set(key, (totals.get(key) ?? 0) + f.bytes)
  }
  console.log(owner, Object.fromEntries(totals))
}
