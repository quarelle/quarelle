import { relative } from 'node:path'
import { expect } from 'vitest'

// These existing integrations keep their identities until the reviewed migration.
const legacyDom = new Set([
  'tests/integration/infiniteScroll.test.tsx',
  'tests/integration/rowNesting.test.ts',
  'tests/integration/rowPinningActions.test.ts',
])
const { testPath, environment } = expect.getState()
if (!testPath) throw Error('Missing test path for environment check')
const file = relative(process.cwd(), testPath).replaceAll('\\', '/')
const dom = /\.dom\.test\.tsx?$/.test(file) || legacyDom.has(file)
const required = dom ? 'happy-dom' : 'node'
if (environment !== required)
  throw Error(
    file + ' requires ' + required + ', Vitest selected ' + environment,
  )
