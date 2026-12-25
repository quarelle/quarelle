import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { readAttempt } from './playwrightCoverage.ts'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const alphabet =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export const owned = path =>
  /^(?:libs|packages)\/.+\/src\/.+(?<!\.d)\.tsx?$/.test(path) &&
  !path.split('/').some(part => ['..', 'node_modules'].includes(part))

// ECMA-426. Generated columns restart on each line. All other fields
// accumulate across lines, including segments belonging to third parties.
function points(map, lines) {
  if (
    map.version !== 3 ||
    !Array.isArray(map.sources) ||
    typeof map.mappings !== 'string'
  )
    throw Error('Invalid application source map')
  const sources = map.sources.map(path => {
    if (!owned(path)) return null
    if (!lines.has(path)) lines.set(path, new Map())
    return lines.get(path)
  })
  const offsets = []
  const fields = [0, 0, 0, 0, 0]
  let row = 0
  const text = map.mappings
  for (let i = 0; i < text.length;) {
    if (text[i] === ';') {
      fields[0] = 0
      row++
      i++
      continue
    }
    let count = 0
    while (i < text.length && text[i] !== ',' && text[i] !== ';') {
      let n = 0
      let scale = 1
      let digit
      do {
        digit = alphabet.indexOf(text[i++])
        if (digit < 0 || scale > 2 ** 30) throw Error('Invalid VLQ')
        n += (digit % 32) * scale
        scale *= 32
      } while (digit >= 32)
      fields[count++] += n % 2 ? -(n - 1) / 2 : n / 2
    }
    if (text[i] === ',') i++
    if (count === 1) continue
    const [column, index, line, originalColumn] = fields
    if (
      ![4, 5].includes(count) ||
      column < 0 ||
      line < 0 ||
      originalColumn < 0 ||
      index < 0 ||
      index >= sources.length
    )
      throw Error('Invalid source position')
    const source = sources[index]
    if (!source) continue
    if (!source.has(line + 1)) source.set(line + 1, { covered: false })
    offsets.push({ row, column, hit: source.get(line + 1) })
  }
  return offsets
}

function positions(source, points) {
  const starts = [0]
  for (const match of source.matchAll(/\r\n|[\r\n\u2028\u2029]/g))
    starts.push(match.index + match[0].length)
  let previous = -1
  for (const p of points) {
    p.offset = starts[p.row] + p.column
    if (
      !Number.isInteger(p.offset) ||
      p.offset < previous ||
      p.offset >= (starts[p.row + 1] ?? source.length + 1)
    )
      throw Error('Mapping outside generated JavaScript')
    previous = p.offset
  }
}

// A parent's positive count must never override a nested unexecuted block.
// Resolve each document independently before taking the union of line hits.
function applyRanges(script, functions) {
  const ranges = functions
    .flatMap(f => f.ranges)
    .sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset)
  if (!ranges.length) throw Error('Missing V8 ranges')
  const stack = []
  let index = 0
  for (const point of script.points) {
    while (index < ranges.length && ranges[index].startOffset <= point.offset) {
      const range = ranges[index++]
      while (stack.length && stack.at(-1).endOffset <= range.startOffset)
        stack.pop()
      stack.push(range)
    }
    while (stack.length && stack.at(-1).endOffset <= point.offset) stack.pop()
    if (stack.at(-1)?.count > 0) point.hit.covered = true
  }
  for (const { startOffset, endOffset, count } of ranges)
    if (
      ![startOffset, endOffset, count].every(Number.isSafeInteger) ||
      startOffset < 0 ||
      endOffset <= startOffset ||
      endOffset > script.length ||
      count < 0
    )
      throw Error('Invalid V8 range')
}

