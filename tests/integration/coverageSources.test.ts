import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'

const FILE = 'libs/ui/panel/src/Panel.ts'
const SOURCE = `import { useEffect } from 'react'
export const load = () => import('./Popup')
export const useStop = (stop: () => void) => {
  useEffect(() => () => stop(), [stop])
}
`
const METRICS = pathToFileURL(resolve('tools/testing/code-metrics.mjs')).href

type Range = [line: number, start: number, end: number]
interface Layer {
  /** Range of a statement and its hits. */
  statements?: [Range, number][]
  /** Ranges of a declaration and a body with hits. */
  functions?: [Range, Range, number][]
}

const at = ([line, start, end]: Range) => ({
  start: { line, column: start },
  end: { line, column: end },
})

const body: [Range, number] = [[4, 2, 39], 1]

const record = (path: string, { statements = [], functions = [] }: Layer) => ({
  path,
  statementMap: { ...statements.map(([range]) => at(range)) },
  s: { ...statements.map(([, hits]) => hits) },
  fnMap: {
    ...functions.map(([decl, loc]) => ({
      name: 'f',
      decl: at(decl),
      loc: at(loc),
    })),
  },
  f: { ...functions.map(([, , hits]) => hits) },
  branchMap: {},
  b: {},
})

/** Merge layers of one file the way the quality report does. */
function merge(
  layers: Record<'unit' | 'integration' | 'browser', Layer>,
  /** One more file that the browser records without any positions. */
  empty?: string,
) {
  const root = mkdtempSync(join(tmpdir(), 'coverage-sources-'))
  try {
    mkdirSync(join(root, 'libs/ui/panel/src'), { recursive: true })
    for (const name of [FILE, empty])
      if (name) writeFileSync(join(root, name), SOURCE)
    const inputs = Object.entries(layers).map(([group, layer]) => {
      const file = join(root, group + '.json')
      const data = [record(join(root, FILE), layer)]
      if (empty)
        data.push(
          record(
            join(root, empty),
            group === 'browser' ? {} : { statements: [body] },
          ),
        )
      writeFileSync(file, JSON.stringify({ ...data }))
      return [group, file]
    })
    const child = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { codeMetrics } from ${JSON.stringify(METRICS)}
        const issues = []
        const code = codeMetrics(new Map(JSON.parse(process.argv[1])), '', issues)
        console.log(JSON.stringify({ issues, total: code.combined.total }))`,
        JSON.stringify(inputs),
      ],
      { cwd: root, encoding: 'utf8' },
    )
    expect(child.status, child.stderr).toBe(0)
    return JSON.parse(child.stdout) as {
      issues: string[]
      total: Record<string, { covered: number; total: number }>
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

it('ignores import lines that only the browser run counts', () => {
  const node = { statements: [body] }
  const { issues, total } = merge({
    unit: node,
    integration: node,
    browser: { statements: [[[1, 9, 18], 1], body] },
  })
  expect(issues).toEqual([])
  expect(total.statements).toEqual({ covered: 1, total: 1 })
  expect(total.lines).toEqual({ covered: 1, total: 1 })
})

it('counts a lazy import once when the browser wraps it', () => {
  const load: [Range, Range, number] = [[2, 20, 25], [2, 26, 43], 0]
  const node: Layer = { statements: [[[2, 26, 43], 0]], functions: [load] }
  const { issues, total } = merge({
    unit: node,
    integration: node,
    browser: {
      statements: [
        [[2, 26, 43], 1],
        [[2, 26, 33], 1],
      ],
      functions: [
        [[2, 20, 25], [2, 26, 43], 1],
        [[2, 26, 33], [2, 26, 43], 0],
      ],
    },
  })
  expect(issues).toEqual([])
  expect(total.functions).toEqual({ covered: 1, total: 1 })
  expect(total.statements).toEqual({ covered: 1, total: 1 })
})

it.each([
  [0, 1],
  [1, 2],
])(
  'keeps a nested function that Node does not list (%i hits)',
  (hits, covered) => {
    const node: Layer = {
      statements: [body],
      functions: [[[4, 2, 24], [4, 2, 30], 1]],
    }
    const { issues, total } = merge({
      unit: node,
      integration: node,
      browser: {
        statements: [body],
        functions: [
          [[4, 2, 13], [4, 2, 30], 1],
          [[4, 2, 19], [4, 24, 30], hits],
        ],
      },
    })
    expect(issues).toEqual([])
    expect(total.functions).toEqual({ covered, total: 2 })
  },
)

it('still rejects a position that is not in the source', () => {
  const node: Layer = { statements: [body] }
  const { issues } = merge({
    unit: node,
    integration: node,
    browser: {
      statements: [body, [[4, 7, 39], 1]],
      functions: [[[4, 3, 9], [4, 9, 30], 1]],
    },
  })
  expect(issues).toEqual([
    `Incompatible Vitest source locations: ${FILE} (functions 1), ${FILE} (statements 1)`,
  ])
})

it('still rejects two functions at one position without a lazy import', () => {
  const inner: [Range, Range, number] = [[4, 2, 19], [4, 24, 30], 1]
  const node: Layer = { statements: [body], functions: [inner] }
  const { issues } = merge({
    unit: node,
    integration: node,
    browser: { statements: [body], functions: [inner, inner] },
  })
  expect(issues).toEqual([
    `Incompatible Vitest source locations: ${FILE} (functions 1)`,
  ])
})

it('accepts an empty browser record only for a worker', () => {
  const node: Layer = { statements: [body] }
  const layers = { unit: node, integration: node, browser: node }
  const worker = merge(layers, 'libs/ui/panel/src/panel.worker.ts')
  expect(worker.issues).toEqual([])
  expect(worker.total.statements).toEqual({ covered: 2, total: 2 })
  const other = 'libs/ui/panel/src/Other.ts'
  expect(merge(layers, other).issues).toEqual([
    `Incompatible Vitest source locations: ${other} (lines 1), ${other} (statements 1)`,
  ])
})
