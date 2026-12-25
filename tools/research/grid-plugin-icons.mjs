// Measure the actual package graph after build:packages (ADR 0459).
import { Buffer } from 'node:buffer'
import console from 'node:console'
import { build } from 'vite'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'

const entry = resolve('icon-audit-entry.js')
async function measure(names) {
  const ui = names.startsWith('ui:')

  const code = ui
    ? 'export {' + names.slice(3) + "} from './packages/ui/dist/index.js';"
    : "export {DataGrid,useCreateTable} from './packages/core/dist/index.js';" +
      (names
        ? 'export {' + names + "} from './packages/plugins/dist/index.js';"
        : '')

  const { output } = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [
      {
        name: 'icon-audit',
        resolveId: id => (id === entry ? id : null),
        load: id => (id === entry ? code : null),
      },
    ],
    build: {
      write: false,
      minify: true,
      rolldownOptions: {
        input: entry,
        external: /^react(-dom)?(\/|$)/,
        preserveEntrySignatures: 'strict',
        output: { format: 'es' },
      },
    },
  })
  const js = output.filter(x => x.type === 'chunk')
  const icons = js
    .flatMap(x => Object.keys(x.modules))
    .filter(x => x.includes('/lucide-react/dist/esm/icons/'))
  assert.equal(
    new Set(icons.map(id => id.split('/icons/').at(-1))).size,
    icons.length,
  )
  const size = xs => xs.reduce((a, x) => a + gzipSync(x.code).length, 0)
  const main = new Set(js.filter(x => x.isEntry).map(x => x.fileName))
  for (const file of main)
    for (const imp of js.find(x => x.fileName === file).imports)
      if (js.some(x => x.fileName === imp)) main.add(imp)
  return [
    js.reduce((a, x) => a + Buffer.byteLength(x.code), 0),
    size(js),
    size(js.filter(x => main.has(x.fileName))),
    icons.length,
    js
      .flatMap(x => Object.keys(x.modules))
      .filter(id => id.endsWith('/createLucideIcon.js')).length,
  ]
}

console.log(
  'JS bytes, gzip, initial gzip, Lucide icon modules, Lucide factories',
)
for (const [label, names] of [
  ['button', 'ui:Button'],
  ['fields', 'ui:Button,Select,DateField'],
  ['base', ''],
  ['sorting', 'columnSorting'],
  ['pagination', 'pagination'],
  ['export', 'dataExport,ExportButton'],
  [
    'mixed',
    'columnSorting,pagination,dataExport,ExportButton,editHistory,HistoryButton',
  ],
])
  console.log(label, await measure(names))
