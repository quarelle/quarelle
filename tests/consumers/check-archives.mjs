// ADR 0422. Only files actually published by pnpm pack count here.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, posix } from 'node:path'
import ts from 'typescript'
import {
  allowsArtifact,
  isInternal,
} from '../../tools/workspace/packageOwnership.ts'
import {
  packageEdges,
  packageNames,
} from '../../tools/workspace/workspacePackages.ts'
const scope = '@quarelle/'
const read = p => JSON.parse(readFileSync(p, 'utf8'))
function fieldFiles(dist) {
  const files = new Set(['baseFields.js'])
  for (const file of files) {
    const source = readFileSync(join(dist, file), 'utf8')
    for (const { fileName } of ts.preProcessFile(source, true, true)
      .importedFiles) {
      if (!fileName.startsWith('.')) continue
      const target = posix.join(posix.dirname(file), fileName)
      assert.match(target, /^node_modules\/.*@base-ui\/(react|utils)\//)
      files.add(target)
    }
  }
  return files
}
// Decimal bytes, compressed and extracted, including manifests and notices.
const budgets = {
  core: [650000, 2300000],
  plugins: [1120000, 3970000],
  ui: [590000, 2240000],
  full: [1350000, 4700000],
}
export function checkArchives(installed, packed) {
  const { version } = read('package.json')
  const sizes = {},
    owners = new Map()
  for (const n of packageNames) {
    const fields =
      n === 'plugins-runtime' ? fieldFiles(installed(n)) : undefined
    const root = join(installed(n), '..')
    const pkg = read(join(root, 'package.json'))
    assert.equal(pkg.name, scope + n)
    assert.equal(pkg.version, version, n)
    const allowed = packageEdges[n].map(d => scope + d)
    assert.ok(
      !Object.hasOwn(pkg.exports, './style.css'),
      n + ' exports a full CSS bundle',
    )
    const deps = { ...pkg.dependencies, ...pkg.peerDependencies }
    assert.deepEqual(
      Object.keys(deps)
        .filter(k => k.startsWith(scope))
        .sort(),
      allowed,
      n,
    )
    for (const d of allowed) assert.equal(deps[d], version, n + ' -> ' + d)
    const grid = n === 'core' || n === 'plugins'
    const production = allowed.filter(d => d !== scope + 'core')
    if (grid) production.push('@tanstack/react-store')
    assert.deepEqual(
      Object.keys(pkg.dependencies ?? {}).sort(),
      production.sort(),
      n + ' runtime dependencies',
    )
    const peers = ['react', 'react-dom']
    if (grid) peers.push('@tanstack/react-table')
    if (n === 'plugins') peers.push(scope + 'core')
    assert.deepEqual(
      Object.keys(pkg.peerDependencies ?? {}).sort(),
      peers.sort(),
      n + ' peers',
    )
    assert.deepEqual(Object.keys(pkg.optionalDependencies ?? {}), [])
    let bytes = 0
    for (const file of readdirSync(root, { recursive: true })) {
      const path = join(root, file)
      const s = statSync(path)
      if (!s.isFile()) continue
      bytes += s.size
      const id = file.replaceAll('\\', '/')
      assert.doesNotMatch(
        id,
        /(?:\.map$|^\.source-maps\/)/,
        n + ' ships source maps',
      )
      if (id.endsWith('.js'))
        assert.doesNotMatch(
          readFileSync(path, 'utf8'),
          /^\s*\/\/[#@]\s*sourceMappingURL=/m,
          id,
        )
      assert.notEqual(id, 'dist/style.css', n + ' ships a full CSS bundle')
      if (isInternal(n) && id.startsWith('dist/') && /\.(?:js|css)$/.test(id))
        assert.ok(
          allowsArtifact(n, id.slice(5), fields),
          n + ' contains unclassified module ' + id + ' (ADR 0423)',
        )
      // ADR 0458: identical vendor modules must have one physical owner.
      const lucide = id.includes('/node_modules/lucide-react/')
      if (lucide && !id.includes('/dist/esm/icons/'))
        assert.equal(
          n,
          'core-runtime',
          'Lucide infrastructure outside core-runtime: ' + id,
        )
      if (
        lucide ||
        /^dist\/(?:runtime|ui|grid|plugins)\/.*\.(js|css)$/.test(id) ||
        id.includes('/node_modules/@base-ui/')
      ) {
        const key = id.replace(/^.*node_modules\//, 'npm/')
        assert.ok(
          !owners.has(key),
          key + ' duplicated in ' + owners.get(key) + ' and ' + n,
        )
        owners.set(key, n)
      }
      if (/\.(js|ts|css)$/.test(id)) {
        const source = readFileSync(path, 'utf8')
        assert.doesNotMatch(
          source,
          /@tessera-grid\//,
          n + '/' + id + ' refers to the old scope',
        )
        if (id.endsWith('.d.ts'))
          assert.doesNotMatch(
            source,
            /['"]lucide-react(?:\/[^'"]*)?['"]/,
            n + '/' + id + ' requires bundled icon types',
          )
        for (const [, d, subpath] of source.matchAll(
          /(?:\bfrom\s*|\bimport\s*\(?\s*|\bdeclare module\s*|@import\s*)['"](@quarelle\/[\w-]+)([^'"]*)['"]/g,
        ))
          assert.ok(
            allowed.includes(d) ||
              (n === 'plugins-runtime' &&
                d === scope + n &&
                subpath === '/internal/baseFields'),
            n + '/' + id + ' imports ' + d,
          )
      }
    }
    sizes[n] = [packed(n), bytes]
  }
  assert.equal(
    owners.get('npm/lucide-react/dist/esm/createLucideIcon.js'),
    'core-runtime',
    'Missing shared Lucide factory',
  )
  for (const [name, limits] of Object.entries(budgets)) {
    const set = new Set(name === 'full' ? packageNames : [name])
    for (const n of set) for (const dep of packageEdges[n]) set.add(dep)
    const totals = limits.map((_, i) =>
      [...set].reduce((s, n) => s + sizes[n][i], 0),
    )
    console.log(name, totals[0], 'packed,', totals[1], 'unpacked')
    for (const [i, max] of limits.entries())
      assert.ok(
        totals[i] <= max,
        name +
          ' exceeds ' +
          (i ? 'unpacked' : 'archive') +
          ' budget: ' +
          totals[i] +
          ' > ' +
          max,
      )
  }
}
