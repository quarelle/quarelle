import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'
import {
  inventory,
  compareComposition,
  type Observation,
} from '../../tools/testing/testComposition'

const root = resolve(__dirname, '../..')
const row: Observation = {
  suite: 'timings-1-unit',
  file: 'unit:a.test.ts',
  name: 'group > item > 360 px',
  state: 'passed',
}
const snapshot = (...cases: Observation[]) =>
  inventory('ci', 'accepted', true, cases)

it('tracks each variant and execution independently of the shard, overall success and ID', () => {
  const before = snapshot(row, { ...row, id: 'A1', name: 'A1: narrow' })
  const moved = { ...row, suite: 'timings-7-unit' }
  expect(compareComposition(snapshot(moved), snapshot(row)).changes).toEqual([])
  expect(
    compareComposition(snapshot({ ...moved, state: 'failed' }), snapshot(row))
      .changes,
  ).toEqual([])
  const next = snapshot(
    { ...moved, state: 'skipped' },
    { ...row, id: 'A1', name: 'A1: wide' },
    { ...row, id: 'A1', name: 'A1: normal' },
  )
  const diff = compareComposition(next, before)
  expect(diff.changes).toMatchObject([
    { change: 'no longer executed', name: row.name },
    { change: 'removed', name: 'A1: narrow', possible: expect.any(Array) },
    { change: 'added', name: 'A1: wide' },
    { change: 'added', name: 'A1: normal' },
  ])
  expect(
    compareComposition(
      snapshot({ ...row, file: 'unit:b.test.ts' }),
      snapshot(row),
    ).changes,
  ).toMatchObject([
    { change: 'removed', possible: [expect.any(String)] },
    { change: 'added' },
  ])
})

it('does not infer removals from missing modules, a different profile or duplicate identities', () => {
  const before = snapshot(row)
  expect(compareComposition({ ...before, complete: false }, before)).toEqual({
    status: 'incomplete',
  })
  expect(compareComposition(before, { ...before, profile: 'pre' })).toEqual({
    status: 'unavailable',
  })
  expect(compareComposition(before)).toEqual({ status: 'unavailable' })
  expect(compareComposition(before, snapshot(row, row))).toEqual({
    status: 'ambiguous',
  })
  expect(
    compareComposition(
      snapshot({ ...row, suite: 'engines-firefox-2' }),
      snapshot({ ...row, suite: 'engines-webkit-1' }),
    ).changes,
  ).toHaveLength(2)
})

