import assert from 'node:assert/strict'
import { missingSources } from './test-discovery.mjs'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Use Vitest's collection so Storybook plugin globs and project exclusions apply.
const manifest = new URL(import.meta.resolve('vitest/package.json'))
const cli = fileURLToPath(
  new URL(JSON.parse(readFileSync(manifest, 'utf8')).bin.vitest, manifest),
)
const temp = mkdtempSync(join(tmpdir(), 'quarelle-vitest-'))
function list(root) {
  const output = join(temp, 'files.json')
  execFileSync(
    process.execPath,
    [
      cli,
      'list',
      '--config',
      join(root, 'vitest.config.ts'),
      '--filesOnly',
      '--json=' + output,
    ],
    { stdio: 'inherit' },
  )
  return JSON.parse(readFileSync(output, 'utf8'))
    .map(
      ({ file, projectName }) =>
        relative('.', file).split(sep).join('/') + ' @ ' + projectName,
    )
    .sort()
}

try {
  const all = list('.')
  assert.deepEqual(missingSources(all), [], 'Undiscovered tests or story modes')
  for (const root of [
    'apps/storybook-ui',
    'apps/storybook-grid',
    'tools/storybook',
  ]) {
    const expected = all.filter(
      key =>
        key.startsWith(root + '/') &&
        !key.includes('/__tests__/memory/') &&
        !key.endsWith(' @ touch (chromium)'),
    )
    assert.ok(expected.length, root)
    assert.deepEqual(
      list(root),
      expected,
      'Vitest coverage mismatch in ' + root,
    )
    console.log(root, expected.length, 'file/project pairs')
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
