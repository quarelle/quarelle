import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { readRequirements } from './requirementSources.ts'
import { functionalCoverage } from './functionalCoverage.ts'
import { codeMetrics, groups, readE2E } from './code-metrics.mjs'
import { expectedAttempt, inspect, manifest } from './quality-manifest.mjs'
import { checkStories, missingModules } from './test-discovery.mjs'
import { TOUCH_SUITE } from '../../examples/storybook/shared/__tests__/engines.ts'
import {
  caseIdentity,
  compareComposition,
  executed,
  inventory as collectInventory,
  scope,
} from './testComposition.ts'

const env = process.env
const [out = 'tmp/quality', ...inputs] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const run = env.GITHUB_RUN_ID || env.QUARELLE_RUN_ID || String(Date.now())
const attempt = env.GITHUB_RUN_ATTEMPT || '1'
const sha = env.GITHUB_SHA || env.QUARELLE_SOURCE_SHA || 'local'
const cases = [],
  suites = [],
  issues = []
const profile = env.QUALITY_PROFILE || 'manual'
const expected = manifest(profile)
const performance = []
const priorFailures = []
const failedCases = new Set()
const modules = new Map()
const emptyModules = []
const plans = new Map()
const projectPlans = new Map()
const profiles = new Map()
const coverageFiles = new Map()
const jobAttempts = new Map()
const failures = new Set(['failed', 'timedOut', 'regression'])
const incomplete = new Set(['missing', 'interrupted', 'pending', 'queued'])
const number = n => (Number.isFinite(n) ? Math.round(n) : null)
const read = file => JSON.parse(readFileSync(file, 'utf8'))
function safe(label, fn, fallback) {
  try {
    return fn()
  } catch (error) {
    issues.push(label + ': ' + error.message)
    return fallback
  }
}
if (profile !== 'manual' && !expected.length)
  issues.push('Unknown profile ' + profile)
if (env.QUALITY_GROUP && expected.length && profile !== 'perf')
  for (let n = Number(attempt); n > 1; n--) {
    const names = safe(
      'Attempt ' + n,
      () =>
        read('tmp/attempt-' + n + '.json').flatMap(page =>
          page.jobs.map(j => j.name),
        ),
      [],
    )
    if (names.length) jobAttempts.set(n, names)
    else issues.push('No job provenance for attempt ' + n)
  }
