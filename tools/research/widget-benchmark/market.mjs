import { createRequire } from 'node:module'
import { writeFileSync, mkdirSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const req = createRequire(import.meta.url)
const semver = createRequire(req.resolve('eslint/package.json'))('semver')
const cache = new Map(),
  sizes = new Map()
async function get(url) {
  if (new URL(url).origin !== 'https://registry.npmjs.org') throw Error(url)
  const r = await fetch(url, {
    headers: { accept: 'application/vnd.npm.install-v1+json' },
    redirect: 'error',
  })
  if (!r.ok) throw Error(url + ' ' + r.status)
  return r
}
async function size(dist) {
  const b = Buffer.from(await (await get(dist.tarball)).arrayBuffer())
  let bytes = dist.unpackedSize
  if (!bytes) {
    const t = gunzipSync(b)
    bytes = 0
    for (let i = 0; i < t.length && t[i];) {
      const s = parseInt(t.toString('ascii', i + 124, i + 136), 8)
      if (![120, 103, 76, 75].includes(t[i + 156])) bytes += s
      i += 512 + 512 * Math.ceil(s / 512)
    }
  }
  return { packed: b.length, bytes }
}
mkdirSync('tmp', { recursive: true })
const result = {}
const scenarios = {
  rdg: { 'react-data-grid': 'latest' },
  tessera: {
    '@tanstack/react-table': '9.3.1',
    '@tanstack/react-store': '0.11.2',
  },
  ag: { 'ag-grid-react': 'latest' },
  mui: {
    '@mui/x-data-grid': 'latest',
    '@mui/material': 'latest',
    '@emotion/react': 'latest',
    '@emotion/styled': 'latest',
  },
  material: {
    '@mui/material': 'latest',
    '@emotion/react': 'latest',
    '@emotion/styled': 'latest',
  },
  tanstack: {
    '@tanstack/react-table': '9.3.1',
    '@tanstack/react-virtual': 'latest',
  },
  aria: { 'react-aria-components': 'latest' },
}
for (const [k, roots] of Object.entries(scenarios)) {
  const q = Object.entries(roots),
    graph = {}
  while (q.length) {
    const batch = q.splice(0, 8)
    const meta = await Promise.all(
      batch.map(([name]) => {
        if (!cache.has(name))
          cache.set(
            name,
            get('https://registry.npmjs.org/' + name.replace('/', '%2f')).then(
              r => r.json(),
            ),
          )
        return cache.get(name)
      }),
    )
    const promises = []
    for (const [i, [name, range]] of batch.entries()) {
      const m = meta[i],
        latest = m['dist-tags'].latest
      const version =
        m['dist-tags'][range] ??
        Object.values(graph).find(
          x => x.name === name && semver.satisfies(x.version, range),
        )?.version ??
        (semver.satisfies(latest, range)
          ? latest
          : semver.maxSatisfying(Object.keys(m.versions), range))
      const id = name + '@' + version,
        d = m.versions[version]
      if (!d) throw Error(id + ' ' + range)
      if (graph[id]) continue
      graph[id] = { name, version }
      if (!sizes.has(id)) sizes.set(id, size(d.dist))
      promises.push(sizes.get(id).then(v => Object.assign(graph[id], v)))
      for (const [n, r] of Object.entries({
        ...d.peerDependencies,
        ...d.dependencies,
      })) {
        if (
          ['react', 'react-dom', '@types/react', '@types/react-dom'].includes(
            n,
          ) ||
          d.optionalDependencies?.[n] ||
          (!d.dependencies?.[n] && d.peerDependenciesMeta?.[n]?.optional)
        )
          continue
        q.push([n, r])
      }
    }
    await Promise.all(promises)
  }
  const rows = Object.values(graph)
  const totals = {
    roots: rows
      .slice(0, Object.keys(roots).length)
      .map(x => x.name + '@' + x.version),
    count: rows.length,
    packed: rows.reduce((s, x) => s + x.packed, 0),
    bytes: rows.reduce((s, x) => s + x.bytes, 0),
  }
  console.log(k, totals)
  result[k] = { totals, graph }
  writeFileSync('tmp/market.json', JSON.stringify(result, null, 2))
}
