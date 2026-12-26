import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { sourceShape } from './coverageSource.mjs'
import { e2eMetrics, owned } from './e2e-metrics.mjs'

export const groups = ['unit', 'integration', 'browser']
const kinds = ['lines', 'branches', 'functions', 'statements']
const blank = () => Object.fromEntries(kinds.map(k => [k, new Map()]))
const totals = () =>
  Object.fromEntries(kinds.map(k => [k, { covered: 0, total: 0 }]))

// Istanbul numeric IDs are local to one transformation. Union source locations.
function collect(target, data, shape) {
  for (const [locations, counts] of [
    ['statementMap', 's'],
    ['fnMap', 'f'],
    ['branchMap', 'b'],
  ]) {
    const keys = Object.keys(data[locations])
    if (
      keys.length !== Object.keys(data[counts]).length ||
      keys.some(id => !Object.hasOwn(data[counts], id))
    )
      throw Error('Invalid counter inventory: ' + locations)
  }
  const pos = p => [p.line, p.column]
  const location = l => [...pos(l.start), ...pos(l.end)].join(':')
  function uncertain({ start, end }) {
    return (
      ![start.line, end.line, start.column, end.column].every(
        Number.isSafeInteger,
      ) ||
      start.column < 0 ||
      end.column < 0 ||
      end.line < start.line ||
      (end.line === start.line && end.column <= start.column)
    )
  }
  let imported = false
  function hit(kind, line, key, n, incomplete = false, anchor = key) {
    if (
      !Number.isInteger(line) ||
      line < 1 ||
      !Number.isSafeInteger(n) ||
      n < 0
    )
      throw Error('Invalid counter ' + kind + ' ' + key)
    if (imported) return
    const map = target[kind]
    if (shape?.isLazyImport(anchor)) {
      if (!shape.has(kind, anchor)) return
      const known = map.values().find(value => value.anchor === anchor)
      if (known) {
        known.covered ||= n > 0
        return
      }
    }
    const first = map.get(key)
    if (kind === 'lines') {
      map.set(key, { line, anchor, covered: n > 0 || !!first?.covered })
      return
    }
    // Preserve multiplicity within a layer. Assign positive hits first so
    // disjoint IDs in different transforms cannot manufacture additional hits.
    let covered = n > 0
    if (first) {
      first.ambiguous = true
      first.repeated = true
      if (covered) {
        const filled = first.filled ?? Number(first.covered)
        const slot = filled ? map.get(key + '#' + (filled + 1)) : first
        if (slot) {
          slot.covered = true
          covered = false
        }
        first.filled = filled + 1
      }
      first.copies = (first.copies ?? 1) + 1
      key += '#' + first.copies
    }
    map.set(key, {
      line,
      anchor,
      ambiguous: !!first || incomplete,
      repeated: !!first,
      covered,
    })
  }
  for (const [id, l] of Object.entries(data.statementMap)) {
    imported = !!shape?.isImport(l.start)
    const start = pos(l.start).join(':')
    const anchor = shape?.statementAt(start) ?? start
    hit(
      'statements',
      l.start.line,
      location(l),
      data.s[id],
      uncertain(l),
      anchor,
    )
    if (shape?.isLazyImport(anchor) && !shape.has('statements', anchor))
      continue
    hit('lines', l.start.line, l.start.line, data.s[id])
  }
  for (const [id, f] of Object.entries(data.fnMap)) {
    imported = !!shape?.isImport(f.loc.start)
    hit(
      'functions',
      f.loc.start.line,
      location(f.decl ?? f.loc) + '/' + location(f.loc),
      data.f[id],
      !f.decl || uncertain(f.decl) || uncertain(f.loc),
      // Начало объявления в Node и браузере разное, начало тела совпадает.
      pos(f.loc.start).join(':'),
    )
  }
  for (const [id, b] of Object.entries(data.branchMap)) {
    if (
      !Array.isArray(data.b[id]) ||
      !b.locations.length ||
      b.locations.length !== data.b[id].length
    )
      throw Error('Invalid branch ' + id)
    imported = !!shape?.isImport(b.loc.start)
    b.locations.forEach((l, i) => {
      const arm = l.start?.line ? l : b.loc
      const implicit =
        b.type === 'if' &&
        b.locations.length === 2 &&
        i === 1 &&
        !l.start?.line &&
        !l.end?.line &&
        !!b.locations[0].start?.line
      const slot = implicit ? 'implicit-else' : location(arm)
      hit(
        'branches',
        arm.start.line,
        [b.type, location(b.loc), slot, i].join('/'),
        data.b[id][i],
        !b.type ||
          (!implicit && !l.start?.line) ||
          uncertain(b.loc) ||
          uncertain(arm),
        [
          b.type,
          ...pos(b.loc.start),
          i,
          implicit ? 'implicit' : pos(arm.start).join(':'),
        ].join('/'),
      )
    })
  }
}