function record(suite, file, name, state, ms, attempts = 1, error = '') {
  // A test's own requirement takes precedence over its enclosing suites.
  const id =
    suite === 'performance'
      ? undefined
      : Array.from(
          name.matchAll(/(?:^| > )([A-Z][A-Za-z]*-?\d+[a-z]?)[: ]/g),
          match => match[1],
        ).at(-1)
  if (
    ![
      'passed',
      'skipped',
      'todo',
      'improvement',
      'unchanged',
      'undetermined',
    ].includes(state) &&
    !failures.has(state) &&
    !incomplete.has(state)
  ) {
    issues.push('Unknown state ' + state + ' in ' + suite)
    state = 'missing'
  }
  if (
    typeof file !== 'string' ||
    typeof name !== 'string' ||
    !Number.isInteger(attempts) ||
    attempts < 0
  )
    throw Error('Invalid test identity or attempts in ' + suite)
  const detail = String(error).slice(0, 4000)
  const frame = detail.match(/(?:libs|apps|tools|tests)\/[^()\s]+:\d+:\d+/)?.[0]
  const key = createHash('sha256')
    .update(JSON.stringify([scope(suite), file, name]))
    .digest('hex')
    .slice(0, 16)
  cases.push({
    suite,
    file,
    name,
    id,
    state,
    ms: number(ms),
    attempts,
    key,
    detail,
    frame,
  })
}
function vitest(suite, files) {
  for (const file of files) {
    for (const t of file.cases)
      record(
        suite,
        file.key,
        t.name,
        t.state,
        t.ms,
        t.attempts,
        t.failures
          ?.map(e => [e.message, e.stack].filter(Boolean).join('\n'))
          .join('\n'),
      )
    if (file.state === 'failed' && !file.cases.some(t => t.state === 'failed'))
      issues.push('Module failed: ' + file.key)
  }
}
function playwright(suite, groups) {
  for (const group of groups) {
    for (const spec of group.specs)
      for (const test of spec.tests) {
        const last = test.results.at(-1)
        record(
          suite,
          spec.file,
          spec.title,
          last?.status || 'missing',
          last?.duration,
          test.results.length,
          test.results
            .flatMap(r => r.errors.map(e => e.stack || e.message))
            .join('\n'),
        )
        cases.at(-1).testId = spec.id
        cases.at(-1).playwrightAttempts = test.results.map(r => [
          r.retry,
          r.status,
        ])
      }
    playwright(suite, group.suites || [])
  }
}
// Errors in an earlier attempt are evidence, never issues of the current run.
function previousResults(file, suite, attempt, partial) {
  if (partial && existsSync(file.slice(0, -'.partial.jsonl'.length))) return
  const remember = (name, detail = '', path = file, isCase = true) => {
    if (isCase) failedCases.add(caseIdentity({ suite, file: path, name }))
    priorFailures.push({
      suite,
      attempt,
      name,
      detail,
      file: path,
      state: 'failed',
    })
  }
  const module = data => {
    const failed = data.cases.filter(test => failures.has(test.state))
    if (data.state === 'failed' && !failed.length)
      remember('Module failed', '', data.key, false)
    for (const test of failed)
      remember(test.name, test.failures?.[0]?.message, data.key)
  }
  const browser = groups => {
    for (const group of groups) {
      for (const spec of group.specs)
        for (const test of spec.tests)
          if (failures.has(test.results.at(-1)?.status))
            remember(spec.title, test.results.at(-1).error?.message, spec.file)
      browser(group.suites || [])
    }
  }
  try {
    if (partial) {
      for (const line of readFileSync(file, 'utf8').split('\n'))
        if (line) module(JSON.parse(line))
    } else {
      const data = read(file)
      if (data.suites) browser(data.suites)
      else data.files?.forEach(module)
    }
  } catch {
    remember('Unreadable earlier result', '', file, false)
  }
}

