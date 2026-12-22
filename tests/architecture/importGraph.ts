/**
 * Граф импортов `libs` для стражей слоёв (ADR 0163): рёбра относительных импортов,
 * реэкспортов и динамических `import()` без тестов и историй; у каждого модуля — слой.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const LIB = fileURLToPath(new URL('../../libs/', import.meta.url))
const SRC = resolve(LIB, '..')

/** Слой модуля (ADR 0163, §1); `entry` — входы пакета, `vendor` — исходники пакета (ADR 0143). */
export type Layer =
  'util' | 'ui' | 'core' | 'grid' | 'shared' | 'plugins' | 'entry' | 'vendor'

/** Какие слои может импортировать слой; вендор — как пакет, любому слою. */
export const ALLOWED: Record<Layer, readonly Layer[]> = {
  util: [],
  ui: ['util'],
  core: ['util'],
  grid: ['core', 'ui', 'util'],
  shared: ['core', 'ui', 'util'],
  plugins: ['core', 'ui', 'util', 'shared'],
  entry: ['util', 'ui', 'core', 'grid', 'shared', 'plugins'],
  vendor: [],
}

export interface Module {
  /** Путь от корня репозитория: `libs/grid/engine/src/assembly/features.ts`, `index.ts`. */
  path: string
  layer: Layer
  /** Папка плагина для слоя `plugins`. */
  plugin?: string
}

export interface Edge {
  from: Module
  to: Module
  typeOnly: boolean
}

const SKIPPED_DIRS = new Set(['__tests__', 'test', 'stories', '__mocks__'])

const toPath = (file: string) => relative(SRC, file).split('\\').join('/')

export const moduleOf = (path: string): Module => {
  const [, area, project, name] = path.split('/')
  if (!path.startsWith('libs/')) return { path, layer: 'entry' }
  if (area === 'runtime')
    return { path, layer: project === 'virtualization' ? 'vendor' : 'util' }
  if (area === 'grid')
    return { path, layer: project === 'rendering' ? 'grid' : 'core' }
  if (area === 'plugins')
    return project === 'features'
      ? {
          path,
          layer: 'plugins',
          plugin: name!.replace(/-([a-z])/g, (_, letter: string) =>
            letter.toUpperCase(),
          ),
        }
      : { path, layer: 'shared' }
  if (area === 'ui') return { path, layer: 'ui' }
  throw Error('Unknown source layer: ' + path)
}

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap(name => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      return SKIPPED_DIRS.has(name) ? [] : sourceFiles(path)
    }
    return /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name)
      ? [path]
      : []
  })

const isFile = (path: string) => {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

const resolveImport = (from: string, specifier: string) => {
  const base = resolve(dirname(from), specifier)
  return [
    `${base}.ts`,
    `${base}.tsx`,
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
    base,
  ].find(isFile)
}

const IMPORT =
  /(?:import|export)\s+(type\s+)?(?:[^'";]*?\s+from\s+)?['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\)/g

/** Исходники библиотек и входы пакетов поставки, без тестов и историй. */
export const modules = (): Module[] =>
  [
    ...sourceFiles(LIB),
    ...['core', 'plugins', 'ui'].flatMap(name =>
      sourceFiles(join(SRC, 'packages', name, 'src')),
    ),
  ].map(file => moduleOf(toPath(file)))

let cached: Edge[] | undefined

/** Рёбра графа; импорт только типов — тоже ребро. */
export const edges = (): Edge[] => {
  if (cached) return cached
  cached = modules().flatMap(from => {
    const file = join(SRC, from.path)
    const text = readFileSync(file, 'utf8')
    return [...text.matchAll(IMPORT)].flatMap(match => {
      const target = resolveImport(file, match[2] ?? match[3])
      return target
        ? [{ from, to: moduleOf(toPath(target)), typeOnly: !!match[1] }]
        : []
    })
  })
  return cached
}

/** Текст модуля по пути от корня репозитория. */
export const sourceOf = (path: string) => readFileSync(join(SRC, path), 'utf8')

/** Ключ ребра для базы: `libs/ui/button/src/a.ts -> libs/ui/styles/src/b.ts`. */
export const edgeKey = ({ from, to }: Edge) => `${from.path} -> ${to.path}`