function summarize(files, changed) {
  const total = totals()
  const sources = []
  for (const [file, maps] of files) {
    if (changed && !changed.has(file)) continue
    const row = totals()
    for (const k of kinds)
      for (const { line, covered } of maps[k].values()) {
        if (changed && !changed.get(file).has(line)) continue
        row[k].total++
        total[k].total++
        if (covered) {
          row[k].covered++
          total[k].covered++
        }
      }
    sources.push({ file, ...row })
  }
  return { total, sources }
}

export function changedLines(patch) {
  const files = new Map()
  let lines
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) lines = undefined
    if (line.startsWith('+++ b/') && !lines) {
      lines = new Set()
      files.set(line.slice(6).trimEnd(), lines)
    }
    const match = /^@@ -[\d,]+ \+(\d+)(?:,(\d+))? @@/.exec(line)
    if (match && lines)
      for (let i = 0; i < Number(match[2] ?? 1); i++)
        lines.add(Number(match[1]) + i)
  }
  return files
}

const astFiles = new WeakMap()

export function readE2E(directory, mode, results) {
  const loaded = new Set()
  const legacy = e2eMetrics(directory, mode, results, entry =>
    loaded.add(entry.file),
  )
  const read = name => readFileSync(join(directory, name))
  const sha = data => createHash('sha256').update(data).digest('hex')
  const meta = JSON.parse(read('ast/metadata.json'))
  const raw = read('ast/coverage-final.json')
  if (
    meta.version !== 2 ||
    meta.mode !== mode ||
    meta.coverage !== sha(raw) ||
    meta.maps !== sha(read('source-maps.json')) ||
    !Array.isArray(meta.lazy) ||
    meta.index !== sha(read('attachments/v8/index.json'))
  )
    throw Error('Incompatible E2E AST coverage: ' + mode)
  const lazy = Object.keys(JSON.parse(read('source-maps.json'))).filter(
    file => !loaded.has(file),
  )
  if (JSON.stringify(meta.lazy) !== JSON.stringify(lazy))
    throw Error('Invalid lazy chunk inventory')
  const previous = new Map(
    legacy.sources.map(row => [row.file, new Set(row.covered)]),
  )
  const files = new Map()
  for (const [file, source] of Object.entries(JSON.parse(raw))) {
    if (!owned(file) || source.path !== file || !previous.has(file))
      throw Error('Unknown AST source ' + file)
    const maps = blank()
    collect(maps, source)
    files.set(file, maps)
  }
  for (const file of previous.keys())
    if (!files.has(file)) throw Error('Missing AST source ' + file)
  const layer = summarize(files)
  if (!layer.total.lines.covered) throw Error('No executed AST statements')
  for (const row of layer.sources) {
    const before = previous.get(row.file)
    row.covered = []
    row.missed = []
    row.astOnly = []
    for (const [line, value] of files.get(row.file).lines) {
      if (value.covered && !before.delete(line)) row.astOnly.push(line)
      const list = value.covered ? row.covered : row.missed
      list.push(line)
    }
    for (const list of [row.covered, row.missed, row.astOnly])
      list.sort((a, b) => a - b)
  }
  const legacyOnly = Object.fromEntries(
    [...previous]
      .filter(([, set]) => set.size)
      .map(([file, set]) => [file, [...set]]),
  )
  astFiles.set(layer, files)
  return Object.assign(layer, {
    mode,
    tests: legacy.tests,
    documents: legacy.documents,
    lazy: meta.lazy,
    legacy: legacy.total.lines,
    legacyOnly,
  })
}