function ingest(arg) {
  const retry = arg.startsWith('--rerun=')
  const input = retry ? arg.slice('--rerun='.length) : arg
  const before = cases.length
  if (!existsSync(input)) {
    if (input !== 'tmp/grid-e2e') issues.push('Missing: ' + input)
    return
  }
  const latest = new Map()
  const valid = new Set()
  for (const path of readdirSync(input)) {
    const entry = /^(results-.+)-(\d+)$/.exec(path)
    if (entry)
      latest.set(
        entry[1],
        Math.max(latest.get(entry[1]) || 0, Number(entry[2])),
      )
  }
  for (const path of readdirSync(input, { recursive: true }).sort()) {
    const artifact = /^(results-.+?)-(\d+)[/\\]/.exec(path)

    const sourceAttempt = artifact ? Number(artifact[2]) : Number(attempt)
    const file = join(input, path)
    const name = basename(path)
    if (name === 'coverage-final.json' && basename(dirname(file)) === 'ast')
      continue
    if (
      !/^(?:timings-[\w-]+|engines-[\w-]+|coverage-final|parity|mobile|docs|header-search|react18(?:-1|-2|-aux)?|browsers[\w-]*|results|compare)\.json(?:\.partial\.jsonl)?$/.test(
        name,
      )
    )
      continue
    const checkpoint = cases.length
    const prior = artifact && latest.get(artifact[1]) !== sourceAttempt
    try {
      const partial = name.endsWith('.jsonl')
      if (partial && valid.has(file.slice(0, -'.partial.jsonl'.length)))
        continue
      const coverage = name === 'coverage-final.json'
      const suite = coverage
        ? (artifact?.[1].replace(/^results-ci-/, '') ??
          'coverage-' + basename(join(file, '..')))
        : name === 'results.json'
          ? 'playwright-' + basename(join(file, '..'))
          : name.split('.')[0]
      if (env.QUALITY_GROUP && expected.length && !retry) {
        const rule = expected.find(s => s.suite === suite)
        if (
          !rule ||
          artifact?.[1] !== 'results-' + env.QUALITY_GROUP + '-' + rule.owner
        ) {
          issues.push('Unexpected source: ' + path)
          continue
        }
        const required = expectedAttempt(rule.job, jobAttempts, Number(attempt))
        if (sourceAttempt !== required && !prior) {
          issues.push('Stale result: ' + path)
        }
        if (sourceAttempt !== required || prior) {
          if (!coverage && sourceAttempt < required)
            previousResults(file, suite, sourceAttempt, partial)
          continue
        }
      }
      if (prior) continue
      if (coverage) {
        const group = suite.slice('coverage-'.length)
        if (!suite.startsWith('coverage-') || !groups.includes(group))
          throw Error('Unexpected coverage group ' + suite)
        if (coverageFiles.has(group)) {
          issues.push('Duplicate coverage group ' + group)
          coverageFiles.set(group, null)
        } else coverageFiles.set(group, file)
        suites.push({ suite, count: 1, attempt: sourceAttempt })
        continue
      }
      const start = cases.length
      let elapsed
      if (partial) {
        issues.push('Interrupted: ' + path)
        for (const line of readFileSync(file, 'utf8').split('\n'))
          if (line)
            safe('Partial module ' + path, () =>
              vitest(suite, [JSON.parse(line)]),
            )
      } else {
        const data = read(file)
        elapsed = data.elapsedMs || data.stats?.duration
        if (name === 'results.json') {
          playwright(suite, data.suites)
          if (
            !retry &&
            ['playwright-local', 'playwright-installed'].includes(suite)
          ) {
            const mode = suite.slice('playwright-'.length)
            if (profiles.has(mode)) {
              issues.push('Duplicate E2E profile: ' + mode)
              profiles.set(mode, null)
            } else {
              profiles.set(mode, {
                directory: dirname(file),
                results: cases.slice(start),
              })
            }
          }
          for (const e of data.errors) issues.push(e.message || e.stack)
        } else if (name === 'compare.json') {
          for (const r of data.results) {
            const { caseId, key, medianA, medianB, ratio, verdict } = r
            if (
              !caseId ||
              !key ||
              !Number.isFinite(medianA) ||
              !Number.isFinite(medianB)
            )
              throw Error('Invalid comparison')
            performance.push({
              caseId,
              key,
              medianA,
              medianB,
              ratio,
              verdict,
              ref: data.ref,
            })
            record(
              'performance',
              data.ref || 'base',
              r.caseId + ' · ' + r.key,
              r.verdict,
              null,
              1,
              JSON.stringify(r),
            )
          }
        } else {
          if (profile !== 'manual' && !retry) {
            const actual = data.files.map(f => f.key).sort()
            // Vitest announces all specifications before the sequencer shards them.
            const project = suite === 'react18-aux' ? suite : scope(suite)
            const plan = projectPlans.get(project) ?? {
              expected: data.planned,
              actual: [],
            }
            if (
              !actual.length ||
              !Array.isArray(data.planned) ||
              JSON.stringify(plan.expected) !== JSON.stringify(data.planned)
            )
              issues.push('Inconsistent module plan: ' + suite)
            plan.actual.push(...actual)
            projectPlans.set(project, plan)
            for (const module of data.files) {
              const key = scope(suite) + '/' + module.key
              if (modules.has(key)) issues.push('Duplicate module: ' + key)
              modules.set(key, module.cases)
              if (!module.cases.length) emptyModules.push(key)
            }
            if (/^timings-\d+-/.test(suite)) {
              const plan = safe(
                'Shard plan ' + suite,
                () => read(file + '.plan.json'),
                null,
              )
              if (plan) {
                const [, part, stage] = suite.split('-')
                const group = plans.get(stage) ?? {
                  digest: plan.digest,
                  size: plan.size,
                  count: 0,
                }
                if (
                  plan.part !== Number(part) ||
                  plan.digest !== group.digest ||
                  plan.size !== group.size ||
                  JSON.stringify(plan.selected) !== JSON.stringify(actual)
                )
                  issues.push('Shard coverage mismatch: ' + suite)
                group.count += actual.length
                plans.set(stage, group)
              }
            }
          }
          vitest(suite, data.files)
          const caseFailure = cases.slice(start).some(t => t.state === 'failed')
          if (
            data.errors ||
            (data.reason !== 'passed' &&
              !(data.reason === 'failed' && caseFailure))
          )
            issues.push(
              suite +
                ' ' +
                data.reason +
                ' ' +
                JSON.stringify(data.unhandled || []).slice(0, 2000),
            )
        }
      }
      valid.add(file)
      suites.push({
        suite: retry ? suite + ' (rerun)' : suite,
        attempt: sourceAttempt,
        partial,
        ms: number(elapsed),
        count: cases.length - start,
      })
    } catch (error) {
      if (existsSync(file + '.partial.jsonl')) cases.length = checkpoint
      issues.push('Invalid: ' + path + ' ' + error.message)
    }
  }
  if (retry) {
    const reruns = Map.groupBy(cases.splice(before), caseIdentity)
    const originals = Map.groupBy(cases, caseIdentity)
    if (!reruns.size) issues.push('Empty rerun: ' + input)
    for (const [key, matches] of reruns) {
      const prior = originals.get(key)
      if (prior?.length !== 1 || matches.length !== 1) {
        issues.push('Unmatched or ambiguous rerun: ' + key)
        cases.push(...matches)
        continue
      }
      const [current] = prior
      const [next] = matches
      if (next.state !== 'passed' && !failures.has(next.state)) {
        issues.push('Incomplete rerun: ' + key)
        continue
      }
      if (current.state === 'passed' && next.state === 'passed') continue
      const previous = { ...current }
      Object.assign(current, next, {
        suite: previous.suite,
        previous,
        attempts: previous.attempts + next.attempts,
        detail: [next.detail, previous.detail].filter(Boolean).join('\n'),
        frame: next.frame || previous.frame,
      })
    }
  }
}
for (const arg of inputs) safe('Input ' + arg, () => ingest(arg))
const jobs = safe(
  'Jobs',
  () =>
    Object.entries(JSON.parse(env.QUALITY_JOBS || '{}')).map(
      ([name, value]) => ({ name, result: value.result }),
    ),
  [],
)
for (const [project, plan] of projectPlans)
  if (JSON.stringify(plan.actual.sort()) !== JSON.stringify(plan.expected))
    issues.push('Module plan mismatch: ' + project)
