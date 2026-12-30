import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'

it('checks both sides of a rename against the Docker snapshot before planning', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'affected-'))
  try {
    const sha = '1'.repeat(40)
    const digest = createHash('sha256').update('new').digest('hex')
    const files = { 'before.ts': null, 'after.ts': digest }
    const check = (changes: object) =>
      spawnSync(
        process.execPath,
        [resolve('tools/ci-linux/affected.mjs'), 'check'],
        {
          cwd,
          input: JSON.stringify({ base: sha, head: sha, files: changes }),
          encoding: 'utf8',
        },
      )
    expect(check(files).status).not.toBe(0)
    writeFileSync(join(cwd, 'after.ts'), 'new')
    const result = check(files)
    expect(result.status, result.stderr).toBe(0)
    expect(result.stdout.trim().split('\n')).toEqual(['before.ts', 'after.ts'])
    writeFileSync(join(cwd, 'after.ts'), 'stale')
    expect(check(files).status).not.toBe(0)
    writeFileSync(join(cwd, 'before.ts'), 'old')
    expect(check({ 'before.ts': null }).status).not.toBe(0)
    expect(check({ '../unknown': null }).status).not.toBe(0)
    expect(check({}).status).not.toBe(0)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})
