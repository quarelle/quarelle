import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(import.meta.dirname, '../..')
const digest = code => createHash('sha256').update(code).digest('hex')
const slash = path => path.replaceAll('\\', '/')

// Store one private, relocatable index per build. Never serve or pack the maps.
function normalize(map, directory, file) {
  if (map.version !== 3 || typeof map.mappings !== 'string')
    throw Error('Invalid map for ' + file)
  map.sources = map.sources.map(source => {
    if (!source || source.startsWith('\0')) return source
    const path = source.startsWith('file:')
      ? fileURLToPath(source)
      : resolve(directory, map.sourceRoot || '', source)
    return slash(relative(root, path))
  })
  delete map.sourceRoot
  map.file = file
  return map
}

// Inline workers have their own V8 script. Record the payload before Vite
// embeds it in a wrapper. The Blob bootstrap is outside this payload.
export function workerMaps(dist, capture) {
  return {
    name: 'quarelle-worker-maps',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk' || !chunk.isEntry) continue
        if (!chunk.map) throw Error('Missing worker map: ' + chunk.fileName)
        const map = normalize(
          JSON.parse(chunk.map.toString()),
          dirname(join(dist, chunk.fileName)),
          chunk.fileName,
        )
        if (!map.sources.some(s => s.endsWith('/xlsx.worker.ts')))
          throw Error('Missing XLSX worker source')
        capture({ sha256: digest(chunk.code), length: chunk.code.length, map })
      }
    },
  }
}

export function saveMaps(dist, destination, extra = {}) {
  const files = {}
  function add(file, map) {
    if (!existsSync(join(dist, file))) return // e.g. an inline worker
    normalize(map, dirname(join(dist, file)), file)
    files[file] = { sha256: digest(readFileSync(join(dist, file))), map }
  }
  for (const name of readdirSync(dist, { recursive: true })) {
    if (!name.endsWith('.map')) continue
    const path = join(dist, name)
    if (name.endsWith('.js.map'))
      add(slash(name.slice(0, -4)), JSON.parse(readFileSync(path, 'utf8')))
    unlinkSync(path)
  }
  for (const [file, map] of Object.entries(extra)) add(file, map)
  const mapped = Object.values(files).some(
    ({ map }) => map.mappings && map.sources.some(isSource),
  )
  if (!mapped) throw Error('No Quarelle source mappings in ' + dist)
  mkdirSync(dirname(destination), { recursive: true })
  writeFileSync(destination, JSON.stringify(files))
  return files
}

const isSource = path => /^(libs|packages)\/.+\/src\/.+\.tsx?$/.test(path)

// Supply original module maps to Vite without touching installed JS or adding
// sourceMappingURL comments to the package. Vite composes the second transform.
export function packageMaps(names, installed) {
  const modules = new Map()
  for (const name of names) {
    const index = join(root, 'packages', name, '.source-maps/index.json')
    const files = JSON.parse(readFileSync(index, 'utf8'))
    if (
      name === 'plugins-runtime' &&
      !files['baseFields.js']?.map.sources.includes(
        'packages/plugins-runtime/src/baseFields.ts',
      )
    )
      throw Error('Missing transferred Base UI field mappings')
    for (const [file, entry] of Object.entries(files)) {
      const path = join(installed(name), file)
      if (digest(readFileSync(path)) !== entry.sha256)
        throw Error('Source map does not match installed JS: ' + path)
      modules.set(slash(path), entry.map)
    }
  }
  return {
    name: 'quarelle-consumer-source-maps',
    enforce: 'pre',
    load(id) {
      const map = modules.get(slash(id))
      if (!map) return
      return {
        code: readFileSync(id, 'utf8'),
        map: {
          ...map,
          sources: map.sources.map(s =>
            !s || s.startsWith('\0') ? s : slash(resolve(root, s)),
          ),
        },
      }
    },
  }
}