for (const [stage, group] of plans)
  if (group.count !== group.size) issues.push('Missing modules: ' + stage)
for (const job of jobs)
  if (!['success', 'skipped'].includes(job.result))
    issues.push(job.name + ' ' + job.result)
if (!cases.length) issues.push('No test results')
const stateById = Map.groupBy(
  cases.filter(c => c.id),
  c => c.id,
)
const requirements = safe(
  'Requirements',
  () => {
    const paused = new Set(
      read('tools/testing/requirements-baseline.json')
        .filter(e => e.kind === 'missing')
        .map(e => e.id),
    )
    function status(r) {
      if (paused.has(r.id)) return 'paused'
      if (r.planned) return 'planned'
      const states = stateById.get(r.id)?.map(c => c.state)
      if (!states)
        return r.coveredBy ? 'indirect' : r.tested ? 'unobserved' : 'review'
      if (states.some(s => failures.has(s))) return 'failed'
      if (states.every(s => s === 'passed')) return 'observed'
      if (states.every(s => ['skipped', 'todo'].includes(s))) return 'skipped'
      return 'incomplete'
    }
    return readRequirements(process.cwd()).map(r => ({
      ...r,
      status: status(r),
    }))
  },
  [],
)
const mandatoryIssues = []
const inventory = inspect(expected, suites, cases, mandatoryIssues, issues)
const compatibility = expected.some(row => row.suite.startsWith('react18'))
const docs = expected.some(row => row.suite === 'docs')
let excludedStories = []
if (docs) {
  try {
    excludedStories = await checkStories(modules, issues, mandatoryIssues)
  } catch (error) {
    issues.push('Story discovery: ' + error.message)
  }
}
for (const key of emptyModules)
  if (!excludedStories.includes(key)) issues.push('Empty module: ' + key)
