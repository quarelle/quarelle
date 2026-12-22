// Run after build:packages. Each step adds only the archives needed by the next consumer.
import assert from 'node:assert/strict'
import { build, preview } from 'vite'
import { chromium } from 'playwright'
import { gzipSync } from 'node:zlib'
import {
  readFileSync,
  writeFileSync,
  mkdtempSync,
  mkdirSync,
  rmSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import postcss from 'postcss'

const browser = await chromium.launch()
const root = mkdtempSync(process.cwd() + '/probe-')
try {
  const write = (f, x) => writeFileSync(join(root, f), x)
  write('package.json', '{"type":"module","private":true}')
  write(
    'index.html',
    '<div id="app"></div><script type="module" src="/main.js"></script>',
  )
  for (const [i, names] of [
    ['core-runtime', 'core'],
    ['plugins-runtime', 'plugins'],
    ['ui'],
  ].entries()) {
    for (const name of names) {
      const cwd = join(process.cwd(), 'packages', name)
      const args = ['pack', '--reporter=silent', '--pack-destination', root]
      const cli = process.env.npm_execpath
      execFileSync(
        cli ? process.execPath : 'pnpm',
        cli ? [cli, ...args] : args,
        { cwd, shell: !cli && process.platform === 'win32' },
      )
      const dir = join(root, 'node_modules/@quarelle', name)
      mkdirSync(dir, { recursive: true })
      const { version } = JSON.parse(
        readFileSync(join(cwd, 'package.json'), 'utf8'),
      )
      execFileSync('tar', [
        '-xf',
        join(root, 'quarelle-' + name + '-' + version + '.tgz'),
        '-C',
        dir,
        '--strip-components',
        '1',
      ])
    }
    const ids = ['core', 'plugins', 'ui'].slice(0, i + 1)
    const plugins = ids.includes('plugins')
    const ui = ids.includes('ui')
    const component = `
import {createElement as h} from 'react'
import {DataGrid,useCreateTable} from '@quarelle/core'
${plugins ? "import {columnSorting,rowSelection} from '@quarelle/plugins'" : ''}
${ui ? "import {Button,TextField} from '@quarelle/ui'" : ''}
const data=[{id:'one',name:'Order'},{id:'two',name:'Another'}]
const columns=[{id:'name',accessorKey:'name',header:'Name'}]
function App(){
 const table=useCreateTable({data,columns,enableToolbar:false,plugins:[${plugins ? 'columnSorting(),rowSelection()' : ''}]})
 return h('main',null,h('div',{style:{height:260}},h(DataGrid,{table})),${ui ? "h('section',null,h(Button,null,'Test'),h(TextField,{label:'Probe',value:'Sample',onValueChange(){}}))" : 'null'})
}
`
    if (process.argv.includes('--ssr')) {
      const { auditSsrCss } = await import('./audit-ssr-css.mjs')
      write('app.js', component + '\nexport {App}')
      await auditSsrCss({ root, write, ids, browser })
      continue
    }
    const app = `${component}
import {createRoot} from 'react-dom/client'
createRoot(globalThis.document.querySelector('#app')).render(h(App))
`
    write('main.js', app)
    for (const mode of ['auto', 'rawAuto']) {
      const { output } = await build({
        root,
        configFile: false,
        logLevel: 'error',
        build: {
          cssMinify: !mode.startsWith('raw'),
          outDir: join(root, 'dist'),
        },
      })
      const files = output.filter(x => x.fileName.endsWith('.css'))
      const src = files.map(x => String(x.source)).join('\n')
      const seen = new Set()
      let extra = 0,
        total = 0
      postcss.parse(src).walkRules(rule => {
        if (rule.parent.type === 'rule') return
        let key = rule.toString()
        for (let p = rule.parent; p.type !== 'root'; p = p.parent)
          key = JSON.stringify([p.name, p.params, key])
        if (seen.has(key)) extra += Buffer.byteLength(rule.toString())
        seen.add(key)
        total++
      })
      const report = {
        packages: ids.join('+'),
        mode,
        files: files.length,
        raw: files.reduce((s, f) => s + Buffer.byteLength(f.source), 0),
        gz: files.reduce((s, f) => s + gzipSync(f.source).length, 0),
        theme: src.split('--qrl-comp-popup-results-max-height:').length - 1,
        grid: src.split('--qrl-comp-column-menu-max-height:').length - 1,
        repeated: total - seen.size,
        extra,
        imports: src.includes('@import'),
      }
      assert.equal(report.imports, false)

      assert.equal(report.theme, 1)
      assert.equal(report.grid, 1)
      const first = files.find(f => f.fileName.startsWith('assets/index-'))
      assert.ok(first)
      report.start = [
        Buffer.byteLength(first.source),
        gzipSync(first.source).length,
      ]
      if (mode === 'auto') {
        const server = await preview({
          root,
          configFile: false,
          preview: { host: '127.0.0.1', port: 0 },
        })
        const page = await browser.newPage()
        const errors = []
        page.on('pageerror', e => errors.push(e.message))
        try {
          await page.goto(server.resolvedUrls.local[0])
          await page
            .getByText('Order', { exact: true })
            .first()
            .waitFor({ timeout: 5000 })
          const tokens = await page.evaluate(() => {
            const theme = globalThis.document.querySelector('.data-grid-theme')
            const prop = '--qrl-ref-font-size-12'
            theme.style.setProperty(prop, '21px')
            const read = s =>
              globalThis.document.querySelector(s) &&
              globalThis
                .getComputedStyle(globalThis.document.querySelector(s))
                .getPropertyValue(prop)
            return [
              read('.data-grid__body-row'),
              read('.data-grid__head button'),
              read('section button'),
            ]
          })
          assert.deepEqual(tokens, [
            '21px',
            plugins ? '21px' : null,
            ui ? '.75rem' : null,
          ])
          assert.equal(
            await page.locator('input[type=checkbox]').count(),
            plugins ? 3 : 0,
          )
          const heights = await page.evaluate(() =>
            ['.data-grid__body-row', 'section button', 'section input'].map(
              s =>
                globalThis.document.querySelector(s)?.getBoundingClientRect()
                  .height ?? 0,
            ),
          )
          assert.ok(heights[0] > 0)
          if (ui) assert.ok(heights[1] > 0 && heights[2] > 0)
          assert.deepEqual(errors, [])
          report.heights = heights
        } finally {
          await page.close()
          await server.close()
        }
      }
      console.log(JSON.stringify(report))
    }
  }
} finally {
  await browser.close()
  rmSync(root, { recursive: true, force: true })
}
