import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  openSync,
  closeSync,
  renameSync,
  readdirSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { performance } from 'node:perf_hooks'
const nx = createRequire(import.meta.url).resolve('nx/bin/nx.js')
const [mode, existing, stages = 'cold,hot,restore,widget,theme'] =
  process.argv.slice(2)
const vendors = ['vendors', 'icons', 'classes']
const variants = ['phone', 'flags', 'separate']
if (!['base', 'split', ...vendors, ...variants].includes(mode))
  throw Error('Unknown mode')
mkdirSync('tmp', { recursive: true })
const cwd =
  existing && existing !== 'new'
    ? resolve(existing)
    : mkdtempSync(resolve('tmp/w' + mode + '-'))
if (
  !cwd.startsWith(resolve('tmp/w' + mode + '-')) ||
  !/w(base|vendors|icons|classes|split|phone|flags|separate)-[a-zA-Z0-9]{6}$/.test(
    cwd,
  )
)
  throw Error('Invalid experiment path')
console.log(cwd)
const read = f => readFileSync(join(cwd, f), 'utf8')
if (!existsSync(join(cwd, 'nx.json'))) {
  for (const f of [
    'src',
    'packages',
    'tsconfig.json',
    'nx.json',
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    '.nvmrc',
    'browser-targets.ts',
    'tools/build/build-workspace.mjs',
    'tools/build/field-runtime.mjs',
    'tools/build/browserEntries.ts',
    'tools/build/declarations.ts',
    'LICENSE',
    'THIRD_PARTY_LICENSES.txt',
  ])
    cpSync(f, join(cwd, f), {
      recursive: true,
      filter: path =>
        !/(^|[\\/])(dist|node_modules|stories|__tests__|drag)([\\/]|$)/.test(
          path,
        ),
    })
  writeFileSync(join(cwd, '.gitignore'), 'node_modules\ndist\n.nx\n*.log\n')
  if (variants.includes(mode)) (await import('./phone.mjs')).prepare(cwd, mode)
  if (vendors.includes(mode)) (await import('./vendors.mjs')).prepare(cwd, mode)
  if (mode === 'split') (await import('./split.mjs')).prepare(cwd)
}
cpSync(
  'node_modules/country-flag-icons/3x2',
  join(cwd, 'node_modules/country-flag-icons/3x2'),
  { recursive: true },
)
cpSync('node_modules/.modules.yaml', join(cwd, 'node_modules/.modules.yaml'))
const env = {
  ...process.env,
  NX_WORKSPACE_ROOT: cwd,
  NX_DAEMON: 'false',
  NX_SOCKET_DIR: '.nx/s',
  NX_TASKS_RUNNER_DYNAMIC_OUTPUT: 'false',
  NX_NO_CLOUD: 'true',
  NX_CLOUD: 'false',
}
for (const phase of stages.split(',')) {
  if (phase === 'restore')
    for (const p of readdirSync(join(cwd, 'packages'))) {
      const dist = join(cwd, 'packages', p, 'dist')
      if (existsSync(dist)) {
        mkdirSync(join(cwd, '.nx', 'previous'), { recursive: true })
        renameSync(dist, join(cwd, '.nx', 'previous', p))
      }
    }
  if (phase === 'widget' || phase === 'theme') {
    const f =
      phase === 'widget'
        ? 'src/lib/ui/TextLink/TextLink.module.css'
        : 'src/lib/ui/theme/theme.css'
    writeFileSync(
      join(cwd, f),
      read(f) +
        (phase === 'widget'
          ? '\n.link {letter-spacing: .01em}\n'
          : '\n:root {--qrl-benchmark: 1px}\n'),
    )
  }
  const log = openSync(join(cwd, phase + '.log'), 'w')
  const start = performance.now()
  const proc = spawnSync(
    process.execPath,
    [
      nx,
      'run-many',
      '-t',
      'build',
      '-p',
      '@tessera-grid/core',
      '@tessera-grid/plugins',
      '@tessera-grid/ui',
      ...['phone', 'flags']
        .filter(n => existsSync(join(cwd, 'packages', n)))
        .map(n => '@tessera-grid/' + n),
      '--parallel=3',
      '--output-style=static',
    ],
    { cwd, env, stdio: ['ignore', log, log] },
  )
  closeSync(log)
  const out = read(phase + '.log')
  console.log(
    phase,
    ((performance.now() - start) / 1000).toFixed(2),
    out.match(/Cache:.*|Nx read the output.*/gi),
    out.match(/Run duration:.*/g),
  )
  if (proc.status !== 0) {
    console.error(out.slice(-1400))
    process.exitCode = 1
    break
  }
}
