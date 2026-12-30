import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  readdirSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, matchesGlob, resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { nodeProjects } from '../../vitest.node.config'
import { missingMetadata } from '../../tools/testing/packageChecks'
import { releaseNotes } from '../../tools/release/releaseTools'

// Workflow CI (ADR 0103): триггеры, шаги и условия читаются из YAML как текст — работу
// проверяет первый прогон на GitHub.

const ROOT = resolve(__dirname, '../..')
const workflow = (file: string) =>
  readFileSync(join(ROOT, '.github/workflows', file), 'utf8')

/** Блок задачи: от `  id:` до следующей задачи. */
const jobOf = (text: string, id: string) => {
  const lines = text.split('\n')
  const start = lines.indexOf(`  ${id}:`)
  expect(start, `задача ${id}`).toBeGreaterThan(-1)
  const end = lines.findIndex((line, i) => i > start && /^ {2}\S/.test(line))
  return lines.slice(start, end === -1 ? undefined : end).join('\n')
}

/** Блок верхнего уровня (`on:`, `jobs:`…). */
const topOf = (text: string, key: string) => {
  const lines = text.split('\n')
  const start = lines.indexOf(`${key}:`)
  expect(start, key).toBeGreaterThan(-1)
  const end = lines.findIndex((line, i) => i > start && /^\S/.test(line))
  return lines.slice(start, end === -1 ? undefined : end).join('\n')
}

const runsOf = (block: string) =>
  [...block.matchAll(/^\s+(?:- )?run: (.+)$/gm)].map(match => match[1].trim())

/** Задачи workflow — ключи блока `jobs:`. */
const jobIds = (text: string) =>
  [...topOf(text, 'jobs').matchAll(/^ {2}([\w-]+):$/gm)].map(match => match[1])

const usesOf = (block: string) =>
  [...block.matchAll(/^\s+(?:- )?uses: (.+)$/gm)].map(match => match[1].trim())

const ALL = ['ci.yml', 'docs.yml', 'perf.yml', 'prerelease.yml', 'release.yml']

const source = (file: string) => readFileSync(join(ROOT, file), 'utf8')
const setup = source('.github/actions/setup/action.yml')
const shard = source('tools/testing/ci-shard.mjs')
const targets = JSON.parse(source('package.json')).nx.targets