function requireExecution(file, message, predicate = executed) {
  const matches = cases.filter(c => c.file === file)
  if (!matches.some(predicate))
    (matches.length ? mandatoryIssues : issues).push(message)
}
if (docs)
  requireExecution(
    'touch (chromium):' + TOUCH_SUITE,
    'Missing Chromium touch execution',
  )
if (compatibility || docs) {
  const blocked = []
  const missing = safe(
    'Discovery',
    () => missingModules(cases, { compatibility, docs, blocked }),
    [],
  )
  if (missing.length) issues.push('Undiscovered modules: ' + missing.join(', '))
  if (blocked.length)
    mandatoryIssues.push('Unexecuted browser modules: ' + blocked.join(', '))
}
if (compatibility)
  requireExecution(
    'react18 (chromium):tools/react18/renderer.test.tsx',
    'Missing React 18 renderer probe',
    c => c.state === 'passed',
  )
const caseKeys = new Set()
for (const c of cases) {
  const key = caseIdentity(c)
  if (caseKeys.has(key)) issues.push('Ambiguous test: ' + key)
  caseKeys.add(key)
  if (failedCases.delete(key) && !executed(c))
    mandatoryIssues.push('Unexecuted rerun: ' + key)
}
for (const key of failedCases) issues.push('Missing rerun: ' + key)
const listsComplete =
  cases.length > 0 &&
  suites.every(s => s.count > 0 && !s.partial) &&
  !cases.some(c => incomplete.has(c.state)) &&
  expected.every(
    row =>
      row.suite.startsWith('coverage-') ||
      suites.filter(s => s.suite === row.suite).length === 1,
  ) &&
  issues.every(
    issue =>
      jobs.some(job => issue === job.name + ' ' + job.result) ||
      issue.startsWith('coverage-'),
  )
