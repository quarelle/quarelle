import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { afterEach, expect, it } from 'vitest'

import {
  coverageSession,
  readAttempt,
  selectAttempts,
} from '../../tools/testing/playwrightCoverage'

const dirs: string[] = []
const info = { testId: 'E06', repeatEachIndex: 0, retry: 0 }
const source = 'one();two();tri();four();vendor();'
const lazy = 'later();'
const lazyHash = createHash('sha256').update(lazy).digest('hex')
const sha256 = createHash('sha256').update(source).digest('hex')

function setup() {
  const raw = mkdtempSync(join(tmpdir(), 'grid-v8-'))
  dirs.push(raw)
  const dir = join(raw, 'local')
  mkdirSync(dir)
  const root = join(dir, 'attachments', 'v8')
  writeFileSync(
    join(dir, 'source-maps.json'),
    JSON.stringify({ 'assets/grid.js': { sha256 } }),
  )
  const events: string[] = []
  let count = 0
  let script = source
  const coverage = {
    async startJSCoverage() {
      events.push('start')
    },
    async stopJSCoverage() {
      events.push('stop')
      const entry = {
        source: script,
        url: 'http://localhost/assets/grid.js',
        scriptId: '1',
        functions: [
          {
            functionName: 'run',
            isBlockCoverage: true,
            ranges: [
              { startOffset: 0, endOffset: source.length, count: ++count },
              ...(count > 1
                ? [{ startOffset: 6, endOffset: 12, count: 0 }]
                : []),
            ],
          },
        ],
      }
      return [entry, { ...entry, url: 'http://external/foreign.js' }]
    },
  }
  return {
    root,
    dir,
    raw,
    events,
    changeSource() {
      script += '!'
    },
    session(retry = 0) {
      return coverageSession(
        root,
        { ...info, retry },
        coverage,
        () => 'http://localhost/',
      )
    },
  }
}

afterEach(() => {
  for (const dir of dirs.splice(0))
    rmSync(dir, { recursive: true, force: true })
})

it('persists a distinct V8 slice before reload and reuses the script source', async () => {
  const { root, events, session } = setup()
  const capture = session()
  await capture.beforeNavigation('goto')
  capture.documentLoaded()
  await capture.beforeNavigation('reload')
  expect(events).toEqual(['start', 'stop', 'start'])
  expect(readAttempt(root, info)).toMatchObject({
    complete: false,
    segments: [{ file: '0.json.gz', reason: 'reload' }],
  })
  capture.documentLoaded()
  await capture.finish()
  const result = readAttempt(root, info)
  expect(result.complete).toBe(true)
  expect(result.segments.map(s => s.reason)).toEqual(['reload', 'end'])
  for (const [i, segment] of result.segments.entries()) {
    const bytes = readFileSync(join(root, result.path, segment.file))
    const scripts = JSON.parse(gunzipSync(bytes).toString())
    expect(scripts).toHaveLength(1)
    expect(scripts[0].functions[0].ranges[0].count).toBe(i + 1)
  }
  expect(readdirSync(join(root, '../../scripts'))).toEqual([sha256 + '.js.gz'])
})

it('retains failed retries without mixing their ranges into the final attempt', async () => {
  const { root, session } = setup()
  for (const retry of [0, 1]) {
    const capture = session(retry)
    await capture.beforeNavigation('goto')
    capture.documentLoaded()
    await capture.finish()
  }
  const first = readAttempt(root, info)
  const last = readAttempt(root, { ...info, retry: 1 })
  expect(first.path).not.toBe(last.path)
  const attempts = [
    { ...first, status: 'failed' },
    { ...last, status: 'passed' },
  ]
  expect(selectAttempts(attempts).map(a => a.selected)).toEqual([false, true])
  for (const status of ['interrupted', 'timedOut', 'skipped', 'failed']) {
    const all = [...attempts, { ...last, status }]
    expect(selectAttempts(all).some(a => a.selected)).toBe(false)
  }
  rmSync(join(root, last.path, '0.json.gz'))
  const broken = readAttempt(root, { ...info, retry: 1 })
  expect(selectAttempts([{ ...broken, status: 'passed' }])[0]!.selected).toBe(
    false,
  )
  rmSync(join(root, '../../scripts', sha256 + '.js.gz'))
  expect(readAttempt(root, info).complete).toBe(false)
})