describe('CI', () => {
  it('assigns each Node suite to exactly one project', () => {
    for (const [file, owner] of [
      ['libs/ui/button/test/button.test.ts', 'unit'],
      ['apps/storybook-grid/unit/ssr.test.tsx', 'unit'],
      ['tools/storybook/unit/catalog.test.ts', 'unit'],
      ['tests/integration/ci.test.ts', 'integration'],
      ['tests/architecture/coreLint.test.ts', 'architecture'],
    ] as const) {
      const owners = nodeProjects
        .map(project => project.test!)
        .filter(test =>
          test.include!.some(pattern => matchesGlob(file, pattern)),
        )
        .map(test => test.name)
      expect(owners, file).toEqual([owner])
    }
  })

  it('CI и локальные команды передают переменные, которые читают проверки', () => {
    const docker = source('tools/ci-linux/run.sh')
    expect(shard).not.toContain('guide-fresh')
    expect(docker).toContain('pnpm exec nx run-many')
    expect(targets['verify-coverage'].dependsOn).toContain('verify-release')
    for (const group of ['unit', 'integration', 'browser']) {
      expect(targets['verify-coverage'].dependsOn).toContain('measure-' + group)
      expect(targets['measure-' + group]).toMatchObject({
        cache: false,
        command: 'pnpm run coverage:' + group,
      })
    }
    expect(docker).toContain('inputs+=(coverage)')
    const accepted = docker.slice(
      docker.indexOf('node tools/testing/quality-gate.mjs'),
      docker.indexOf('echo "Quality report failed:'),
    )
    expect(accepted).toContain('$result == 0')
    expect(accepted).toContain(
      'mv "$base/$QUARELLE_RUN_ID.tmp" "$base/latest.json"',
    )
    expect(source('vitest.shared.ts')).toContain(
      'process.env.QUARELLE_COVERAGE',
    )
    // Снимки памяти под замером покрытия не укладываются в таймаут.
    expect(source('vitest.shared.ts')).toMatch(
      /QUARELLE_COVERAGE\s*\?[^:]*'\*\*\/__tests__\/memory\/\*\*'/,
    )
    expect(source('tests/consumers/check-workspace-packages.mjs')).toContain(
      'process.env.QUARELLE_MIN_NODE',
    )
    expect(shard).not.toContain('contrast-guides.test.tsx')
    expect(source('vitest.engines.config.ts')).toContain(
      '...pausedContrastSuites',
    )
    const compose = source('tools/ci-linux/compose.yaml')
    expect(compose).toContain('checks-cache:/var/cache/quarelle-checks')
    expect(docker).toContain('/var/cache/quarelle-checks/')
  })

  it('retains failed shards, interrupted modules without double counting reruns', () => {
    for (const file of ['ci.yml', 'prerelease.yml']) {
      const text = workflow(file)
      expect(jobOf(text, 'quality')).toContain('if: always()')
      expect(text).not.toMatch(
        /if: failure\(\)\s+uses: .\/.github\/actions\/diagnostics/,
      )
    }
    const root = mkdtempSync(join(tmpdir(), 'quality-'))
    try {
      const out = join(root, 'board')
      const raw = join(root, 'raw')
      const save = (file: string, data: unknown) =>
        writeFileSync(join(raw, file), JSON.stringify(data))
      for (const attempt of [1, 2]) {
        const dir = 'results-ci-shard-1-' + attempt
        mkdirSync(join(raw, dir), { recursive: true })
        save(dir + '/timings-1-integration.json', {
          reason: 'failed',
          files: [
            {
              key: 'integration:tests/integration/example.test.ts',
              cases: [
                {
                  name: 'Example',
                  state: 'failed',
                  ms: attempt,
                  failures: [{ message: '</script>' }],
                },
              ],
            },
          ],
        })
      }
      save('react18.json.partial.jsonl', {
        key: 'unit:case',
        cases: [
          {
            name: 'EV5: hydration > WS4: initial render',
            state: 'passed',
            attempts: 2,
          },
        ],
      })
      const generate = (...extra: string[]) => {
        const result = spawnSync(
          process.execPath,
          ['tools/testing/quality-report.mjs', out, raw, ...extra],
          {
            cwd: ROOT,
            encoding: 'utf8',
            env: {
              ...process.env,
              GITHUB_STEP_SUMMARY: '',
              QUALITY_PROFILE: 'manual',
              QUALITY_JOBS: '{"browser":{"result":"cancelled"}}',
            },
          },
        )
        expect(result.status, result.stderr).toBe(0)
        return JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
      }
      const report = generate()
      expect(report.composition.complete).toBe(false)
      expect(report.functional.scenarios).toContainEqual(
        expect.objectContaining({
          id: 'core.delivery.hydrate',
          status: 'not-run',
        }),
      )
      expect(report.requirements).toContainEqual(
        expect.objectContaining({ id: 'WS4', status: 'observed' }),
      )
      expect(report.summary).toMatchObject({
        count: 2,
        failed: 1,
        recovered: 1,
        issues: 2,
      })
      expect(report.cases).toContainEqual(
        expect.objectContaining({ ms: 2, state: 'failed' }),
      )
      expect(readFileSync(join(out, 'index.html'), 'utf8')).not.toContain(
        '"detail":"</script>',
      )
      save('react18.json', { reason: 'passed', files: [] })
      const empty = generate()
      expect(empty.summary.count).toBe(1)
      expect(empty.composition.complete).toBe(false)
      const retry = join(root, 'retry')
      mkdirSync(retry)
      const suite = (state: string) => ({
        reason: state,
        files: [{ key: 'browser:file', cases: [{ name: 'case', state }] }],
      })
      save('react18.json', suite('failed'))
      save('engines-firefox.json', suite('failed'))
      writeFileSync(
        join(retry, 'react18.json'),
        JSON.stringify(suite('passed')),
      )
      const retried = generate('--rerun=' + retry)
      expect(retried.summary).toMatchObject({
        count: 3,
        failed: 2,
        recovered: 1,
        issues: 1,
      })
      expect(retried.cases).toContainEqual(
        expect.objectContaining({
          suite: 'react18',
          attempts: 2,
          previous: expect.objectContaining({ state: 'failed' }),
        }),
      )
      writeFileSync(
        join(retry, 'react18.json'),
        JSON.stringify(suite('skipped')),
      )
      expect(generate('--rerun=' + retry).summary.failed).toBe(3)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('requires React 18 createRoot, browser cases, SSR and touch independently', () => {
    const raw = mkdtempSync(join(tmpdir(), 'renderers-'))
    const out = join(raw, 'out')
    const file = (mode: string, path: string) => ({
      key: mode + ' (chromium):' + path,
      cases: [{ name: 'mount', state: 'passed' }],
    })
    const probe = 'tools/react18/renderer.test.tsx'
    const files = [
      file('react18', probe),
      file('react18', 'grid.test.tsx'),
      file(
        'react18-touch',
        'apps/storybook-grid/stories/__tests__/visual/touch.test.tsx',
      ),
      {
        key: 'react18-unit:apps/storybook-grid/unit/ssr.test.tsx',
        cases: ['EV4: render', 'EV6: import'].map(name => ({
          name,
          state: 'passed',
        })),
      },
    ]
    function inspect() {
      for (const [part, entries] of [
        ['1', files.slice(0, 2)],
        ['2', [file('react18', 'other.test.tsx')]],
        ['aux', files.slice(2)],
      ] as const)
        writeFileSync(
          join(raw, 'react18-' + part + '.json'),
          JSON.stringify({
            reason: 'passed',
            planned: entries.map(f => f.key).sort(),
            files: entries,
          }),
        )
      const result = spawnSync(
        process.execPath,
        ['tools/testing/quality-report.mjs', out, raw],
        {
          cwd: ROOT,
          encoding: 'utf8',
          env: {
            ...process.env,
            GITHUB_STEP_SUMMARY: '',
            QUALITY_GROUP: '',
            QUALITY_PROFILE: 'docker-prerelease',
          },
        },
      )
      expect(result.status, result.stderr).toBe(0)
      const report = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
      const present = report.inventory
        .filter((row: { suite: string }) => row.suite.startsWith('react18'))
        .every((row: { status: string }) => row.status === 'present')
      return {
        status:
          present && !report.issues.includes('Missing React 18 renderer probe')
            ? 'present'
            : 'incomplete',
      }
    }
    try {
      expect(inspect().status).toBe('present')
      for (const entry of files) {
        entry.cases[0]!.state = 'skipped'
        expect(inspect().status, entry.key).toBe('incomplete')
        entry.cases[0]!.state = 'passed'
      }
      files.at(-1)!.cases.pop()
      expect(inspect().status).toBe('incomplete')
      files.pop()
      expect(inspect().status).toBe('incomplete')
    } finally {
      rmSync(raw, { recursive: true, force: true })
    }
  })

  it('isolates full WebKit shards and still runs mobile after a disconnected browser', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'engines-'))
    try {
      const bin = join(cwd, 'node_modules/vitest')
      mkdirSync(bin, { recursive: true })
      writeFileSync(
        join(bin, 'vitest.mjs'),
        `
        const name = process.env.QUARELLE_ENGINE_NAME
        console.log(name, process.argv.at(-1))
        if (name === 'engines-webkit-2') process.exit(1)
      `,
      )
      const run = (...args: string[]) =>
        spawnSync(
          process.execPath,
          [join(ROOT, 'tools/testing/test-engines.mjs'), ...args],
          { cwd, encoding: 'utf8' },
        )
      const full = run()
      expect(full.status).toBe(1)
      expect(full.stdout.trim().split(/\r?\n/)).toEqual([
        'engines-firefox-1 --shard=1/2',
        'engines-firefox-2 --shard=2/2',
        ...[1, 2, 3, 4, 5].map(
          n => 'engines-webkit-' + n + ' --shard=' + n + '/5',
        ),
        'mobile mobile*',
      ])
      const targeted = run('sample.test.tsx')
      expect(targeted.status).toBe(0)
      expect(targeted.stdout.trim().split(/\r?\n/)).toEqual([
        'engines-firefox sample.test.tsx',
        'engines-webkit sample.test.tsx',
        'mobile sample.test.tsx',
      ])
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('CI1: на пуш в master и на pull_request гоняется весь барьер; падение любого шага — красный статус', () => {
    const ci = workflow('ci.yml')
    const on = topOf(ci, 'on')
    expect(on).toMatch(/push:\n\s+branches: \[master\]/)
    expect(on).toMatch(/^ {2}pull_request:/m)
    for (const [job, target] of Object.entries({
      checks: 'ci-static',
      packages: 'ci-packages',
      docs: 'ci-apps',
      browsers: 'ci-browsers',
      'shard-profile': 'ci-tests --excludeTaskDependencies',
    }))
      expect(jobOf(ci, job)).toContain('nx run @quarelle/workspace:' + target)
    expect(ci.match(/--excludeTaskDependencies/g)).toHaveLength(1)
    expect(jobOf(ci, 'shard-profile')).toContain('needs: test')
    expect(jobOf(ci, 'packages')).toContain(
      'ci-packages pre-packages --parallel=1',
    )
    expect(jobOf(ci, 'packages')).toContain('browsers: chromium')
    for (const [key, script] of Object.entries({
      format: 'format:check',
      requirements: 'check:requirements',
      workspace: 'check:workspace',
      unused: 'check:unused',
      inputs: 'check:package-inputs',
      archives: 'check:archives --smoke',
      styles: 'check:styles',
      tree: 'check:tree-shaking',
      theme: 'check:theme',
      css: 'check:browsers',
      browsers: 'test:browsers',
    }))
      expect(targets['ci-' + key].command).toBe('pnpm run ' + script)
    expect(targets['ci-apps'].command).toBe(
      'pnpm --dir apps/docs run test:search',
    )
    // Docgen следит за всем проектом. Новые каталоги Astro удерживают
    // процесс проверки Storybook после завершения всех сравнений.
    expect(targets['check-storybooks'].parallelism).toBe(false)
    expect(jobOf(ci, 'docs')).toContain('browsers: chromium')
    expect(targets['ci-static'].dependsOn).toContain('check-i18n')
    expect(targets['ci-static'].dependsOn).not.toContain('ci-inputs')
    expect(targets['ci-packages'].dependsOn).toContain('ci-inputs')
    expect(targets['ci-inputs'].dependsOn).toContain('ci-build')
    expect(targets['ci-tests'].command).toBe(
      'node tools/testing/ci-shard.mjs merge',
    )
    expect(ci).not.toMatch(/continue-on-error|pnpm run build:packages/)
  })

  it('CI2: pnpm test идёт шардами, вместе покрывающими весь набор; скриншоты и логи упавшего шарда — архивом', () => {
    const test = jobOf(workflow('ci.yml'), 'test')
    const shards = /shard: \[([^\]]+)\]/.exec(test)![1].split(',').map(Number)
    const count = shards.length
    expect(shards).toEqual(Array.from({ length: count }, (_, i) => i + 1))
    expect(count).toBe(8)
    for (const n of shards) {
      const t = targets['ci-shard-' + n]
      expect(t.command).toBe('node tools/testing/ci-shard.mjs ' + n)
      expect(t.parallelism).toBe(true)
    }
    expect(test).toContain('ci-shard-${{ matrix.shard }}')
    expect(test).toContain('fail-fast: false')
    const merge = jobOf(workflow('ci.yml'), 'shard-profile')
    expect(test).toContain(
      'shard-profile-${{ github.run_id }}-${{ matrix.shard }}',
    )
    expect(test).toContain('overwrite: true')
    expect(merge).toContain('pattern: shard-profile-${{ github.run_id }}-*')
    expect(merge).toContain("if: needs.test.result == 'success'")
    expect(merge).not.toMatch(/pattern: .*run_attempt/)
    expect(test).toContain('needs: shard-plan')
    expect(test).toContain('name: shard-input')
    expect(merge).toContain('browsers: none')
    expect(merge).not.toContain('name: shard-input')
    expect(source('tools/ci-linux/run.sh')).toContain('--parallel="$parallel"')
    expect(test).toContain('uses: ./.github/actions/diagnostics')
    const diagnostics = source('.github/actions/diagnostics/action.yml')
    for (const dir of ['apps', 'tests', 'libs', 'tools/storybook'])
      expect(diagnostics).toContain(dir + '/**/__screenshots__/')
  })

  it('Шард сохраняет ошибку первого набора и запускает остальные проверки по одному разу', () => {
    const dir = mkdtempSync(join(tmpdir(), 'quarelle-shard-'))
    try {
      const fixture = join(dir, 'node_modules/vitest')
      mkdirSync(fixture, { recursive: true })
      writeFileSync(
        join(fixture, 'vitest.mjs'),
        `
        const args=process.argv.slice(2)
        console.log(JSON.stringify(args))
        if(args.includes('unit')) process.exitCode=1
      `,
      )
      const result = spawnSync(
        process.execPath,
        [join(ROOT, 'tools/testing/ci-shard.mjs'), '2'],
        { cwd: dir, encoding: 'utf8' },
      )
      expect(result.status).toBe(1)
      expect(result.stderr).not.toContain('Error:')
      const flag = '--shard=2/8'
      const run = ['run', '--project']
      expect(
        result.stdout
          .trim()
          .split(/\r?\n/)
          .map(line => JSON.parse(line)),
      ).toEqual([
        [...run, 'unit', flag],
        [...run, 'integration', flag],
        [...run, 'architecture', flag],
        [...run, 'browser (chromium)', '--project', 'touch*', flag],
        [...run, 'storybook-*-light (chromium)', flag],
        [...run, 'storybook-*-dark (chromium)', flag],
      ])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('При повторе шарда сверка использует текущие отчёты и не принимает неполное покрытие', () => {
    const dir = mkdtempSync(join(tmpdir(), 'quarelle-merge-'))
    try {
      const reports = join(dir, 'node_modules/.cache/contrast-reports/run-42')
      mkdirSync(reports, { recursive: true })
      const save = (file: string, value: unknown) =>
        writeFileSync(join(reports, file), JSON.stringify(value))
      const merge = () =>
        spawnSync(
          process.execPath,
          [join(ROOT, 'tools/testing/ci-shard.mjs'), 'merge'],
          {
            cwd: dir,
            env: { ...process.env, QUARELLE_RUN_ID: 'run-42' },
            encoding: 'utf8',
          },
        )
      for (const part of [1, 2, 3, 4, 5, 6, 7, 8]) {
        for (const phase of [
          'unit',
          'integration',
          'architecture',
          'browser',
          'light',
          'dark',
        ]) {
          const file = 'timings-' + part + '-' + phase + '.json'
          const key = phase + '-' + part
          save(file, {
            elapsedMs: 100,
            files: [{ key, setupMs: 1, importMs: 2, testMs: 3 }],
          })
          save(file + '.plan.json', {
            part,
            digest: phase,
            size: 8,
            selected: [key],
          })
        }
      }
      const result = merge()
      expect(result.status, result.stderr).toBe(0)
      const profile = JSON.parse(
        readFileSync(join(reports, 'profile.json'), 'utf8'),
      )
      expect(profile).not.toHaveProperty('guides')
      expect(Object.keys(profile.files)).toHaveLength(48)
      expect(profile.files['browser-2']).toBe(6)
      save('timings-2-browser.json', { elapsedMs: 0, files: [] })
      expect(merge().stderr).toContain('Shard coverage mismatch')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('Без отчётов и минимального Node проверка завершается до запуска браузера', () => {
    const dir = mkdtempSync(join(tmpdir(), 'quarelle-gate-'))
    try {
      const check = (file: string, ...args: string[]) =>
        spawnSync(
          process.execPath,
          [join(ROOT, 'tools/testing', file), ...args],
          {
            cwd: dir,
            env: { ...process.env, QUARELLE_MIN_NODE: '' },
            encoding: 'utf8',
          },
        )
      const merge = check('ci-shard.mjs', 'merge')
      expect(merge.status).not.toBe(0)
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8])
        expect(merge.stderr).toContain('timings-' + n + '-browser.json')
      const runtime = check('check-min-node.mjs')
      expect(runtime.status).not.toBe(0)
      expect(runtime.stderr).toContain('Set QUARELLE_MIN_NODE')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('CI3: новый пуш в ту же ветку отменяет идущий прогон', () => {
    for (const file of ['ci.yml', 'perf.yml']) {
      const concurrency = topOf(workflow(file), 'concurrency')
      expect(concurrency, file).toMatch(/group: .*\$\{\{ github\.ref \}\}/)
      expect(concurrency, file).toMatch(/cancel-in-progress: true/)
    }
  })

  it('CI4: окружение — Node из .nvmrc, pnpm install --frozen-lockfile по lockfile, браузеры Playwright из кэша', () => {
    const node = readFileSync(join(ROOT, '.nvmrc'), 'utf8').trim()
    expect(node).toMatch(/^\d+\.\d+\.\d+$/)
    const docker = readFileSync(join(ROOT, 'tools/ci-linux/Dockerfile'), 'utf8')
    expect(docker).toContain(`FROM node:${node}-`)
    const lock = readFileSync(join(ROOT, 'pnpm-lock.yaml'), 'utf8').replaceAll(
      '\r\n',
      '\n',
    )
    const version = lock.match(
      /^ {6}playwright:\n +specifier: [^\n]+\n +version: ([\d.]+)/m,
    )?.[1]
    expect(version).toBeTruthy()
    expect(docker).toContain(
      `FROM mcr.microsoft.com/playwright:v${version}-noble`,
    )
    expect(setup).toContain("node-version: '22.12.0'")
    expect(setup.indexOf('QUARELLE_MIN_NODE=')).toBeGreaterThan(-1)
    expect(setup.indexOf('node-version-file: .nvmrc')).toBeGreaterThan(
      setup.indexOf('QUARELLE_MIN_NODE='),
    )
    expect(setup).toContain('uses: pnpm/action-setup@')
    expect(setup).toContain('pnpm install --frozen-lockfile')
    expect(setup).toContain("hashFiles('pnpm-lock.yaml')")
    expect(setup.indexOf('ms-playwright')).toBeGreaterThan(-1)
    expect(setup.indexOf('playwright install')).toBeGreaterThan(
      setup.indexOf('ms-playwright'),
    )
    const beforeInstall = docker.split('RUN npm install')[0]
    for (const dir of ['apps', 'packages'])
      for (const name of readdirSync(join(ROOT, dir))) {
        const path = dir + '/' + name + '/package.json'
        if (existsSync(join(ROOT, path)))
          expect(beforeInstall).toContain('COPY ' + path + ' ')
      }
    expect(docker).toContain('pnpm install --frozen-lockfile')
    expect(docker).toContain('FROM node:22.12.0-')
    const ignore = source('tools/ci-linux/Dockerfile.dockerignore')
    expect(ignore).toContain('apps/storybook-*/generated')
    expect(ignore).toContain('!.github/actions/**')
    for (const file of ALL) {
      const text = workflow(file)
      for (const id of jobIds(text)) {
        const job = jobOf(text, id)
        if (job.includes('runs-on:'))
          expect(job).toContain('runs-on: ubuntu-24.04')
        if (job.includes('pnpm '))
          expect(job, file + ' ' + id).toContain(
            'uses: ./.github/actions/setup',
          )
        if (job.includes('pnpm add ')) {
          expect([file, id]).toEqual(['prerelease.yml', 'parity'])
          expect(job).toContain(
            'pnpm add -Dw @tanstack/react-table@^9 @tanstack/table-core@^9',
          )
          // EN22 сверяет закреплённый диапазон: установка не должна его менять.
          const restored = job.indexOf(
            'git checkout -- package.json pnpm-lock.yaml',
          )
          expect(restored).toBeGreaterThan(job.indexOf('pnpm add '))
          expect(restored).toBeLessThan(job.indexOf('pnpm run test:parity'))
        }
      }
    }
  })

  it('CI5: perf:compare — ручной запуск с ревизией и кейсами, отчёт и дашборд архивом; на PR и по ночам — только в публичном репозитории', () => {
    const perf = workflow('perf.yml')
    const on = topOf(perf, 'on')
    expect(on).toMatch(/workflow_dispatch:\n\s+inputs:\n\s+ref:[\s\S]*cases:/)
    expect(on).toMatch(/^ {2}pull_request:/m)
    expect(on).toMatch(/^ {2}schedule:/m)
    const compare = jobOf(perf, 'compare')
    expect(compare.replace(/\s+/g, ' ')).toContain(
      "if: >- github.event_name == 'workflow_dispatch' || github.event.repository.private == false",
    )
    // Шаг сравнения — многострочный `run: |`.
    expect(compare).toMatch(
      /pnpm run perf:compare "\$REF" --install --cases "\$CASES"/,
    )
    expect(compare).toMatch(/pnpm run perf:compare "\$REF" --install\n/)
    expect(compare).toMatch(
      /- if: always\(\)\n\s+uses: actions\/upload-artifact@v\d+[\s\S]*path: performance-results\//,
    )
  })

  it('CI6: шаги перед публикацией идут раз в неделю при новых коммитах, гейтом выпуска и по кнопке', () => {
    const prerelease = workflow('prerelease.yml')
    const on = topOf(prerelease, 'on')
    expect(on).toMatch(/schedule:\n\s+- cron: '\d+ \d+ \* \* \d'/)
    expect(on).toMatch(/^ {2}workflow_dispatch:/m)
    expect(on).toMatch(/^ {2}workflow_call:/m)
    expect(jobOf(prerelease, 'changes')).toContain("--since='7 days ago'")
    const checks = jobOf(prerelease, 'checks')
    expect(checks).toContain(
      "if: github.event_name != 'schedule' || needs.changes.outputs.recent == 'true'",
    )
    expect(jobOf(prerelease, 'packages')).toContain(
      "needs.changes.outputs.recent == 'true'",
    )
    expect(jobOf(prerelease, 'packages')).toContain(
      'nx run @quarelle/workspace:pre-packages',
    )
    expect(checks).toContain('nx run "@quarelle/workspace:pre-$SUITE"')
    expect(checks).toContain('max-parallel: 4')
    expect(checks).toContain('fail-fast: false')
    expect(checks).toContain(
      'QUARELLE_ENGINE_PART="$SUITE" pnpm run test:engines',
    )
    const suites = Array.from(
      checks.matchAll(/^ {10}- ((?:engines-|react18-|mobile)[\w-]*)$/gm),
      m => m[1],
    )
    expect(suites.sort()).toEqual([
      'engines-firefox-1',
      'engines-firefox-2',
      ...[1, 2, 3, 4, 5].map(n => 'engines-webkit-' + n),
      'mobile',
      'react18-1',
      'react18-2',
      'react18-aux',
    ])
    for (const engine of ['firefox', 'webkit', 'mobile']) {
      expect(targets['pre-' + engine].options).toEqual({
        command: 'pnpm run test:engines',
        env: { QUARELLE_ENGINE_PART: engine },
      })
    }
    for (const part of ['1', '2', 'aux']) {
      const task = targets['pre-react18-' + part]
      expect(task.dependsOn).toEqual(['pre-react18-install'])
      expect(task.options.env.QUARELLE_REACT18_PART).toBe(part)
      expect(task.options.command).toBe(
        'pnpm exec vitest run --config vitest.react18.config.ts' +
          (part === 'aux' ? '' : ' --shard=' + part + '/2'),
      )
    }
    expect(targets['pre-packages'].options.commands).toEqual([
      'node tools/testing/check-min-node.mjs',
      'pnpm run check:package',
      'node tests/consumers/check-workspace-packages.mjs',
    ])
    expect(jobOf(prerelease, 'packages')).toContain(
      '!inputs.packages-in-barrier',
    )
    expect(jobOf(prerelease, 'packages')).toContain("minimum-node: 'true'")
    expect(jobOf(workflow('release.yml'), 'barrier')).toContain('release: true')
    expect(jobOf(workflow('release.yml'), 'prerelease')).toContain(
      'packages-in-barrier: true',
    )
    expect(usesOf(jobOf(workflow('release.yml'), 'prerelease'))).toContain(
      './.github/workflows/prerelease.yml',
    )
  })

  it('CI11: пуш тега v* запускает выпуск — барьер и шаги перед публикацией гейтом, затем черновик GitHub Release с текстом раздела; публикации в npm нет', () => {
    const release = workflow('release.yml')
    expect(topOf(release, 'on')).toMatch(/push:\n\s+tags: \['v\*'\]/)
    expect(usesOf(jobOf(release, 'barrier'))).toContain(
      './.github/workflows/ci.yml',
    )
    expect(topOf(workflow('ci.yml'), 'on')).toMatch(/^ {2}workflow_call:/m)
    const draft = jobOf(release, 'github-release')
    expect(draft).toContain('needs: [barrier, prerelease]')
    const runs = runsOf(draft)
    expect(runs).toContain(
      'node tools/release/release.mjs --notes "$TAG" > release-notes.md',
    )
    expect(runs).toContain(
      'gh release create "$TAG" --draft --title "$TAG" --notes-file release-notes.md',
    )
    for (const file of ALL)
      expect(workflow(file), file).not.toMatch(/npm publish/)

    const changelog =
      '# Changelog\n\n## [0.2.0] - 2026-11-01\n\n### Features\n\n- New grid.\n\n## [0.1.0] - 2026-10-13\n\n- Initial release.\n'
    expect(releaseNotes(changelog, 'v0.2.0')).toBe(
      '### Features\n\n- New grid.',
    )
    expect(releaseNotes(changelog, 'v0.1.0')).toBe('- Initial release.')
    expect(() => releaseNotes(changelog, 'v0.3.0')).toThrow(
      /нет раздела v0\.3\.0/,
    )
  })

  it('CI12: LICENSE — MIT; в package.json есть license, repository, homepage, bugs, engines; check:package их проверяет', () => {
    expect(readFileSync(join(ROOT, 'LICENSE'), 'utf8')).toMatch(/^MIT License/)
    const workspace = JSON.parse(
      readFileSync(join(ROOT, 'package.json'), 'utf8'),
    )
    expect(workspace.private).toBe(true)
    expect(workspace.exports).toBeUndefined()
    for (const name of [
      'core',
      'plugins',
      'ui',
      'core-runtime',
      'plugins-runtime',
    ]) {
      const metadata = missingMetadata(join(ROOT, 'packages', name))
      // LICENSE is copied into dist at build time and verified by check:package.
      expect(
        metadata.filter(key => key !== 'файл LICENSE'),
        name,
      ).toEqual([])
    }
    const empty = mkdtempSync(join(tmpdir(), 'quarelle-metadata-'))
    try {
      writeFileSync(join(empty, 'package.json'), '{"license":"ISC"}')
      expect(missingMetadata(empty)).toEqual([
        'license: MIT',
        'файл LICENSE',
        'repository.url',
        'homepage',
        'bugs.url',
        'engines.node',
      ])
    } finally {
      rmSync(empty, { recursive: true, force: true })
    }
    expect(
      readFileSync(join(ROOT, 'tools/testing/check-package.mjs'), 'utf8'),
    ).toMatch(/missingMetadata\(root\)/)
  })

  it('PF20: CI на каждый пуш гоняет весь барьер, включая счётчики работы, без замеров времени', () => {
    const ci = workflow('ci.yml')
    expect(jobOf(ci, 'test')).toContain('nx run @quarelle/workspace:ci-shard-')
    const config = readFileSync(join(ROOT, 'vitest.config.ts'), 'utf8')
    const includes = config.match(/browserProject\(\[(.*?)\]\)/s)?.[1]
    expect(includes).toContain('...localBrowserTests')
    expect(includes).toContain(
      "'{apps/storybook-*,tools/storybook}/stories/**/*.{test,spec}.{ts,tsx}'",
    )
    expect(config).not.toMatch(/work-counters/)
    expect(readFileSync(join(ROOT, 'vitest.shared.ts'), 'utf8')).not.toMatch(
      /work-counters/,
    )
    // Замеры времени — только `perf:compare` в perf.yml.
    expect(ci).not.toMatch(/pnpm run perf\b/)
    expect(ci).not.toMatch(/perf:compare|vitest\.perf/)
  })

  it('VR15: CI на пуш в master и на PR отдаёт Storybook в Chromatic с TurboSnap; без токена шаг падает с понятной ошибкой', () => {
    const chromatic = jobOf(workflow('ci.yml'), 'chromatic')
    expect(chromatic.replace(/\s+/g, ' ')).toContain(
      "(github.event_name == 'push' && github.ref == 'refs/heads/master') || github.event_name == 'pull_request'",
    )
    expect(chromatic).toMatch(/fetch-depth: 0/)
    expect(chromatic).toContain('fail-fast: false')
    expect(chromatic).toContain(
      'CHROMATIC_PROJECT_TOKEN: ${{ secrets[matrix.token] }}',
    )
    expect(chromatic).toContain('Нет секрета ${{ matrix.token }}')
    expect(chromatic).not.toContain('--build-script-name')
    for (const app of ['ui', 'grid']) {
      const token =
        app === 'ui' ? 'CHROMATIC_UI_PROJECT_TOKEN' : 'CHROMATIC_PROJECT_TOKEN'
      expect(chromatic).toContain(
        '- app: ' + app + '\n            token: ' + token,
      )
      const job = chromatic.replaceAll('${{ matrix.app }}', app)
      expect(job).toContain(
        'node tools/docs/check-storybooks.mjs --chromatic ' + app,
      )
      expect(job).toContain(
        'nx run @quarelle/storybook-' + app + ':build-chromatic',
      )
      expect(job).toContain(
        '--only-changed --exit-zero-on-changes --storybook-build-dir apps/storybook-' +
          app +
          '/storybook-static --storybook-config-dir apps/storybook-' +
          app +
          '/.storybook',
      )
    }
  })
})

it('uploads reports before enforcing completeness and keeps parity diagnostics', () => {
  const ci = workflow('ci.yml')
  expect(jobOf(ci, 'coverage')).toContain('group: [unit, integration]')
  expect(jobOf(ci, 'coverage-part')).toContain('part: [1, 2, 3, 4, 5, 6, 7, 8]')
  // Объединение идёт и после упавшей части: иначе отчёт не узнает, чего не хватает.
  expect(jobOf(ci, 'coverage-browser')).toMatch(
    /name: Code coverage \(browser\)\n {4}needs: coverage-part\n {4}if: always\(\)/,
  )
  expect(jobOf(ci, 'quality')).toMatch(
    /coverage,\s+coverage-part,\s+coverage-browser,/,
  )
  expect(jobOf(ci, 'quality')).toContain('QUALITY_BASE:')
  // Сверка покрытия разбирает исходники через TypeScript.
  expect(jobOf(ci, 'quality')).toContain('uses: ./.github/actions/setup')
  expect(jobOf(workflow('prerelease.yml'), 'parity')).toContain('parity.json')
  for (const name of ['ci.yml', 'prerelease.yml', 'perf.yml']) {
    const yaml = workflow(name)
    expect(yaml.lastIndexOf('quality-gate.mjs')).toBeGreaterThan(
      yaml.lastIndexOf('actions/upload-artifact'),
    )
  }
})

it('refuses to merge browser coverage when a part is missing', () => {
  const root = mkdtempSync(join(tmpdir(), 'coverage-parts-'))
  try {
    const blobs = join(root, 'node_modules/.cache/coverage-parts/blobs')
    mkdirSync(blobs, { recursive: true })
    for (const part of [1, 2, 4, 5, 6, 7, 8])
      writeFileSync(join(blobs, 'part-' + part + '.json'), '')
    const merge = spawnSync(
      process.execPath,
      [join(ROOT, 'tools/testing/code-coverage.mjs'), 'browser', 'merge'],
      { cwd: root, encoding: 'utf8' },
    )
    expect(merge.status).toBe(1)
    expect(merge.stderr).toMatch(/Missing coverage parts: \S+part-3\.json\n/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it('compares stable IDs only against complete runs of the same profile', () => {
  const root = mkdtempSync(join(tmpdir(), 'quality-baseline-'))
  try {
    const out = join(root, 'board')
    const raw = join(root, 'raw')
    mkdirSync(raw)
    function collect(run: string, name: string, state: string) {
      writeFileSync(
        join(raw, 'timings-1-unit.json'),
        JSON.stringify({
          reason: state === 'failed' ? 'failed' : 'passed',
          files: [{ key: 'unit:' + run + '.ts', cases: [{ name, state }] }],
        }),
      )
      const child = spawnSync(
        process.execPath,
        ['tools/testing/quality-report.mjs', out, raw],
        {
          cwd: ROOT,
          encoding: 'utf8',
          env: {
            ...process.env,
            GITHUB_STEP_SUMMARY: '',
            GITHUB_RUN_ID: run,
            QUALITY_PROFILE: 'manual',
            QUALITY_JOBS: '{}',
          },
        },
      )
      expect(child.status, child.stderr).toBe(0)
      return JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))
    }
    const first = collect('first', 'A1: old title', 'passed')
    const broken = collect('broken', 'A1: cancelled', 'interrupted')
    expect(broken.summary).toMatchObject({
      complete: false,
      interrupted: 1,
      failed: 0,
    })
    const last = collect('last', 'A1: new title', 'failed')
    expect(last.summary.baseline).toBe('first')
    expect(last.cases[0]).toMatchObject({
      key: first.cases[0].key,
      trend: 'new',
    })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it('counts added line ranges only and ignores deleted ranges in diff coverage', () => {
  const patch = [
    'diff --git a/libs/a/src/a.ts b/libs/a/src/a.ts',
    '+++ b/libs/a/src/a.ts',
    '@@ -4,0 +5,2 @@',
    '@@ -8,3 +10,0 @@',
    '@@ -20 +19 @@',
  ].join('\n')
  const result = spawnSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      "import { changedLines } from './tools/testing/code-metrics.mjs'; " +
        "console.log(JSON.stringify([...changedLines(process.argv[1]).get('libs/a/src/a.ts')]))",
      patch,
    ],
    { cwd: ROOT, encoding: 'utf8' },
  )
  expect(result.status, result.stderr).toBe(0)
  expect(JSON.parse(result.stdout)).toEqual([5, 6, 19])
})

it('names the source file of an invalid coverage counter', () => {
  const root = mkdtempSync(join(tmpdir(), 'quality-counter-'))
  try {
    const file = join(root, 'coverage-final.json')
    const path = 'libs/ui/button/src/Button.tsx'
    const loc = { start: { line: 2, column: 0 }, end: { line: 4, column: 1 } }
    writeFileSync(
      file,
      JSON.stringify({
        file: {
          path: '/repo/' + path,
          statementMap: { 1: loc },
          s: { 1: 33 },
          branchMap: {
            1: { type: 'if', loc, locations: [loc, { start: {}, end: {} }] },
          },
          b: { 1: [46, -13] },
          fnMap: {},
          f: {},
        },
      }),
    )
    const child = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import { codeMetrics } from './tools/testing/code-metrics.mjs'; " +
          'const issues = []; ' +
          "codeMetrics(new Map([['unit', process.argv[1]]]), '', issues); " +
          'console.log(JSON.stringify(issues))',
        file,
      ],
      { cwd: ROOT, encoding: 'utf8' },
    )
    expect(child.status, child.stderr).toBe(0)
    expect(JSON.parse(child.stdout)).toContain(
      'Coverage unit: ' +
        path +
        ': Invalid counter branches if/2:0:4:1/implicit-else/1',
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it('preserves partial evidence and rejects stale artifacts from rerun jobs', () => {
  const root = mkdtempSync(join(tmpdir(), 'quality-ci-'))
  try {
    const out = join(root, 'board')
    const raw = join(root, 'raw')
    const save = (owner: string, file: string, data: unknown) => {
      const dir = join(raw, 'results-ci-' + owner + '-1')
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, file), JSON.stringify(data))
    }
    const result = {
      reason: 'passed',
      files: [{ key: 'unit:a', cases: [{ name: 'A1: old', state: 'passed' }] }],
    }
    save('shard-1', 'timings-1-unit.json', result)
    save('shard-2', 'timings-2-unit.json', result)
    const loc = { start: { line: 2, column: 0 }, end: { line: 2, column: 8 } }
    for (const group of ['unit', 'integration', 'browser']) {
      const id = group === 'unit' ? '1' : '5'
      save('coverage-' + group, 'coverage-final.json', {
        file: {
          path: '/repo/libs/ui/button/src/Button.tsx',
          statementMap: { [id]: loc },
          s: { [id]: group === 'browser' ? 0 : 1 },
          branchMap: { [id]: { type: 'if', loc, locations: [loc, loc] } },
          b: { [id]: group === 'unit' ? [1, 0] : [0, 1] },
          fnMap: {},
          f: {},
        },
      })
    }
    mkdirSync(join(root, 'tmp'))
    writeFileSync(
      join(root, 'tmp/attempt-2.json'),
      JSON.stringify([{ jobs: [{ name: 'Tests (shard 1/8)' }] }]),
    )
    const child = spawnSync(
      process.execPath,
      [join(ROOT, 'tools/testing/quality-report.mjs'), out, raw],
      {
        cwd: root,
        encoding: 'utf8',
        env: {
          ...process.env,
          GITHUB_STEP_SUMMARY: '',
          GITHUB_RUN_ATTEMPT: '2',
          QUALITY_GROUP: 'ci',
          QUALITY_PROFILE: 'ci',
          QUALITY_BASE: '',
        },
      },
    )
    expect(child.status, child.stderr).toBe(0)
    const file = join(out, 'report.json')
    const report = JSON.parse(readFileSync(file, 'utf8'))
    expect(report.summary.complete).toBe(false)
    expect(report.issues).toContainEqual(
      expect.stringContaining('Stale result'),
    )
    expect(report.cases.map((c: { suite: string }) => c.suite)).toEqual([
      'timings-2-unit',
    ])
    expect(report.code.complete).toBe(false)
    expect(report.code.diff).toBeNull()
    expect(report.code.withE2E).toEqual({})
    expect(report.code.combined.total).toMatchObject({
      lines: { covered: 1, total: 1 },
      statements: { covered: 1, total: 1 },
      branches: { covered: 2, total: 2 },
    })
    expect(report.inventory).toHaveLength(55)
    expect(report.inventory).toContainEqual(
      expect.objectContaining({ suite: 'docs', status: 'missing' }),
    )
    expect(report.inventory).toContainEqual(
      expect.objectContaining({ suite: 'header-search', status: 'missing' }),
    )
    expect(existsSync(join(out, 'index.html'))).toBe(true)
    expect(
      spawnSync(process.execPath, [
        join(ROOT, 'tools/testing/quality-gate.mjs'),
        file,
      ]).status,
    ).toBe(1)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it('shares the Nx build cache between CI runs without letting PRs or releases rely on it', () => {
  const nx = JSON.parse(source('nx.json'))
  expect(nx.neverConnectToCloud).toBeUndefined()
  expect(nx.nxCloudAccessToken).toBeUndefined()
  const ci = workflow('ci.yml')
  const steps = ci.split(/\n {6}- /)
  const cached = steps.filter(step => step.includes('NX_CLOUD_ACCESS_TOKEN:'))
  // Only the build steps see the token: the install step runs scripts of dependencies.
  expect(cached).toHaveLength(3)
  for (const job of ['packages', 'docs', 'chromatic'])
    expect(jobOf(ci, job).split('NX_CLOUD_ACCESS_TOKEN:')).toHaveLength(2)
  for (const step of cached) {
    expect(step).toMatch(/nx run @quarelle\/.+:(ci-packages|ci-apps|build-)/)
    // A pull request reads the shared cache. Only a push to master writes to it.
    expect(step).toContain(
      "NX_CLOUD_ACCESS_TOKEN: ${{ github.event_name == 'push' && github.ref == 'refs/heads/master' && secrets.NX_CLOUD_WRITE_TOKEN || secrets.NX_CLOUD_READ_TOKEN }}",
    )
  }
  // A release builds everything from source.
  expect(ci).toMatch(
    /\nenv:\n(?: {2}.*\n)* {2}NX_NO_CLOUD: \$\{\{ inputs\.release && 'true' \|\| 'false' \}\}\n/,
  )
  for (const name of ['docs.yml', 'perf.yml', 'prerelease.yml', 'release.yml'])
    expect(workflow(name)).not.toContain('NX_CLOUD')
})
