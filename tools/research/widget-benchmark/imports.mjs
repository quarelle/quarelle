// Compare imports in one packed consumer fixture from partition.mjs family.
import postcss from 'postcss'
import assert from 'node:assert/strict'
import { cpSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'
const root = resolve(process.argv[2])
const stats = JSON.parse(readFileSync(join(root, 'stats.json'), 'utf8'))
const prefix = '@tessera-grid/'
const req = createRequire(join(root, 'package.json'))
const dir = mkdtempSync(join(root, 'imports-'))
const entry = join(dir, 'entry.js')
function archives(pkgs) {
  const s = new Set(['core', ...pkgs])
  for (const n of s) for (const d of stats[n].deps) s.add(d)
  return [s.size, [...s].reduce((a, k) => a + stats[k].packed, 0)]
}
function declarations(css) {
  const result = []
  postcss.parse(css).walkDecls(decl => {
    let key = decl.toString()
    for (let p = decl.parent; p.parent; p = p.parent)
      key = (p.selector ?? p.name + p.params) + ':' + key
    result.push(key)
  })
  return result.sort()
}
const report = {}
for (const names of [
  ['columnSorting'],
  ['rowSelection'],
  ['columnFiltering'],
  ['cellEditing'],
  ['columnSorting', 'rowSelection', 'columnFiltering', 'cellEditing'],
]) {
  const pkgs = names.map(
    n => 'plugin-' + n.replace(/[A-Z]/g, c => '-' + c.toLowerCase()),
  )
  for (const [i, n] of names.entries()) {
    assert.equal(typeof req(prefix + pkgs[i])[n], 'function')
    assert.equal(req(prefix + pkgs[i])[n], req(prefix + 'plugins')[n])
  }
  const rows = []
  let baseline
  for (const mode of ['direct', 'catalog', 'mixed']) {
    const imports = [
      "import {DataGrid,useCreateTable} from '@tessera-grid/core'",
    ]
    const refs = ['DataGrid', 'useCreateTable']
    for (const [i, n] of names.entries()) {
      if (mode !== 'catalog') {
        imports.push('import {' + n + "} from '" + prefix + pkgs[i] + "'")
        refs.push(n)
      }
      if (mode !== 'direct') {
        imports.push(
          'import {' + n + ' as ' + n + "Catalog} from '" + prefix + "plugins'",
        )
        refs.push(n + 'Catalog')
      }
    }
    writeFileSync(
      entry,
      imports.join('\n') + '\nglobalThis.audit=[' + refs.join(',') + ']',
    )
    const result = await build({
      root,
      configFile: false,
      publicDir: false,
      logLevel: 'error',
      build: {
        write: false,
        reportCompressedSize: false,
        rollupOptions: { input: entry },
      },
    })
    const out = result.output ?? result[0].output
    const sizes = [0, 0],
      modules = new Set(),
      styles = []
    for (const a of out) {
      if (a.type === 'chunk') {
        sizes[0] += gzipSync(a.code).length
        for (const [id, m] of Object.entries(a.modules))
          if (m.renderedLength > 0 && id !== entry) modules.add(id)
      } else if (a.fileName.endsWith('.css')) {
        sizes[1] += gzipSync(a.source).length
        styles.push(a.source)
      }
    }
    writeFileSync(
      join(dir, names.join('+') + '-' + mode + '.css'),
      styles.join('\n'),
    )
    const normalized = declarations(styles.join('\n'))
    baseline ??= normalized
    assert.deepEqual(normalized, baseline)
    const row = {
      mode,
      archive: archives(mode === 'direct' ? pkgs : ['plugins']),
      gzip: sizes,
      modules: [...modules].sort(),
    }
    console.log(names.join('+'), mode, ...row.archive, ...sizes, modules.size)
    rows.push(row)
  }
  const js = r => r.modules.filter(x => !x.endsWith('.css'))
  for (const r of rows.slice(1)) assert.deepEqual(js(r), js(rows[0]))
  report[names.join('+')] = rows
}
writeFileSync(join(dir, 'report.json'), JSON.stringify(report))
console.log(dir)

// Model the same implementation resolved from a second installed path.
// Only the version and placement change. No dependency installation.
const name = prefix + 'plugin-column-sorting'
const second = join(dir, 'node_modules', name)
cpSync(join(root, 'node_modules', name), second, { recursive: true })
const manifest = join(second, 'package.json')
writeFileSync(
  manifest,
  JSON.stringify({
    ...JSON.parse(readFileSync(manifest, 'utf8')),
    version: '0.0.2',
  }),
)
const local = createRequire(entry)
assert.notEqual(
  local(name).columnSorting,
  local(prefix + 'plugins').columnSorting,
)
console.log('Two resolved copies yield different sorting factories')
