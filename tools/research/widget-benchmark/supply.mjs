// Usage: node tools/research/widget-benchmark/supply.mjs FINE FOUR FIVE
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const read = p => JSON.parse(readFileSync(p, 'utf8'))
const market = read('tmp/market.json')
const baseline = market.tessera.totals
const lines = [
  'group,scenario,packages,packed_bytes,unpacked_bytes,js_gzip,css_gzip',
]
const args = process.argv.slice(2)
assert.equal(args.length, 3)
let reference
for (const [i, dir] of args.entries()) {
  const count = [34, 4, 5][i]
  const report = read(join(dir, 'report.json'))
  const m = read(join(dir, 'modules.json'))
  const modules = Object.values(m).flatMap(x => x.modules)
  assert.equal(new Set(modules).size, modules.length)
  const common = modules.filter(x => !/^ui-.*\.js$/.test(x)).sort()
  reference ??= common
  assert.deepEqual(common, reference)
  assert.equal(report.full[0], count)
  assert.deepEqual(report.full, report.all)
  assert.equal(report.core[5], count === 4)
  assert.equal(report.columnSorting[8], false)
  assert.equal(report.columnFiltering[8], true)
  for (const [name, [packages, , packed, bytes, , , js, css]] of Object.entries(
    report,
  )) {
    if (name === 'all') continue
    const ui = ['ui', 'trio'].includes(name) || /^[A-Z]/.test(name)
    const peer = ui ? { count: 0, packed: 0, bytes: 0 } : baseline
    lines.push(
      [
        count,
        name,
        packages + peer.count,
        packed + peer.packed,
        bytes + peer.bytes,
        js,
        css,
      ].join(','),
    )
  }
}
for (const [name, { graph, totals }] of Object.entries(market)) {
  const { count, packed, bytes } = totals
  lines.push(['npm', name, count, packed, bytes, '', ''].join(','))
  if (name === 'mui') {
    const base = market.material
    for (const id of Object.keys(base.graph)) assert.ok(graph[id])
    lines.push(
      [
        'npm',
        'mui-extra',
        count - base.totals.count,
        packed - base.totals.packed,
        bytes - base.totals.bytes,
        '',
        '',
      ].join(','),
    )
  }
}
const npm = ['scenario,package,version,packed_bytes,unpacked_bytes']
for (const [k, { graph }] of Object.entries(market))
  for (const { name, version, packed, bytes } of Object.values(graph))
    npm.push([k, name, version, packed, bytes].join(','))
writeFileSync('tmp/supply-npm.csv', npm.join('\n') + '\n')
writeFileSync('tmp/supply.csv', lines.join('\n') + '\n')