issues.push(...mandatoryIssues)
const composition = collectInventory(profile, sha, listsComplete, cases)
const reviewedFile = join(out, 'reviewed.json')
let difference
try {
  difference = compareComposition(
    composition,
    existsSync(reviewedFile) ? read(reviewedFile) : undefined,
  )
} catch {
  difference = { status: 'unavailable' }
}
writeFileSync(join(out, 'composition.json'), JSON.stringify(composition))
const e2e = {}
for (const [mode, input] of profiles) {
  const item = inventory.find(row => row.suite === 'playwright-' + mode)
  if (!input || (item && item.status !== 'present')) continue
  const layer = safe(
    'E2E coverage ' + mode,
    () => readE2E(input.directory, mode, input.results),
    null,
  )
  if (layer) e2e[mode] = layer
  else if (item) item.status = 'incomplete'
}
const requiresBase = ['ci', 'release'].includes(profile)
const producers = jobs.filter(
  job =>
    /^coverage(?:-|$)/.test(job.name) ||
    (profile === 'docker-verify-coverage' && job.name === 'verify-coverage'),
)
const code = safe(
  'Code coverage',
  () =>
    codeMetrics(coverageFiles, env.QUALITY_BASE, issues, e2e, {
      requiresBase,
      producerFailed: producers.some(job => job.result !== 'success'),
    }),
  null,
)
for (const item of inventory) {
  if (
    item.suite.startsWith('coverage-') &&
    item.status === 'present' &&
    !code?.layers[item.suite.slice('coverage-'.length)]
  )
    item.status = 'invalid'
}
if (requiresBase && !code?.diff) issues.push('Diff coverage unavailable')
const historyFile = join(out, 'history.json')
let history = []
if (existsSync(historyFile)) {
  try {
    history = read(historyFile)
      .filter(
        h =>
          h &&
          typeof h.run === 'string' &&
          (h.run !== run || h.attempt !== attempt),
      )
      .slice(-29)
  } catch {
    issues.push('Invalid history')
  }
}
const failed = cases.filter(c => failures.has(c.state))
const interrupted = cases.filter(c => incomplete.has(c.state))
if (interrupted.length) issues.push('Incomplete records: ' + interrupted.length)
const previousFailed = Map.groupBy(priorFailures, caseIdentity)
for (const c of cases) {
  const prior = previousFailed.get(caseIdentity(c))
  if (prior) {
    c.attempts += prior.length
    c.detail = [c.detail, ...prior.map(p => p.detail)]
      .filter(Boolean)
      .join('\n')
      .slice(0, 4000)
  }
}
const recovered = cases.filter(c => c.attempts > 1 && c.state === 'passed')
const previous = history.findLast(
  h =>
    h.complete &&
    h.profile === profile &&
    h.run !== run &&
    Array.isArray(h.failures) &&
    Array.isArray(h.executed),
)
// IDs are stable across renames only when unique within the project.
const identities = Map.groupBy(cases, c => {
  if (c.suite === 'performance') return JSON.stringify([c.suite, c.name])
  const environment = scope(c.suite)
  const project = c.file.includes(':') ? c.file.split(':')[0] : ''
  return JSON.stringify([environment, project, c.id ?? c.name])
})
for (const [identity, rows] of identities) {
  const c = rows[0]
  if (rows.length === 1)
    c.key = createHash('sha256').update(identity).digest('hex').slice(0, 16)
}
for (const c of recovered)
  c.trend = previous?.flaky?.includes(c.key)
    ? 'repeated retry'
    : 'passed after retry'
for (const c of failed)
  c.trend = !previous
    ? 'no baseline'
    : previous.failures.includes(c.key)
      ? 'repeated'
      : previous.executed?.includes(c.key)
        ? 'new'
        : 'no baseline'