it('reads the actual docs, header and split compatibility artifacts, including interrupted modules', () => {
  const dir = mkdtempSync(join(tmpdir(), 'composition-suites-'))
  try {
    const raw = join(dir, 'input'),
      out = join(dir, 'report')
    mkdirSync(raw)
    const names = [
      'docs',
      'header-search',
      'react18-1',
      'react18-2',
      'react18-aux',
    ]
    for (const name of names) {
      const data = {
        key: 'project:' + name + '.test.ts',
        cases: [{ name: 'ok', state: 'passed' }],
      }
      if (name === 'react18-2')
        writeFileSync(
          join(raw, name + '.json.partial.jsonl'),
          JSON.stringify(data) + '\n',
        )
      else
        writeFileSync(
          join(raw, name + '.json'),
          JSON.stringify({ reason: 'passed', files: [data] }),
        )
    }
    const result = spawnSync(
      process.execPath,
      ['tools/testing/quality-report.mjs', out, raw],
      {
        cwd: root,
        env: {
          ...process.env,
          QUALITY_PROFILE: 'manual',
          GITHUB_STEP_SUMMARY: '',
        },
        encoding: 'utf8',
      },
    )
    expect(result.status, result.stderr).toBe(0)
    const report = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
    expect(report.suites.map((s: { suite: string }) => s.suite)).toEqual(
      names.sort(),
    )
    expect(report.composition.complete).toBe(false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

it('a failed test can supply a complete list, a broken import cannot', () => {
  const dir = mkdtempSync(join(tmpdir(), 'compose-'))
  try {
    const raw = join(dir, 'input'),
      out = join(dir, 'report')
    mkdirSync(raw)
    const run = (cases: Observation[]) => {
      writeFileSync(
        join(raw, 'timings-1-unit.json'),
        JSON.stringify({
          reason: 'failed',
          files: [{ key: row.file, state: 'failed', cases }],
        }),
      )
      const result = spawnSync(
        process.execPath,
        ['tools/testing/quality-report.mjs', out, raw],
        {
          cwd: root,
          env: {
            ...process.env,
            QUALITY_PROFILE: 'manual',
            QUALITY_JOBS: '{"chromatic":{"result":"failure"}}',
            GITHUB_STEP_SUMMARY: '',
          },
          encoding: 'utf8',
        },
      )
      expect(result.status, result.stderr).toBe(0)
      return JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
    }
    const report = run([{ ...row, state: 'failed' }])
    expect(report.summary.failed).toBe(1)
    expect(report.composition.complete).toBe(true)
    expect(run([]).composition.complete).toBe(false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

it('rejects the stale V8 blob of a rerun leg without invalidating independent legs', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'parts-'))
  try {
    function part(i: number, attempt: number) {
      const dir = join(cwd, 'tmp/parts/coverage-part-' + i + '-' + attempt)
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, 'part-' + i + '.json'), String(attempt))
    }
    for (let i = 1; i <= 8; i++) part(i, 1)
    writeFileSync(
      join(cwd, 'tmp/attempt-2.json'),
      JSON.stringify([
        { jobs: [{ name: 'barrier / Code coverage (browser 3/8)' }] },
      ]),
    )
    const run = () =>
      spawnSync(
        process.execPath,
        [join(root, 'tools/testing/select-parts.mjs'), 'coverage', 'selected'],
        {
          cwd,
          encoding: 'utf8',
          env: { ...process.env, GITHUB_RUN_ATTEMPT: '2' },
        },
      )
    expect(run().stderr).toContain('coverage-part-3-2')
    part(3, 2)
    const result = run()
    expect(result.status, result.stderr).toBe(0)
    expect(readFileSync(join(cwd, 'selected/part-3.json'), 'utf8')).toBe('2')
    expect(readFileSync(join(cwd, 'selected/part-4.json'), 'utf8')).toBe('1')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

it('distinguishes a test source from its screenshot directory and checks the browser matrix independently', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'test-sources-'))
  try {
    const file = 'libs/ui/button/test/focus.browser.test.tsx'
    mkdirSync(
      join(cwd, 'libs/ui/button/test/__screenshots__/focus.browser.test.tsx'),
      { recursive: true },
    )
    writeFileSync(join(cwd, file), '')
    const discovery = pathToFileURL(
      join(root, 'tools/testing/test-discovery.mjs'),
    )
    const run = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `
      import { missingSources, missingModules } from '${discovery}'
      import { writeFileSync } from 'node:fs'
      const path = '${file}'
      const chromium = path + ' @ browser (chromium)'
      const cases = [
        {suite: 'engines-firefox-2', file: 'engines (firefox):' + path, state:'passed'},
        {suite: 'react18-1', file: 'react18 (chromium):' + path, state:'passed'},
        {suite: 'browsers', file: 'engines (webkit):' + path, state:'passed'},
      ]
      const blocked = []
      const unit = 'libs/runtime/react/test/assignRef.dom.test.tsx'
      const integration = 'tests/integration/filters.test.ts'
      const candidates = [unit, integration]
      const story = 'apps/storybook-ui/stories/UI.Button.stories.tsx'
      const themes = ['light', 'dark'].map(theme => story+' @ storybook-ui-'+theme+' (chromium)')
      const conflicting = () => {
        writeFileSync(path, '// @vitest-' + 'environment happy-dom')
        return missingSources([chromium])
      }
      const skipped = [
        {suite:'timings-2-browser', file:'browser (chromium):' + path, state:'skipped'},
        {suite:'engines-webkit-1', file:'engines (webkit):' + path, state:'skipped'},
      ]
      console.log(JSON.stringify([
        missingSources([]),
        missingSources([chromium]),
        missingSources([chromium, path + ' @ unit']),
        missingSources([chromium, chromium]),
        missingModules(cases, {compatibility: true, docs:true}),
        missingModules([...cases, ...skipped], {compatibility: true, docs:true, blocked}),
        blocked,
        missingSources([unit+' @ integration', integration+' @ unit'], candidates),
        missingModules([{suite:'timings-4-unit', file:'unit:'+unit, state:'passed'}], {docs:true}, candidates),
        conflicting(),
        missingSources(themes, [story]),
        missingSources([...themes, story+' @ storybook-grid-light (chromium)'], [story]),
        missingSources(themes.map(key=>key.replace(' @ storybook-ui-', ' @ storybook-grid-')), [story]),
      ]))
    `,
      ],
      { cwd, encoding: 'utf8' },
    )
    expect(run.status, run.stderr).toBe(0)
    const [
      absent,
      ok,
      wrong,
      duplicate,
      missing,
      present,
      blocked,
      misplaced,
      absentNode,
      conflict,
      bothThemes,
      extraOwner,
      wrongOwner,
    ] = JSON.parse(run.stdout)
    expect(absent).toEqual([file])
    expect(ok).toEqual([])
    expect(wrong).toEqual([file + ' @ unit'])
    expect(duplicate).toEqual([file + ' @ browser (chromium)'])
    const required = ['browser (chromium):' + file, 'engines (webkit):' + file]
    expect(missing).toEqual(required)
    expect(present).toEqual([])
    expect(blocked).toEqual(required)
    expect(misplaced).toContain(
      'libs/runtime/react/test/assignRef.dom.test.tsx @ integration',
    )
    expect(misplaced).toContain('tests/integration/filters.test.ts @ unit')
    expect(absentNode).toEqual([
      'integration:tests/integration/filters.test.ts',
    ])
    expect(conflict).toEqual([file + ' @ conflicting environment'])
    const story = 'apps/storybook-ui/stories/UI.Button.stories.tsx'
    expect(bothThemes).toEqual([])
    expect(extraOwner).toEqual([story + ' @ storybook-grid-light (chromium)'])
    expect(wrongOwner).toContain(story + ' @ storybook-ui-dark (chromium)')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

it('accepts only reviewed diagnostic stories with an effective !test tag as empty modules', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'empty-stories-'))
  try {
    const input = join(cwd, 'raw')
    const out = join(cwd, 'report')
    mkdirSync(input)
    const motion = 'apps/storybook-ui/stories/Motion.dev.stories.tsx'
    const preview = 'apps/storybook-grid/stories/TextPreview.dev.stories.tsx'
    for (const owner of ['ui', 'grid'])
      mkdirSync(join(cwd, 'apps/storybook-' + owner, 'stories'), {
        recursive: true,
      })
    for (const file of [motion, preview])
      writeFileSync(join(cwd, file), readFileSync(join(root, file)))
    const approved = [
      `storybook-ui-light (chromium):${motion}`,
      `storybook-grid-light (chromium):${preview}`,
    ]
    const unexpected = [
      'unit:empty.test.ts',
      'storybook-ui-light (chromium):apps/storybook-ui/stories/UI.Button.stories.tsx',
    ]
    const planned = [...approved, ...unexpected].sort()
    writeFileSync(
      join(input, 'timings-1-light.json'),
      JSON.stringify({
        reason: 'passed',
        planned,
        files: planned.map(key => ({ key, cases: [] })),
      }),
    )
    const issues = () => {
      const run = spawnSync(
        process.execPath,
        [join(root, 'tools/testing/quality-report.mjs'), out, input],
        {
          cwd,
          encoding: 'utf8',
          env: {
            ...process.env,
            QUALITY_PROFILE: 'docker-ci',
            QUALITY_GROUP: '',
            GITHUB_STEP_SUMMARY: '',
          },
        },
      )
      expect(run.status, run.stderr).toBe(0)
      return JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
        .issues as string[]
    }
    const empty = () =>
      issues().filter(issue => issue.startsWith('Empty module:'))
    const issue = (key: string) => 'Empty module: timings-light/' + key
    expect(empty()).toEqual(unexpected.map(issue).sort())
    writeFileSync(
      join(cwd, motion),
      readFileSync(join(root, motion), 'utf8').replace(
        "'!test'",
        "'!test', 'test'",
      ),
    )
    writeFileSync(join(cwd, preview), '\nexport const Another = {}\n', {
      flag: 'a',
    })
    expect(empty()).toEqual(planned.map(issue))
    const story = 'apps/storybook-ui/stories/Probe.stories.tsx'
    const exports =
      "export default {title:'Probe'}; export const One = {}; export const Two = {}"
    writeFileSync(join(cwd, story), exports)
    const dark = 'storybook-ui-dark (chromium):' + story
    const save = (ids: string[]) =>
      writeFileSync(
        join(input, 'timings-1-dark.json'),
        JSON.stringify({
          reason: 'passed',
          planned: [dark],
          files: [
            {
              key: dark,
              cases: ids.map(storyId => ({
                name: storyId,
                storyId,
                state: 'passed',
              })),
            },
          ],
        }),
      )
    const mismatch = 'Story exports mismatch: timings-dark/' + dark
    save(['probe--one', 'probe--two'])
    expect(issues()).not.toContain(mismatch)
    save(['probe--one'])
    expect(issues()).toContain(mismatch)
    writeFileSync(
      join(cwd, story),
      exports.replace('Two = {}', "Two = {tags:['!test']}"),
    )
    expect(issues()).toContain(mismatch)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

it('checks the union of shard results and keeps the React 18 auxiliary plan separate', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'project-plan-'))
  try {
    const input = join(cwd, 'raw'),
      out = join(cwd, 'out')
    mkdirSync(input)
    const keys = ['react18 (chromium):a', 'react18 (chromium):b']
    function save(
      suite: string,
      planned: string[],
      file: string,
      state = 'passed',
      dir = input,
      name = 'title',
    ) {
      writeFileSync(
        join(dir, suite + '.json'),
        JSON.stringify({
          planned,
          reason: state,
          files: [{ key: file, cases: [{ name, state }] }],
        }),
      )
    }
    save('react18-1', keys, keys[0]!, 'failed')
    save('react18-2', keys, keys[1]!)
    const ssr = 'react18-unit:apps/storybook-grid/unit/ssr.test.tsx'
    save('react18-aux', [ssr], ssr, 'passed', input, 'EV4: render')
    const retry = join(cwd, 'retry')
    mkdirSync(retry)
    save('react18', [keys[0]!], keys[0]!, 'passed', retry)
    const report = () => {
      const result = spawnSync(
        process.execPath,
        [
          join(root, 'tools/testing/quality-report.mjs'),
          out,
          input,
          '--rerun=' + retry,
        ],
        {
          cwd,
          encoding: 'utf8',
          env: {
            ...process.env,
            QUALITY_PROFILE: 'docker-prerelease',
            QUALITY_GROUP: '',
            GITHUB_STEP_SUMMARY: '',
          },
        },
      )
      expect(result.status, result.stderr).toBe(0)
      return JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
    }
    const full = report()
    expect(
      full.issues.filter((s: string) => /module plan|rerun/i.test(s)),
    ).toEqual([])
    expect(full.summary.recovered).toBe(1)
    expect(full.cases[0]).toMatchObject({
      suite: 'react18-1',
      attempts: 2,
      state: 'passed',
    })
    expect(full.issues).toContain(
      'Missing record: react18-aux React 18 SSR EV6',
    )
    expect(full.issues).not.toContain(
      'Missing record: react18-aux React 18 SSR EV4',
    )
    save('react18-2', keys, keys[0]!)
    expect(report().issues).toContain('Module plan mismatch: react18')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

it('requires the current scheduled attempt and keeps failed and interrupted earlier evidence', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'scheduled-'))
  try {
    for (const path of [
      'tmp',
      'docs/decisions',
      'tools/testing',
      'raw/results-pre-parity-1',
      'raw/results-pre-parity-2',
    ])
      mkdirSync(join(cwd, path), { recursive: true })
    writeFileSync(join(cwd, 'tools/testing/requirements-baseline.json'), '[]')
    writeFileSync(
      join(cwd, 'tmp/attempt-2.json'),
      JSON.stringify([
        { jobs: [{ name: 'Row engine parity on latest TanStack 9.x' }] },
      ]),
    )
    const module = (state: string) => ({
      key: 'parity:a',
      cases: [
        ...(state === 'absent' ? [] : [{ name: 'plain', state }]),
        { name: 'other', state: 'passed' },
      ],
    })
    writeFileSync(
      join(cwd, 'raw/results-pre-parity-1/parity.json.partial.jsonl'),
      JSON.stringify(module('failed')) + '\n{',
    )
    const run = (state?: string) => {
      if (state)
        writeFileSync(
          join(cwd, 'raw/results-pre-parity-2/parity.json'),
          JSON.stringify({
            reason: 'passed',
            planned: ['parity:a'],
            files: [module(state)],
          }),
        )
      const result = spawnSync(
        process.execPath,
        [join(root, 'tools/testing/quality-report.mjs'), 'out', 'raw'],
        {
          cwd,
          encoding: 'utf8',
          env: {
            ...process.env,
            QUALITY_PROFILE: 'parity',
            QUALITY_GROUP: 'pre',
            GITHUB_RUN_ATTEMPT: '2',
            QUALITY_JOBS: '{}',
            GITHUB_STEP_SUMMARY: '',
          },
        },
      )
      expect(result.status, result.stderr).toBe(0)
      return JSON.parse(readFileSync(join(cwd, 'out/report.json'), 'utf8'))
    }
    const missing = run()
    expect(missing.cases).toHaveLength(0)
    expect(missing.composition.complete).toBe(false)
    expect(run('absent').composition.complete).toBe(false)
    const skipped = run('skipped')
    expect(skipped.composition.complete).toBe(true)
    expect(skipped.summary.complete).toBe(false)
    const passed = run('passed')
    expect(passed.issues).toEqual([])
    expect(passed.summary.recovered).toBe(1)
    expect(passed.cases[0].attempts).toBe(2)
    expect(passed.priorFailures[0].name).toBe('plain')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

it('recovers only an equivalent reviewed Docker inventory for the exact revision', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'recover-'))
  try {
    const sha = '1'.repeat(40)
    const accepted = inventory('ci', sha, true, [row])
    writeFileSync(
      join(cwd, 'current.json'),
      JSON.stringify(
        inventory('ci', '2'.repeat(40), true, [{ ...row, state: 'skipped' }]),
      ),
    )
    const run = (state: string, revision = sha) => {
      writeFileSync(
        join(cwd, 'docker.json'),
        JSON.stringify(
          inventory('docker-ci', revision, true, [
            { ...row, suite: 'timings-5-unit', state },
          ]),
        ),
      )
      return spawnSync(
        process.execPath,
        [
          join(root, 'tools/testing/recover-composition.mjs'),
          'ci',
          sha,
          accepted.fingerprint!,
          'reviewed.json',
          'current.json',
          'docker.json',
        ],
        { cwd, encoding: 'utf8' },
      )
    }
    expect(run('skipped').stderr).toContain('could not be reproduced')
    expect(run('passed', '2'.repeat(40)).stderr).toContain('incompatible')
    const restored = run('failed')
    expect(restored.status, restored.stderr).toBe(0)
    expect(JSON.parse(restored.stdout)).toMatchObject({
      status: 'compared',
      sha,
      changes: [{ change: 'no longer executed', name: row.name }],
    })
    expect(
      JSON.parse(readFileSync(join(cwd, 'reviewed.json'), 'utf8')).fingerprint,
    ).toBe(accepted.fingerprint)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})
