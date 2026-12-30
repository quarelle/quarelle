import { beforeAll } from 'vitest'
import { verifyRenderer } from './verifyRenderer'

// Vitest isolates test files. Check the actual renderer in this browser context
// even if the standalone renderer test is assigned to a different shard.
beforeAll(verifyRenderer)
