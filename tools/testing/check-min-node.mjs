import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const minimum = process.env.QUARELLE_MIN_NODE
assert.ok(minimum, 'Set QUARELLE_MIN_NODE to the Node 22.12.0 executable')
assert.equal(
  execFileSync(minimum, ['--version'], { encoding: 'utf8' }).trim(),
  'v22.12.0',
)