function compareMetrics(combined, layer, changed) {
  const files = astFiles.get(layer)
  const union = new Map()
  const unique = new Map()
  const diagnostics = []
  for (const [file, maps] of files) {
    for (const kind of kinds) {
      const known = combined.get(file)?.[kind]
      const unmatched = []
      const ambiguous = []
      for (const [key, value] of maps[kind]) {
        if (value.ambiguous || known?.get(key)?.ambiguous)
          ambiguous.push(key.split('#')[0])
        else if (!known?.has(key)) unmatched.push(key)
      }
      if (unmatched.length || ambiguous.length)
        diagnostics.push({
          file,
          kind,
          unmatched,
          ambiguous: [...new Set(ambiguous)],
        })
    }
  }
  for (const [file, maps] of combined) {
    const all = blank()
    const extra = blank()
    for (const kind of kinds) {
      for (const [key, value] of maps[kind]) {
        const match = files.get(file)?.[kind].get(key)
        const added =
          !value.covered &&
          !value.ambiguous &&
          !!match?.covered &&
          !match.ambiguous
        all[kind].set(key, {
          line: value.line,
          covered: value.covered || added,
        })
        extra[kind].set(key, { line: value.line, covered: added })
      }
    }
    union.set(file, all)
    unique.set(file, extra)
  }
  const result = summarize(union)
  for (const row of result.sources)
    row.extra = [...unique.get(row.file).lines.values()]
      .filter(v => v.covered)
      .map(v => v.line)
      .sort((a, b) => a - b)
  return {
    ...result,
    unique: summarize(unique),
    diagnostics,
    diff: changed ? summarize(union, changed).total : null,
  }
}

// Compare each layer with the checkout, including files no test imported.
function inventory() {
  const paths = globSync(
    [
      'libs/**/src/**/*.ts',
      'libs/**/src/**/*.tsx',
      'packages/*/src/**/*.ts',
      'packages/*/src/**/*.tsx',
    ],
    {
      exclude: ['**/node_modules/**', '**/dist/**', '**/*.d.ts'],
    },
  )
  return new Set(paths.map(p => p.replaceAll('\\', '/')).filter(owned))
}

function reconcile(layers, file, kind, diagnostics, shape) {
  // The largest single inventory bounds the provisional denominator.
  const listed = layers
    .map(layer => layer.get(file))
    // A worker runs outside the page, so the browser layer has no record of it.
    .filter(maps => maps && (maps.lines.size || !/\.worker\.tsx?$/.test(file)))
  const damaged =
    listed.some(maps => !maps.lines.size) &&
    listed.some(maps => maps.lines.size)
  const sets = listed.map(maps => maps[kind]).sort((a, b) => b.size - a.size)
  const result = new Map()
  for (const [key, value] of sets[0] ?? []) result.set(key, { ...value })
  // One layer may omit a real place. Any other extra place is a mismatch.
  const omitted = (anchor, others) =>
    !damaged && !others.has(anchor) && !!shape?.has(kind, anchor)
  const worst = { unmatched: 0, shifted: 0 }
  for (const incoming of sets.slice(1)) {
    const seen = new Set([...incoming.values()].map(v => v.anchor))
    const known = new Set([...result.values()].map(v => v.anchor))
    const absent = new Map(result)
    const extra = []
    let unmatched = 0
    let shifted = 0
    const join = (dest, hit) => {
      dest.covered ||= hit.covered
      dest.ambiguous ||= hit.ambiguous
    }
    for (const [key, hit] of incoming) {
      if (!absent.delete(key)) extra.push([key, hit])
      else join(result.get(key), hit)
    }
    // Ranges differ at one start: pair them only when a single one is left.
    const left = Map.groupBy([...absent.values()], v => v.anchor)
    const right = Map.groupBy(extra, ([, v]) => v.anchor)
    for (const [anchor, hits] of right) {
      const candidates = left.get(anchor) ?? []
      left.delete(anchor)
      const [dest] = candidates
      const [[, hit]] = hits
      if (omitted(anchor, known))
        for (const [key, value] of hits) result.set(key, { ...value })
      else if (
        hits.length === 1 &&
        candidates.length === 1 &&
        !hit.repeated &&
        !dest.repeated
      ) {
        join(dest, hit)
        shifted++
      } else unmatched += Math.max(hits.length, candidates.length)
    }
    for (const [anchor, values] of left)
      if (!omitted(anchor, seen)) unmatched += values.length
    worst.unmatched = Math.max(worst.unmatched, unmatched)
    worst.shifted = Math.max(worst.shifted, shifted)
  }
  if (worst.unmatched || worst.shifted)
    diagnostics.push({ file, kind, ...worst })
  return result
}

