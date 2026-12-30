// B1 only. Git supplies the range, the container checks its copy and Nx selects tasks.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync } from 'node:fs'
import { isAbsolute, posix } from 'node:path'

function digest(file) {
  assert.ok(
    file &&
      !isAbsolute(file) &&
      !/[\\:\r\n\0]/.test(file) &&
      file.trim() === file &&
      posix.normalize(file) === file &&
      !file.split('/').includes('..'),
    'Unsupported path for nx affected',
  )
  const entry = lstatSync(file, { throwIfNoEntry: false })
  if (!entry) return null
  assert.ok(entry.isFile(), 'Expected a regular source file: ' + file)
  return createHash('sha256').update(readFileSync(file)).digest('hex')
}

const [, , action, revision = 'HEAD'] = process.argv
if (action === 'snapshot') {
  const git = (...args) =>
    execFileSync('git', ['--no-optional-locks', ...args], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
  const commit = ref =>
    git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim()
  const head = commit('HEAD')
  const base = commit(revision)
  git('merge-base', '--is-ancestor', base, head)
  // --no-renames keeps the deletion and the addition, even across project roots.
  const tracked = git('diff', '--name-only', '--no-renames', '-z', base, '--')
  const added = git('ls-files', '--others', '--exclude-standard', '-z')
  const paths = [
    ...new Set((tracked + added).split('\0').filter(Boolean)),
  ].sort()
  const files = Object.fromEntries(paths.map(path => [path, digest(path)]))
  console.log(JSON.stringify({ base, head, files }))
} else if (action === 'check') {
  const { base, head, files } = JSON.parse(
    readFileSync(0, 'utf8').replace(/^\uFEFF/, ''),
  )
  for (const sha of [base, head]) assert.match(sha, /^[a-f0-9]{40}$/)
  const paths = Object.keys(files)
  assert.ok(paths.length, 'Empty change list: keep the full profile')
  for (const file of paths)
    assert.equal(digest(file), files[file], 'Docker snapshot mismatch: ' + file)
  process.stdout.write(paths.join('\n') + '\n')
} else {
  throw Error('Usage: affected.mjs snapshot [base] | affected.mjs check')
}
