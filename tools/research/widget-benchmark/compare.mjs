import { build } from 'vite'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { createRequire } from 'node:module'
import ts from 'typescript'
const cases = [
  'columnSorting',
  'columnSortingModel',
  'rowSelection',
  'columnFilteringModel',
  'columnFiltering',
  'cellEditing',
  'Button',
  'Calendar',
  'Select',
  'PhoneField',
  'Combobox',
]
const dash = x => x.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
const api = {}
for (const dir of process.argv.slice(2)) {
  const root = resolve(dir)
  const file = name => resolve(root, name)
  const read = name => JSON.parse(readFileSync(file(name), 'utf8'))
  const stats = read('stats.json')
  const m = existsSync(file('modules.json')) ? read('modules.json') : null
  const prefix = '@tessera-grid/'
  const req = createRequire(file('package.json'))
  console.log(dir)
  const base = stats['core-runtime'] ? 'core-runtime' : 'ui-primitives'
  const trial = !!stats[base] && !!m
  const fine = trial && !!stats.sorting
  for (const n of Object.keys(stats).filter(n =>
    trial
      ? !!read('node_modules/' + prefix + n + '/package.json').exports['.']
      : !m ||
        ['core', 'ui', 'plugins'].includes(n) ||
        n.startsWith('ui-') ||
        n.startsWith('plugin-'),
  )) {
    const obj = req(prefix + n)
    if (['core', 'ui', 'plugins'].includes(n)) {
      const names = Object.keys(obj).sort().join()
      if (api[n] && api[n] !== names) throw Error('API ' + n)
      api[n] = names
    }
  }
  const aliases = new Map()
  if (m)
    for (const [owner, v] of Object.entries(m)) {
      for (const id of v.modules)
        if (/date-fns|react-day-picker/.test(id) && id.endsWith('.js'))
          aliases.set(owner + '/' + v.alias?.[id], id)
    }
  let test = ''
  const report = {}
  for (const c of ['core', 'ui', 'plugins', 'full', 'all', 'trio', ...cases]) {
    const widget = /^[A-Z]/.test(c)
    const target = (widget ? 'ui-' : 'plugin-') + dash(c)
    const n = fine
      ? {
          columnSorting: 'sorting',
          columnSortingModel: 'sorting',
          rowSelection: 'row-selection',
          columnFilteringModel: 'search',
          columnFiltering: 'filters',
          cellEditing: 'editing',
          Button: 'ui-primitives',
          Calendar: 'ui-calendar',
          Select: 'ui-select',
          PhoneField: 'ui-phone',
          Combobox: 'ui-select',
        }[c]
      : trial
        ? widget
          ? 'ui'
          : 'plugins'
        : stats[target]
          ? target
          : widget
            ? c === 'Button' && stats[base]
              ? base
              : 'ui'
            : stats['plugin-basic']
              ? 'plugin-basic'
              : 'plugins'
    const graph = new Set(
      c === 'all'
        ? Object.keys(stats)
        : c === 'full'
          ? ['core', 'plugins', 'ui']
          : c === 'trio'
            ? fine
              ? ['ui-primitives', 'ui-select', 'ui-calendar']
              : stats['ui-button']
                ? ['ui-button', 'ui-select', 'ui-calendar']
                : ['ui']
            : stats[c]
              ? [c]
              : [n],
    )
    for (const x of graph) for (const d of stats[x].deps) graph.add(d)
    const rows = [...graph].map(x => stats[x])
    const modules = m ? [...graph].flatMap(x => m[x].modules) : []
    const dates = m
      ? modules.some(x => /date-fns|react-day-picker/.test(x))
      : graph.has('dates') ||
        graph.has('ui-shared') ||
        graph.has('plugins-runtime')
    const sizes = ['packed', 'bytes', 'files'].map(k =>
      rows.reduce((s, r) => s + r[k], 0),
    )
    const total = [
      rows.length,
      rows.reduce((s, r) => s + r.deps.length, 0),
      ...sizes,
      dates,
    ]
    if (cases.includes(c) || c === 'core') {
      const code =
        (widget
          ? ''
          : "import {DataGrid,useCreateTable} from '@tessera-grid/core';\n") +
        (c === 'core' ? '' : 'import {' + c + "} from '" + prefix + n + "';\n")
      if (c !== 'core')
        test +=
          code
            .split('\n')
            .filter(l => l.includes('{' + c + '}'))
            .join('') + '\n'
      writeFileSync(
        file('app.js'),
        code +
          'globalThis.audit=[' +
          (widget ? '' : 'DataGrid,useCreateTable,') +
          (c === 'core' ? '' : c) +
          ']',
      )
      const res = await build({
        root,
        configFile: false,
        publicDir: false,
        logLevel: 'error',
        build: {
          write: false,
          reportCompressedSize: false,
          rollupOptions: { input: file('app.js') },
        },
      })
      const out = res.output ?? res[0].output
      const sizes = [0, 0]
      let day = false
      for (const a of out) {
        if (a.type === 'chunk') {
          sizes[0] += gzipSync(a.code).length
          for (const id of Object.keys(a.modules)) {
            const [, owner, mod] =
              id
                .replaceAll('\\', '/')
                .match(/@tessera-grid\/([^/]+)\/dist\/(m\d+\.js)$/) ?? []
            const source = owner && m ? aliases.get(owner + '/' + mod) : id
            if (/date-fns|react-day-picker|@tessera-grid\/dates\//.test(source))
              day = true
          }
        } else if (a.fileName.endsWith('.css'))
          sizes[1] += gzipSync(a.source).length
      }
      total.push(...sizes, day)
    }
    console.log(c, ...total)
    report[c] = total
  }
  writeFileSync(file('test.ts'), test)
  const prog = ts.createProgram([file('test.ts')], {
    skipLibCheck: true,
    noEmit: true,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    target: ts.ScriptTarget.ESNext,
  })
  const errors = ts.getPreEmitDiagnostics(prog)
  if (errors.length)
    throw Error(ts.formatDiagnostics(errors, ts.createCompilerHost({})))
  writeFileSync(file('report.json'), JSON.stringify(report))
}
