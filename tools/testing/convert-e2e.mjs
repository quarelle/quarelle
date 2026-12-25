import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { convert } from 'ast-v8-to-istanbul'
import { parseAstAsync } from 'vitest/node'
import { e2eMetrics, owned } from './e2e-metrics.mjs'

const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const dimensions = [
  ['statementMap', 's'],
  ['fnMap', 'f'],
  ['branchMap', 'b'],
]

function sameKeys(left, right) {
  const keys = Object.keys(left)
  return (
    keys.length === Object.keys(right).length &&
    keys.every(k => Object.hasOwn(right, k))
  )
}

// IDs are stable only within one immutable generated script. Across chunks
// append records so the reader can identify duplicate source coordinates.
export function merge(target, data, first, lazy) {
  for (const [map, counts] of dimensions) {
    if (
      !sameKeys(data[map], data[counts]) ||
      (!first && !sameKeys(target[map], data[map]))
    )
      throw Error('Inconsistent coverage inventory: ' + data.path + ' ' + map)
    for (const [id, location] of Object.entries(data[map])) {
      const key = first ? target.next[counts]++ : id
      if (first) target[map][key] = location
      else if (JSON.stringify(target[map][key]) !== JSON.stringify(location))
        throw Error('Inconsistent coverage shape: ' + data.path)
      const union = (n, previous) => {
        if (!Number.isSafeInteger(n) || n < 0)
          throw Error('Invalid AST count: ' + data.path)
        return Number(!lazy && (n > 0 || previous > 0))
      }
      const value = data[counts][id]
      if (
        counts === 'b'
          ? !Array.isArray(value) || value.length !== location.locations.length
          : Array.isArray(value)
      )
        throw Error('Invalid AST shape: ' + data.path)
      const prev = target[counts][key]
      target[counts][key] = Array.isArray(value)
        ? value.map((n, i) => union(n, prev?.[i]))
        : union(value, prev)
    }
  }
}

export async function convertChunk(file, code, map, profiles) {
  const sources = new Map()
  const sourceMap = {
    version: 3,
    mappings: map.mappings,
    names: map.names ?? [],
    sourcesContent: map.sourcesContent,
    sources: map.sources.map((path, i) => {
      const original = resolve(owned(path) ? path : '.external/' + i + '.js')
      if (owned(path)) sources.set(original, path)
      return pathToFileURL(original).href
    }),
  }
  if (!sources.size) return {}
  const url = pathToFileURL(resolve(file)).href
  const files = {}
  const lazy = profiles.length === 0
  for (const functions of lazy ? [[]] : profiles) {
    const raw = await convert({
      // The converter marks logical expressions as visited on the AST itself.
      ast: await parseAstAsync(code),
      code,
      sourceMap,
      coverage: { url, functions },
      wrapperLength: 0,
    })
    for (const [absolute, path] of sources) {
      const data = raw[absolute]
      if (!data || data.path !== absolute)
        throw Error('Missing AST source ' + file + ': ' + path)
      const first = !files[path]
      const target = (files[path] ??= {
        path,
        statementMap: {},
        fnMap: {},
        branchMap: {},
        s: {},
        f: {},
        b: {},
        next: { s: 0, f: 0, b: 0 },
      })
      merge(target, data, first, lazy)
    }
  }
  return files
}

async function generate(directory) {
  const mode = basename(directory)
  const profiles = new Map()
  e2eMetrics(directory, mode, undefined, ({ file, functions }) => {
    if (!profiles.has(file)) profiles.set(file, new Map())
    profiles.get(file).set(sha(JSON.stringify(functions)), functions)
  })
  const maps = readFileSync(join(directory, 'source-maps.json'))
  const files = {}
  const lazy = []
  for (const [file, { sha256, map }] of Object.entries(JSON.parse(maps))) {
    const bytes = gunzipSync(
      readFileSync(join(directory, 'scripts', sha256 + '.js.gz')),
    )
    if (sha(bytes) !== sha256) throw Error('Script mismatch: ' + file)
    if (!profiles.has(file)) lazy.push(file)
    const chunk = await convertChunk(file, bytes.toString(), map, [
      ...(profiles.get(file)?.values() ?? []),
    ])
    for (const [path, data] of Object.entries(chunk)) {
      if (files[path]) merge(files[path], data, true, false)
      else files[path] = data
    }
  }
  for (const data of Object.values(files)) delete data.next
  const output = JSON.stringify(files)
  const root = join(directory, 'ast')
  mkdirSync(root, { recursive: true })
  writeFileSync(join(root, 'coverage-final.json'), output)
  writeFileSync(
    join(root, 'metadata.json'),
    JSON.stringify({
      version: 2,
      mode,
      lazy,
      coverage: sha(output),
      maps: sha(maps),
      index: sha(readFileSync(join(directory, 'attachments/v8/index.json'))),
    }),
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await generate(resolve(process.argv[2]))
