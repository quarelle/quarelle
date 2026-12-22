import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  readdirSync,
  statSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
const src = resolve(process.argv[2], '.nx/previous')
const root = mkdtempSync(resolve('tmp/c-'))
const scope = '@tessera-grid/'
const dest = join(root, 'node_modules', scope)
console.log(root)
const read = f => readFileSync(f, 'utf8')
const write = (f, data) =>
  writeFileSync(join(root, f), JSON.stringify(data, null, 2))
const names = readdirSync(src)
const split = names.includes('ui-button')
write('package.json', { name: 'experiment', private: true, version: '0.0.1' })
writeFileSync(join(root, 'pnpm-workspace.yaml'), "packages: ['stage/*']\n")
const files = p =>
  readdirSync(p, { recursive: true })
    .map(f => join(p, f))
    .filter(f => statSync(f).isFile())
const stats = {}
const sizes = {}
for (const n of names) {
  const p = join(root, 'stage', n, 'dist')
  cpSync(join(src, n), p, { recursive: true })

  const pkg = JSON.parse(
    read(resolve(process.argv[2], 'packages', n, 'package.json')),
  )
  const deps = new Set()
  if (split)
    for (const f of files(p).filter(x => /\.(js|ts|css)$/.test(x))) {
      for (const [, d] of read(f).matchAll(/['"]@tessera-grid\/([\w-]+)/g))
        if (names.includes(d) && d !== n) deps.add(d)
    }
  if (split && pkg.imports?.['#qrl-theme']?.browser?.startsWith(scope))
    deps.add('core-runtime')
  if (split)
    pkg.dependencies = Object.fromEntries([
      ...Object.entries(pkg.dependencies ?? {}).filter(
        ([id]) => !id.startsWith(scope),
      ),
      ...[...deps]
        .filter(d => !pkg.peerDependencies?.[scope + d])
        .map(d => [scope + d, 'workspace:*']),
    ])
  for (const k of ['dependencies', 'peerDependencies'])
    for (const [id, v] of Object.entries(pkg[k] ?? {}))
      if (v.startsWith('workspace:')) pkg[k][id] = '0.0.1'
  const all = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies })
  stats[n] = {
    deps: all.filter(d => d.startsWith(scope)).map(d => d.slice(scope.length)),
    external: all.filter(d => !d.startsWith(scope)),
  }
  write('stage/' + n + '/package.json', pkg)
}
mkdirSync(join(root, 'packs'))
const packArgs = [
  '--reporter=silent',
  '-r',
  'pack',
  '--filter',
  '@tessera-grid/*',
  '--pack-destination',
  'packs',
]
if (process.platform === 'win32') {
  execFileSync('cmd.exe', ['/d', '/c', 'pnpm', ...packArgs], {
    cwd: root,
    stdio: 'inherit',
  })
} else execFileSync('pnpm', packArgs, { cwd: root, stdio: 'inherit' })
for (const n of names) {
  const a = 'tessera-grid-' + n + '-0.0.1.tgz'
  const t = [join(root, 'packs', a), join(root, 'stage', n, 'packs', a)].find(
    f => existsSync(f),
  )
  const p = join(dest, n)
  mkdirSync(p, { recursive: true })
  execFileSync('tar', ['-xf', t, '-C', p, '--strip-components', '1'])
  const list = files(p)
  const byType = {}
  for (const file of list) {
    const type = file.includes('flag-icons')
      ? 'flags'
      : file.includes('LICENSE')
        ? 'licenses'
        : file.endsWith('.d.ts')
          ? 'types'
          : file.endsWith('.js')
            ? 'js'
            : file.endsWith('.css')
              ? 'css'
              : 'metadata'
    byType[type] = (byType[type] ?? 0) + statSync(file).size
  }
  sizes[n] = byType
  Object.assign(stats[n], {
    packed: statSync(t).size,
    bytes: list.reduce((s, f) => s + statSync(f).size, 0),
    files: list.length,
  })
}
write('stats.json', stats)
write('sizes.json', sizes)
const extras = ['phone', 'flags'].filter(n => names.includes(n))
const flagOwner = split ? 'ui-phone-field' : (extras.at(-1) ?? 'ui')
if (
  !sizes[flagOwner].flags ||
  Object.values(sizes).filter(s => s.flags).length !== 1
)
  throw Error('Check flags')
for (const scenario of [
  'core',
  'core plugins',
  'ui',
  'core plugins ui',
  ...extras,
  ...(extras.length
    ? ['ui ' + extras.join(' '), 'core plugins ui ' + extras.join(' ')]
    : []),
  ...(extras.length === 2 ? ['ui phone', 'phone flags'] : []),
  ...(split
    ? [
        'ui-button',
        'ui-calendar',
        'ui-phone-field',
        'ui-select',
        'ui-combobox',
        'ui-button ui-calendar ui-select',
      ]
    : ['core-runtime']),
]) {
  const graph = new Set(scenario.split(' '))
  for (const n of graph) for (const d of stats[n].deps) graph.add(d)
  const rows = [...graph].map(n => stats[n])
  console.log(
    scenario,
    graph.size,
    rows.reduce((s, r) => s + r.deps.length, 0),
    ...['packed', 'bytes', 'files'].map(k =>
      rows.reduce((s, r) => s + r[k], 0),
    ),
    [...new Set(rows.flatMap(r => r.external))].join(','),
  )
}