export function codeMetrics(inputs, base, issues, e2e = {}, options = {}) {
  if (!inputs.size) return null
  const expected = inventory()
  const combined = new Map()
  const layers = {}
  const inventories = []
  const diagnostics = []
  const shapes = new Map()
  const shapeOf = file => {
    if (!shapes.has(file)) shapes.set(file, sourceShape(file))
    return shapes.get(file)
  }
  let complete = true
  function problem(message) {
    complete = false
    issues.push(message)
  }
  if (!expected.size) problem('Empty coverage source inventory')
  for (const group of groups) {
    const file = inputs.get(group)
    if (!file) {
      problem('Missing coverage layer: ' + group)
      continue
    }
    try {
      const raw = JSON.parse(readFileSync(file, 'utf8'))
      const files = new Map()
      for (const source of Object.values(raw)) {
        const path = source.path.replaceAll('\\', '/')
        const key = path.match(
          /(?:^|\/)((?:libs|packages)\/.+?\/src\/.+\.tsx?)$/,
        )?.[1]
        if (!key || !owned(key) || files.has(key))
          throw Error('Unexpected or duplicate source ' + path)
        const maps = blank()
        try {
          collect(maps, source, shapeOf(key))
        } catch (error) {
          throw Error(key + ': ' + error.message, { cause: error })
        }
        files.set(key, maps)
      }
      const layer = summarize(files)
      if (!layer.total.lines.total) throw Error('No executable lines')
      layers[group] = layer
      inventories.push(files)
      const missing = [...expected].filter(path => !files.has(path))
      const unknown = [...files.keys()].filter(path => !expected.has(path))
      if (missing.length || unknown.length) {
        layer.inventory = { missing, unknown }
        problem(
          'Coverage inventory mismatch: ' +
            group +
            ' missing ' +
            missing.length +
            ', unknown ' +
            unknown.length +
            ' (' +
            [...missing, ...unknown].slice(0, 3).join(', ') +
            ')',
        )
      }
    } catch (error) {
      problem('Coverage ' + group + ': ' + error.message)
    }
  }
  if (!inventories.length) return null
  for (const file of new Set(inventories.flatMap(files => [...files.keys()]))) {
    const maps = blank()
    for (const kind of kinds)
      maps[kind] = reconcile(
        inventories,
        file,
        kind,
        diagnostics,
        shapeOf(file),
      )
    combined.set(file, maps)
  }
  const unmatched = diagnostics.filter(d => d.unmatched)
  if (unmatched.length)
    problem(
      'Incompatible Vitest source locations: ' +
        unmatched
          .slice(0, 5)
          .map(d => `${d.file} (${d.kind} ${d.unmatched})`)
          .join(', ') +
        (unmatched.length > 5 ? `, ${unmatched.length - 5} more` : ''),
    )
  let changed
  let diff = null
  if (options.producerFailed) problem('Coverage producer did not succeed')
  if (options.requiresBase && !base) problem('Missing diff base')
  if (base) {
    try {
      if (!/^[a-f0-9]{40}$/i.test(base) || /^0+$/.test(base))
        throw Error('Invalid base SHA')
      const patch = execFileSync(
        'git',
        [
          '-c',
          'core.quotepath=false',
          'diff',
          '--no-ext-diff',
          '--unified=0',
          base,
          'HEAD',
          '--',
          'libs',
          'packages',
        ],
        { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      )
      changed = changedLines(patch)
      for (const [path, lines] of changed)
        if (
          lines.size &&
          /\/src\/.+(?<!\.d)\.tsx?$/.test(path) &&
          !combined.has(path)
        )
          problem('Changed source absent from coverage: ' + path)
      if (complete) diff = summarize(combined, changed)
    } catch (error) {
      problem('Diff coverage: ' + error.message)
    }
  }
  const withE2E = {}
  if (complete)
    for (const [mode, layer] of Object.entries(e2e))
      withE2E[mode] = compareMetrics(combined, layer, changed)
  return {
    base: base || null,
    layers,
    complete,
    diagnostics,
    combined: summarize(combined),
    diff,
    withE2E,
  }
}
