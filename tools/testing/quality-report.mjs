import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import { basename, join } from 'node:path'
import { createHash } from 'node:crypto'
import { parseRequirements } from './requirements.ts'

const env = process.env
const [out = 'tmp/quality', ...inputs] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const run = env.GITHUB_RUN_ID || env.QUARELLE_RUN_ID || String(Date.now())
const attempt = env.GITHUB_RUN_ATTEMPT || '1'
const sha = env.GITHUB_SHA || 'local'
const cases = [],
  suites = [],
  issues = []
const number = n => (Number.isFinite(n) ? Math.round(n) : null)
const read = file => JSON.parse(readFileSync(file, 'utf8'))
function record(suite, file, name, state, ms, attempts = 1, error = '') {
  const id = name.match(/(?:^| > )([A-Z][A-Za-z]*-?\d+[a-z]?)[: ]/)?.[1]
  const detail = String(error).slice(0, 4000)
  const frame = detail.match(/(?:libs|apps|tools|tests)\/[^()\s]+:\d+:\d+/)?.[0]
  const key = createHash('sha256')
    .update(
      JSON.stringify([
        suite.replace(/^(timings|fresh|engines-webkit)-\d+/, '$1'),
        file,
        name,
      ]),
    )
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
      }
    playwright(suite, group.suites || [])
  }
}
for (const arg of inputs) {
  const retry = arg.startsWith('--rerun=')
  const input = retry ? arg.slice('--rerun='.length) : arg
  const before = cases.length
  if (!existsSync(input)) {
    if (input !== 'tmp/grid-e2e') issues.push('Missing: ' + input)
    continue
  }
  const latest = new Map()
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
    if (artifact && latest.get(artifact[1]) !== Number(artifact[2])) continue
    const file = join(input, path)
    const name = basename(path)
    if (artifact?.[1] === 'results-ci-guides' && !name.includes('-merge.'))
      continue
    if (
      !/^(?:fresh-\d+|timings-[\w-]+|engines-[\w-]+|mobile|react18|browsers[\w-]*|results|compare)\.json(?:\.partial\.jsonl)?$/.test(
        name,
      )
    )
      continue
    try {
      const partial = name.endsWith('.jsonl')
      if (partial && existsSync(file.replace('.partial.jsonl', ''))) continue
      const suite =
        name === 'results.json'
          ? 'playwright-' + basename(join(file, '..'))
          : name.split('.')[0]
      const start = cases.length
      let elapsed
      if (partial) {
        issues.push('Interrupted: ' + path)
        for (const line of readFileSync(file, 'utf8').split('\n'))
          if (line) vitest(suite, [JSON.parse(line)])
      } else {
        const data = read(file)
        elapsed = data.elapsedMs || data.stats?.duration
        if (name === 'results.json') {
          playwright(suite, data.suites)
          for (const e of data.errors) issues.push(e.message || e.stack)
        } else if (name === 'compare.json') {
          for (const r of data.results)
            record(
              'performance',
              data.ref || 'base',
              r.caseId + ' · ' + r.key + ' ' + r.medianA + ' → ' + r.medianB,
              r.verdict,
              null,
              1,
              JSON.stringify(r),
            )
        } else if (name.startsWith('fresh-')) {
          if (data.current) issues.push('Interrupted: ' + data.current)
          for (const id of data.stories) {
            const title = data.names?.[id] || id
            const failure = data.failed[title]
            record(
              suite,
              id,
              title,
              failure ? 'failed' : 'passed',
              data.durations[id],
              1,
              failure,
            )
          }
        } else {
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
      suites.push({
        suite: retry ? suite + ' (rerun)' : suite,
        ms: number(elapsed),
        count: cases.length - start,
      })
    } catch (error) {
      issues.push('Invalid: ' + path + ' ' + error.message)
    }
  }
  if (retry) {
    const identity = t => JSON.stringify([t.suite, t.file, t.name])
    const reruns = Map.groupBy(cases.splice(before), identity)
    const originals = Map.groupBy(cases, identity)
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
      if (next.state !== 'passed' && next.state !== 'failed') continue
      if (current.state === 'passed' && next.state === 'passed') continue
      const previous = { ...current }
      Object.assign(current, next, {
        previous,
        attempts: previous.attempts + next.attempts,
        detail: [next.detail, previous.detail].filter(Boolean).join('\n'),
        frame: next.frame || previous.frame,
      })
    }
  }
}
const jobs = Object.entries(JSON.parse(env.QUALITY_JOBS || '{}')).map(
  ([name, value]) => ({ name, result: value.result }),
)
for (const job of jobs)
  if (!['success', 'skipped'].includes(job.result))
    issues.push(job.name + ' ' + job.result)
if (!cases.length) issues.push('No test results')
const stateById = Map.groupBy(
  cases.filter(c => c.id),
  c => c.id,
)
const paused = new Set(
  read('tools/testing/requirements-baseline.json')
    .filter(e => e.kind === 'missing')
    .map(e => e.id),
)
const requirements = readdirSync('docs/decisions')
  .filter(p => /^0.*\.md$/.test(p))
  .flatMap(p =>
    parseRequirements(readFileSync(join('docs/decisions', p), 'utf8'), p),
  )
  .map(r => {
    const states = stateById.get(r.id)?.map(c => c.state)
    return {
      ...r,
      status: paused.has(r.id)
        ? 'paused'
        : r.planned
          ? 'planned'
          : states?.includes('failed')
            ? 'failed'
            : states?.includes('passed')
              ? 'observed'
              : r.coveredBy
                ? 'indirect'
                : r.tested
                  ? 'unobserved'
                  : 'review',
    }
  })
const historyFile = join(out, 'history.json')
let history = []
if (existsSync(historyFile)) {
  try {
    history = read(historyFile)
      .filter(h => h.run !== run || h.attempt !== attempt)
      .slice(-29)
  } catch {
    issues.push('Invalid history')
  }
}
const failed = cases.filter(c =>
  ['failed', 'timedOut', 'interrupted', 'missing', 'regression'].includes(
    c.state,
  ),
)
const recovered = cases.filter(c => c.attempts > 1 && c.state === 'passed')
const previous = history.at(-1)
for (const c of failed)
  c.trend = !previous
    ? 'no baseline'
    : previous.failures.includes(c.key)
      ? 'repeated'
      : previous.executed?.includes(c.key)
        ? 'new'
        : 'no baseline'
const summary = {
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
    .filter(c => ['passed', 'failed'].includes(c.state))
    .map(c => c.key),
}
history.push(summary)
const report = {
  schema: 1,
  summary,
  history: history.map(
    ({ run, attempt, sha, at, count, failed, recovered, issues }) => ({
      run,
      attempt,
      sha,
      at,
      count,
      failed,
      recovered,
      issues,
    }),
  ),
  jobs,
  issues,
  suites,
  cases,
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
      '\n\nDownload the quality artifact and open index.html for details.\n',
  )
