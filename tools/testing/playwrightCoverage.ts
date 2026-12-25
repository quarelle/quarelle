import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import type { Page } from '@playwright/test'

type Attempt = { testId: string; repeatEachIndex: number; retry: number }
type Profile = Awaited<ReturnType<Page['coverage']['stopJSCoverage']>>
type Assets = Record<string, { sha256: string }>
type Segment = {
  file: string
  scripts: number
  sources: string[]
  reason: string
  sha256: string
}

function attemptPath(info: Attempt) {
  const key = createHash('sha256').update(info.testId).digest('hex')
  return key + '-' + info.repeatEachIndex + '-' + info.retry
}

const indexes = new Map<string, Assets>()
function assetsFor(root: string) {
  const file = join(dirname(dirname(root)), 'source-maps.json')
  const cached = indexes.get(file)
  if (cached) return cached
  const maps: Assets = JSON.parse(readFileSync(file, 'utf8'))
  const assets = Object.fromEntries(
    Object.entries(maps).map(([name, entry]) => [
      name,
      { sha256: entry.sha256 },
    ]),
  )
  indexes.set(file, assets)
  return assets
}

function saveProfile(root: string, origin: string, profile: Profile) {
  const assets = assetsFor(root)
  const scripts = []
  for (const { url, source, scriptId, functions } of profile) {
    if (!/^https?:/.test(url)) continue
    const location = new URL(url)
    if (location.origin !== origin || !location.pathname.endsWith('.js'))
      continue
    const file = decodeURIComponent(location.pathname.slice(1))
    const entry = assets[file]
    if (!entry || !source) throw Error('Missing source or map for ' + file)
    const sha256 = createHash('sha256').update(source).digest('hex')
    if (sha256 !== entry.sha256) throw Error('V8 source mismatch: ' + file)
    const path = join(root, '../../scripts', sha256 + '.js.gz')
    if (!existsSync(path)) writeFileSync(path, gzipSync(source))
    scripts.push({ scriptId, url, file, sha256, functions })
  }
  if (
    !scripts.some(s => s.functions.some(f => f.ranges.some(r => r.count > 0)))
  )
    throw Error('No executed application JavaScript')
  return scripts
}

export function coverageSession(
  root: string,
  info: Attempt,
  coverage: Pick<Page['coverage'], 'startJSCoverage' | 'stopJSCoverage'>,
  url: () => string,
) {
  const directory = join(root, attemptPath(info))
  mkdirSync(directory, { recursive: true })
  mkdirSync(join(root, '../../scripts'), { recursive: true })
  const segments: Segment[] = []
  let active = false
  let documents = 0

  function persist(complete: boolean) {
    writeFileSync(
      join(directory, 'attempt.json'),
      JSON.stringify({
        testId: info.testId,
        repeatEachIndex: info.repeatEachIndex,
        retry: info.retry,
        complete,
        segments,
      }),
    )
  }
  persist(false)

  async function flush(reason: string) {
    if (!active) return
    active = false
    const origin = new URL(url()).origin
    const profile = await coverage.stopJSCoverage()
    const scripts = saveProfile(root, origin, profile)
    const file = segments.length + '.json.gz'
    const compressed = gzipSync(JSON.stringify(scripts))
    writeFileSync(join(directory, file), compressed)
    segments.push({
      file,
      scripts: scripts.length,
      sources: scripts.map(s => s.sha256),
      reason,
      sha256: createHash('sha256').update(compressed).digest('hex'),
    })
    persist(false)
  }

  return {
    documentLoaded() {
      documents++
    },
    async beforeNavigation(reason: 'goto' | 'reload') {
      await flush(reason)
      await coverage.startJSCoverage({ resetOnNavigation: true })
      active = true
    },
    async finish() {
      await flush('end')
      if (!segments.length || segments.length !== documents)
        throw Error('Incomplete V8 coverage across page navigations')
      persist(true)
    },
  }
}

export function readAttempt(root: string, info: Attempt) {
  const path = attemptPath(info)
  const directory = join(root, path)
  const file = join(directory, 'attempt.json')
  if (!existsSync(file)) return { path, complete: false, segments: [] }
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'))
    const segments: Segment[] = data.segments
    const complete =
      data.complete === true &&
      data.testId === info.testId &&
      data.repeatEachIndex === info.repeatEachIndex &&
      data.retry === info.retry &&
      segments.length > 0 &&
      segments.every((s, i) => {
        if (
          s.file !== i + '.json.gz' ||
          !s.scripts ||
          s.sources.length !== s.scripts
        )
          return false
        const bytes = readFileSync(join(directory, s.file))
        return (
          createHash('sha256').update(bytes).digest('hex') === s.sha256 &&
          s.sources.every(
            hash =>
              /^[a-f0-9]{64}$/.test(hash) &&
              existsSync(join(root, '../../scripts', hash + '.js.gz')),
          )
        )
      })
    return { path, complete, segments }
  } catch (error) {
    return { path, complete: false, segments: [], error: String(error) }
  }
}

export function selectAttempts<T extends { status: string; complete: boolean }>(
  results: T[],
) {
  return results.map((r, i) => ({
    ...r,
    selected: i === results.length - 1 && r.status === 'passed' && r.complete,
  }))
}