export function e2eMetrics(directory, mode, results, onScript) {
  const root = join(directory, 'attachments', 'v8')
  const index = json(join(root, 'index.json'))
  results ??= index.tests.map(test => ({
    file: test.file,
    testId: test.testId,
    name: test.title,
    state: 'passed',
    attempts: test.attempts.length,
    playwrightAttempts: test.attempts.map(a => [a.retry, a.status]),
  }))
  if (
    index.version !== 2 ||
    index.mode !== mode ||
    !index.complete ||
    index.status !== 'passed' ||
    !index.tests.length ||
    index.tests.length !== results.length
  )
    throw Error('Incomplete or incompatible V8 index')
  const lines = new Map()
  const scripts = new Map()
  const maps = json(join(directory, 'source-maps.json'))
  for (const [file, { sha256, map }] of Object.entries(maps)) {
    if (!/^[a-f0-9]{64}$/.test(sha256) || map.file !== file)
      throw Error('Invalid map for ' + file)
    scripts.set(file, { sha256, points: points(map, lines) })
  }
  const pending = [...results]
  const seen = new Set()
  let documents = 0
  for (const test of index.tests) {
    const attempt = test.attempts.at(-1)
    const matching = pending.findIndex(
      r =>
        !!test.file &&
        !!test.testId &&
        r.file === test.file &&
        r.testId === test.testId &&
        r.name === test.title &&
        r.state === 'passed' &&
        r.attempts === test.attempts.length &&
        test.attempts.every(
          (a, i) =>
            a.retry === r.playwrightAttempts[i][0] &&
            a.status === r.playwrightAttempts[i][1],
        ),
    )
    if (
      matching < 0 ||
      !attempt?.selected ||
      attempt.status !== 'passed' ||
      !attempt.complete ||
      test.attempts.some(a => a !== attempt && a.selected)
    )
      throw Error('Attempt mismatch: ' + test.title)
    pending.splice(matching, 1)
    const { testId, repeatEachIndex } = test
    const { retry } = attempt
    if (![repeatEachIndex, retry].every(n => Number.isSafeInteger(n) && n >= 0))
      throw Error('Invalid attempt ID')
    const saved = readAttempt(root, { testId, repeatEachIndex, retry })
    if (
      !saved.complete ||
      seen.has(saved.path) ||
      saved.path !== attempt.path ||
      JSON.stringify(saved.segments) !== JSON.stringify(attempt.segments)
    )
      throw Error('Missing or corrupt V8 data: ' + test.title)
    seen.add(saved.path)
    for (const segment of saved.segments) {
      const path = join(root, saved.path, segment.file)
      const entries = JSON.parse(gunzipSync(readFileSync(path)).toString())
      if (entries.length !== segment.scripts)
        throw Error('Script count mismatch')
      for (const [i, entry] of entries.entries()) {
        const script = scripts.get(entry.file)
        if (
          !script ||
          script.sha256 !== entry.sha256 ||
          segment.sources[i] !== entry.sha256
        )
          throw Error('Map mismatch: ' + entry.file)
        if (script.length === undefined) {
          const path = join(root, '../../scripts', script.sha256 + '.js.gz')
          const bytes = gunzipSync(readFileSync(path))
          if (sha(bytes) !== script.sha256)
            throw Error('Script mismatch: ' + entry.file)
          const source = bytes.toString()
          positions(source, script.points)
          script.length = source.length
        }
        applyRanges(script, entry.functions)
        onScript?.(entry)
      }
      documents++
    }
  }
  const sources = []
  const total = { covered: 0, total: 0 }
  for (const [file, rows] of lines) {
    const covered = []
    const missed = []
    for (const [line, hit] of rows) (hit.covered ? covered : missed).push(line)
    total.covered += covered.length
    total.total += rows.size
    sources.push({
      file,
      lines: { covered: covered.length, total: rows.size },
      covered: covered.sort((a, b) => a - b),
      missed: missed.sort((a, b) => a - b),
    })
  }
  if (!total.covered) throw Error('No executed Quarelle source positions')
  return { mode, tests: seen.size, documents, total: { lines: total }, sources }
}