it('rejects source drift and untracked navigations', async () => {
  const { root, session, changeSource } = setup()
  const first = session()
  await first.beforeNavigation('goto')
  first.documentLoaded()
  first.documentLoaded()
  await expect(first.finish()).rejects.toThrow('Incomplete V8')
  expect(readAttempt(root, info).complete).toBe(false)
  const second = session(1)
  await second.beforeNavigation('goto')
  second.documentLoaded()
  changeSource()
  await expect(second.finish()).rejects.toThrow('V8 source mismatch')
  expect(readAttempt(root, { ...info, retry: 1 }).complete).toBe(false)
})

it('maps only the winning attempt and adds only new executable lines to Vitest', async () => {
  const { dir, root, raw, session } = setup()
  const file = 'libs/ui/button/src/Button.tsx'
  const title = 'E06 reload'
  const save = (path: string, value: unknown) =>
    writeFileSync(path, JSON.stringify(value))
  const maps = {
    'assets/grid.js': {
      sha256,
      map: {
        version: 3,
        file: 'assets/grid.js',
        sources: [file, 'node_modules/vendor/index.ts'],
        // Offsets 0, 6, 12 and 18 point to lines 1–4. Offset 25 is vendor code.
        mappings: 'AAAA,MACA,MACA,MACA,OCAA',
      },
    },
    'assets/lazy.js': {
      sha256: lazyHash,
      map: {
        version: 3,
        file: 'assets/lazy.js',
        sources: [file],
        mappings: 'AAIA',
      },
    },
  }
  save(join(dir, 'source-maps.json'), maps)
  const attempts = []
  for (const [retry, status] of ['failed', 'passed'].entries()) {
    const capture = session(retry)
    await capture.beforeNavigation('goto')
    capture.documentLoaded()
    if (retry) {
      await capture.beforeNavigation('reload')
      capture.documentLoaded()
    }
    await capture.finish()
    attempts.push({ status, retry, ...readAttempt(root, { ...info, retry }) })
  }
  save(join(root, 'index.json'), {
    version: 2,
    mode: 'local',
    complete: true,
    status: 'passed',
    tests: [
      {
        ...info,
        file: 'consumer.spec.ts',
        title,
        attempts: selectAttempts(attempts),
      },
    ],
  })
  const results = attempts.map(({ status, retry }) => ({
    status,
    retry,
    errors: [],
  }))
  const saveResults = (file: string, id = info.testId) =>
    save(join(dir, 'results.json'), {
      errors: [],
      suites: [{ specs: [{ id, title, file, tests: [{ results }] }] }],
    })
  saveResults('consumer.spec.ts')
  const checkout = join(raw, 'checkout')
  for (const folder of [
    'libs/ui/button/src',
    'docs/decisions',
    'tools/testing',
  ])
    mkdirSync(join(checkout, folder), { recursive: true })
  save(join(checkout, 'tools/testing/requirements-baseline.json'), [])
  writeFileSync(join(checkout, file), source)
  const out = join(raw, 'board')
  function report(jobs = {}, base = '') {
    const child = spawnSync(
      process.execPath,
      [join(__dirname, '../../tools/testing/quality-report.mjs'), out, raw],
      {
        cwd: checkout,
        encoding: 'utf8',
        env: {
          ...process.env,
          QUALITY_PROFILE: 'manual',
          QUALITY_GROUP: '',
          QUALITY_BASE: base,
          QUALITY_JOBS: JSON.stringify(jobs),
          GITHUB_STEP_SUMMARY: '',
        },
      },
    )
    expect(child.status, child.stderr).toBe(0)
    return JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
  }
  writeFileSync(join(dir, 'scripts', lazyHash + '.js.gz'), gzipSync(lazy))
  const convert = () =>
    spawnSync(process.execPath, ['tools/testing/convert-e2e.mjs', dir], {
      cwd: join(__dirname, '../..'),
      encoding: 'utf8',
    })
  const converted = convert()
  expect(converted.status, converted.stderr).toBe(0)
  saveResults('other.spec.ts')
  expect(report().issues).toContainEqual(
    expect.stringContaining('Attempt mismatch'),
  )
  saveResults('consumer.spec.ts', 'another-test')
  expect(report().e2e).toEqual({})
  saveResults('consumer.spec.ts')
  const standalone = report()
  expect(standalone.code).toBeNull()
  expect(
    standalone.e2e.local.sources.map((row: { file: string }) => row.file),
  ).toEqual([file])
  expect(standalone.e2e.local).toMatchObject({
    documents: 2,
    total: {
      lines: { total: 5, covered: 3 },
      statements: { total: 5, covered: 3 },
    },
    lazy: ['assets/lazy.js'],
    sources: [{ file, covered: [1, 3, 4], missed: [2, 5] }],
  })
  const statementMap = [1, 2, 3, 4, 5].map(line => ({
    start: { line, column: 0 },
    end: { line, column: 1 },
  }))
  // Use matching, shifted and duplicate source coordinates to exercise the
  // union independently of the compiler's choice of generated locations.
  const ast = join(dir, 'ast', 'coverage-final.json')
  const metadata = join(dir, 'ast', 'metadata.json')
  const tree = JSON.parse(readFileSync(ast, 'utf8'))
  const meta = JSON.parse(readFileSync(metadata, 'utf8'))
  const fn = { decl: statementMap[1], loc: statementMap[2] }
  const branch = {
    type: 'if',
    loc: statementMap[1],
    locations: [statementMap[1], { start: {}, end: {} }],
  }
  const storeTree = (value: unknown) => {
    save(ast, value)
    save(metadata, {
      ...meta,
      coverage: createHash('sha256').update(readFileSync(ast)).digest('hex'),
    })
  }
  storeTree({})
  expect(report().issues).toContainEqual(
    expect.stringContaining('Missing AST source'),
  )
  Object.assign(tree[file], {
    fnMap: [fn, { ...fn, loc: statementMap[4] }],
    f: [1, 1],
    branchMap: [branch],
    b: [[0, 1]],
    statementMap: [
      statementMap[0],
      statementMap[2],
      statementMap[3],
      statementMap[3],
    ],
    s: [1, 1, 1, 0],
  })
  storeTree(tree)
  for (const group of ['unit', 'integration', 'browser']) {
    mkdirSync(join(raw, group))
    save(join(raw, group, 'coverage-final.json'), {
      file: {
        path: file,
        statementMap: statementMap.map(loc =>
          group === 'browser' && loc.start.line === 1
            ? { ...loc, end: { ...loc.end, column: 7 } }
            : loc,
        ),
        s: [group === 'browser' ? 1 : 0, 0, 0, 0, 0],
        fnMap: [fn],
        f: [0],
        branchMap: [branch],
        b: [[1, 0]],
      },
    })
  }
  const merged = report()
  expect(merged.issues).toEqual([])
  expect(merged.summary.coverageVersion).toBe(2)
  expect(merged.e2e.local.total.statements).toEqual({ covered: 3, total: 4 })
  expect(merged.code.diagnostics).toContainEqual(
    expect.objectContaining({ kind: 'statements', shifted: 1, unmatched: 0 }),
  )
  expect(merged.code.combined.total.lines).toEqual({ covered: 1, total: 5 })
  expect(merged.code.withE2E.local).toMatchObject({
    unique: {
      total: {
        lines: { covered: 2, total: 5 },
        statements: { covered: 1, total: 5 },
        branches: { covered: 1, total: 2 },
        functions: { covered: 1, total: 1 },
      },
    },
    total: {
      lines: { covered: 3, total: 5 },
      branches: { covered: 2, total: 2 },
    },
    diagnostics: expect.arrayContaining([
      expect.objectContaining({
        kind: 'functions',
        unmatched: [expect.any(String)],
      }),
      expect.objectContaining({
        kind: 'statements',
        ambiguous: [expect.any(String)],
      }),
    ]),
    sources: [{ file, extra: [3, 4] }],
  })
  expect(merged.code.withE2E.installed).toBeUndefined()
  const failed = report({ coverage: { result: 'failure' } })
  expect(failed.code.layers.unit.total.lines.total).toBe(5)
  expect(failed.code).toMatchObject({
    complete: false,
    diff: null,
    withE2E: {},
  })
  expect(failed.summary.code).toBeUndefined()
  expect(report({}, 'bad-base').code).toMatchObject({
    complete: false,
    diff: null,
    withE2E: {},
  })

  const browserPath = join(raw, 'browser', 'coverage-final.json')
  const browser = JSON.parse(readFileSync(browserPath, 'utf8'))
  const inconsistent = structuredClone(browser)
  inconsistent.file.statementMap[0].start.column = 2
  save(browserPath, inconsistent)
  const conflict = report()
  expect(conflict.code.complete).toBe(false)
  // The message names the files: the raw coverage is not always at hand.
  expect(conflict.issues).toContainEqual(
    expect.stringMatching(
      /^Incompatible Vitest source locations: (libs|packages)\/\S+ \(\w+ \d+\)/,
    ),
  )
  save(browserPath, browser)

  const absent = join(checkout, 'libs/ui/button/src/unmeasured.ts')
  writeFileSync(absent, 'export const missed = 1')
  const partial = report()
  expect(partial.code).toMatchObject({
    complete: false,
    diff: null,
    withE2E: {},
  })
  expect(partial.summary.code).toBeUndefined()
  expect(partial.issues).toContainEqual(
    expect.stringContaining('unmeasured.ts'),
  )
  rmSync(absent)
  const original = readFileSync(ast)
  writeFileSync(ast, '{}')
  expect(report().issues).toContainEqual(
    expect.stringContaining('Incompatible E2E AST'),
  )
  writeFileSync(ast, original)
  rmSync(join(dir, 'scripts', lazyHash + '.js.gz'))
  expect(convert().status).not.toBe(0)
  maps['assets/grid.js'].sha256 = 'b'.repeat(64)
  save(join(dir, 'source-maps.json'), maps)
  const invalid = report()
  expect(invalid.summary.complete).toBe(false)
  expect(invalid.e2e).toEqual({})
  expect(invalid.issues).toContainEqual(expect.stringContaining('Map mismatch'))
  expect(invalid.code.combined.total.lines.covered).toBe(1)
}, 30_000)

