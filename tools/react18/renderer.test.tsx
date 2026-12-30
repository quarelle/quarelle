import { test } from 'vitest'
import { verifyRenderer } from './verifyRenderer'

test(
  'React 18 commits through the requested root on mount, update and teardown',
  verifyRenderer,
)