// Keep the raw test report available even if a catalog file is malformed.
let functional = null
try {
  const catalog = Object.fromEntries(
    ['core', 'plugins', 'ui'].map(area => [
      area,
      read(new URL('./functional/' + area + '.json', import.meta.url)),
    ]),
  )
  functional = functionalCoverage(catalog, cases)
  if (profile === 'ci' || profile === 'docker-ci') {
    const gaps = functional.scenarios.filter(s =>
      s.tests.some(t => t.level !== 'e2e' && !t.executed),
    )
    if (gaps.length)
      issues.push('Unverified CI bindings: ' + gaps.map(s => s.id).join(', '))
  }
  if (
    ['release', 'docker-verify-coverage', 'docker-verify-release'].includes(
      profile,
    )
  ) {
    const gaps = functional.scenarios.filter(s => !s.executed)
    if (gaps.length)
      issues.push(
        'Unverified functional scenarios: ' + gaps.map(s => s.id).join(', '),
      )
  }
} catch (error) {
  issues.push('Functional catalog: ' + error.message)
}
const summary = {
  coverageVersion: 2,
  profile,
  complete: issues.length === 0 && cases.length > 0,
  baseline: previous?.run ?? null,
  skipped: cases.filter(c => ['skipped', 'todo'].includes(c.state)).length,
  interrupted: interrupted.length,
  flaky: recovered.map(c => c.key),
  e2e: Object.entries(e2e).map(([mode, layer]) => ({
    mode,
    tests: layer.tests,
    documents: layer.documents,
    lines: layer.total.lines,
    metrics: layer.total,
    uniqueMetrics: code?.withE2E[mode]?.unique.total,
    combinedMetrics: code?.withE2E[mode]?.total,
    diffMetrics: code?.withE2E[mode]?.diff,
    added: code?.withE2E[mode]?.unique.total.lines.covered,
    combined: code?.withE2E[mode]?.total.lines,
    diff: code?.withE2E[mode]?.diff?.lines,
  })),
  code: code?.complete ? code.combined.total : undefined,
  codeComplete: code?.complete,
  diff: code?.diff?.total,
  functional: functional?.areas,
  performance,
  run,
  attempt,
  sha,
  at: new Date().toISOString(),
  count: cases.length,
  failed: failed.length,
  recovered: recovered.length,
  issues: issues.length,
  failures: failed.map(c => c.key),
  executed: cases
    .filter(
      c =>
        failures.has(c.state) ||
        ['passed', 'improvement', 'unchanged'].includes(c.state),
    )
    .map(c => c.key),
}
history.push(summary)
const report = {
  schema: 2,
  summary,
  priorFailures,
  composition: {
    complete: composition.complete,
    fingerprint: composition.fingerprint,
    ...difference,
  },
  inventory,
  excludedStories,
  e2e,
  code,
  history: history.map(h => ({
    ...h,
    executed: undefined,
    failures: undefined,
    flaky: undefined,
  })),
  jobs,
  issues,
  suites,
  cases,
  functional,
  requirements,
}
writeFileSync(historyFile, JSON.stringify(history))
writeFileSync(join(out, 'report.json'), JSON.stringify(report))
const html = readFileSync(
  new URL('./quality-dashboard.html', import.meta.url),
  'utf8',
)
writeFileSync(
  join(out, 'index.html'),
  html.replace('/*REPORT*/', () =>
    JSON.stringify(report).replaceAll('<', '\\u003c'),
  ),
)
const codeTable =
  code || summary.e2e.length
    ? [
        '| Coverage | Lines | Branches | Functions | Statements |',
        '| --- | --- | --- | --- | --- |',
        ...Object.entries(
          code
            ? {
                ...code.layers,
                [code.complete ? 'Vitest combined' : 'Vitest partial']:
                  code.combined,
                ...(code.diff ? { 'Vitest diff': code.diff } : {}),
              }
            : {},
        ).map(
          ([label, row]) =>
            '| ' +
            label +
            ' | ' +
            Object.values(row.total)
              .map(m => (m.total ? m.covered + '/' + m.total : '—'))
              .join(' | ') +
            ' |',
        ),
        ...summary.e2e.flatMap(
          ({ mode, metrics, uniqueMetrics, combinedMetrics, diffMetrics }) =>
            Object.entries({
              E2E: metrics,
              Unique: uniqueMetrics,
              Combined: combinedMetrics,
              Diff: diffMetrics,
            })
              .filter(([, row]) => row)
              .map(
                ([label, row]) =>
                  '| ' +
                  label +
                  ' ' +
                  mode +
                  ' | ' +
                  Object.values(row)
                    .map(m => (m.total ? m.covered + '/' + m.total : '—'))
                    .join(' | ') +
                  ' |',
              ),
        ),
      ].join('\n')
    : ''
const message =
  'Quality · ' +
  cases.length +
  ' records · ' +
  failed.length +
  ' failed · ' +
  recovered.length +
  ' recovered · ' +
  issues.length +
  ' reporting or job issues'
console.log(message)
if (env.GITHUB_STEP_SUMMARY)
  appendFileSync(
    env.GITHUB_STEP_SUMMARY,
    '## ' +
      message +
      '\n\n' +
      'Test composition: ' +
      difference.status +
      ' · ' +
      (difference.changes?.length ?? 0) +
      ' changes.\n\n' +
      (composition.fingerprint
        ? 'Composition SHA-256 `' + composition.fingerprint + '`\n\n'
        : '') +
      codeTable +
      '\n\nDownload the quality artifact and open index.html for details.\n',
  )