it('maps individual JS constructs to TSX and retains unvisited paths', () => {
  const cases = [
    ['if (ok) yes(); else no();', 'no();', 'if'],
    ['ok ? yes() : no()', 'no()', 'cond-expr'],
    [
      'switch (x) { case 1: yes(); break; default: no(); }',
      'default: no();',
      'switch',
    ],
    ...['&&', '||', '??'].map(op => [
      'ok ' + op + ' no()',
      'no()',
      'binary-expr',
    ]),
    ['jsx("div", { children: ok ? yes() : no() })', 'no()', 'cond-expr'],
    [
      'async function load() { await fetch(); throw error; }',
      'throw error;',
      'throw',
    ],
    ['function run() { return () => hidden(); }', '() => hidden()', 'nested'],
    ['one(); two();', 'two();', 'same-line'],
  ]
  const child = spawnSync(process.execPath, ['--input-type=module'], {
    cwd: join(__dirname, '../..'),
    encoding: 'utf8',
    input: `
      import assert from 'node:assert/strict'
      import { convertChunk, merge } from './tools/testing/convert-e2e.mjs'
      const base = { path: 'example', statementMap: [{}], s: [1], fnMap: {}, f: {}, branchMap: {}, b: {} }
      assert.throws(() => merge(base, { ...base, s: [-1] }, false, false), /Invalid AST count/)
      assert.throws(() => merge(base, { ...base, statementMap: [], s: [] }, false, false), /inventory/)
      assert.throws(() => merge(base, { ...base, f: [1] }, false, false), /inventory/)
      const path = 'libs/ui/example/src/Example.tsx'
      const output = []
      for (const [code, missed] of ${JSON.stringify(cases)}) {
        const startOffset = code.indexOf(missed)
        const ranges = [
          { startOffset: 0, endOffset: code.length, count: 1 },
          { startOffset, endOffset: startOffset + missed.length, count: 0 },
        ]
        const map = { sources: [path], mappings: 'AAAA' + ',CAAC'.repeat(code.length) }
        const profile = [{ ranges, functionName: '', isBlockCoverage: true }]
        const convert = async profiles => (await convertChunk('a.js', code, map, profiles))[path]
        output.push([await convert([profile, profile]), await convert([]),
          await convert([profile, [{ ...profile[0], ranges: ranges.slice(0, 1) }]])])
      }
      console.log(JSON.stringify(output))
    `,
  })
  expect(child.status, child.stderr).toBe(0)
  const rows = JSON.parse(child.stdout)
  for (const [index, [code, , kind]] of cases.entries()) {
    const [active, unloaded, both] = rows[index]
    for (const key of ['s', 'f', 'b']) {
      expect(
        Object.values(unloaded[key])
          .flat()
          .every(n => n === 0),
        code,
      ).toBe(true)
      expect(Object.keys(unloaded[key]), code).toEqual(Object.keys(active[key]))
    }
    if (kind === 'nested') expect(Object.values(active.f)).toEqual([1, 0])
    else if (kind === 'throw' || kind === 'same-line')
      expect(Object.values(active.s)).toEqual([1, 0])
    else {
      expect(active.branchMap[0].type, code).toBe(kind)
      expect(active.b[0], code).toEqual([1, 0])
      expect(both.b[0], code).toEqual([1, 1])
    }
  }
}, 30_000)
