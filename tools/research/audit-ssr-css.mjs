// Optional experiment for audit-consumer-css.mjs --ssr, using tools already in the pnpm store.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { build, preview, version } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const resolveTool = createRequire(import.meta.url).resolve
const tool = id =>
  import(
    pathToFileURL(
      resolveTool(id, { paths: [join(process.cwd(), 'node_modules/.pnpm')] }),
    ).href
  )
const esbuild = await tool('esbuild')
console.log('Tools', version, esbuild.version)
export async function auditSsrCss({ root, write, ids, browser }) {
  const report = { ids }
  write(
    'main.js',
    `import {hydrateRoot} from 'react-dom/client'
import {createElement as h} from 'react'
import {App} from './app.js'
hydrateRoot(globalThis.document.querySelector('#app'),h(App),{onRecoverableError:e=>console.error(e.message)})`,
  )
  write(
    'server.js',
    `import {renderToString} from 'react-dom/server'
import {createElement as h} from 'react'
import {App} from './app.js'
export const markup=renderToString(h(App))`,
  )
  const server = await build({
    configFile: false,
    root,
    logLevel: 'error',
    build: { ssr: join(root, 'server.js'), outDir: 'ssr' },
  })
  report.serverCSS = server.output.filter(f =>
    f.fileName.endsWith('.css'),
  ).length
  const entry = server.output.find(f => f.isEntry)
  report.external = entry.code.includes('@quarelle/core')
  const { markup } = await import(
    pathToFileURL(join(root, 'ssr', entry.fileName)).href + '?' + ids.length
  )
  report.hasServerRow = markup.includes('Order')
  assert.ok(report.external && markup.includes('data-grid__table'))
  assert.equal(report.serverCSS, 0)
  await build({
    configFile: false,
    root,
    logLevel: 'error',
    build: { manifest: true },
  })
  const dist = join(root, 'dist')
  const manifest = JSON.parse(
    readFileSync(join(dist, '.vite/manifest.json'), 'utf8'),
  )
  const css = manifest['index.html'].css
  assert.ok(css?.length)
  const doc = links =>
    '<html><head>' +
    links.map(x => '<link rel="stylesheet" href="/' + x + '">').join('') +
    '</head><body><div id="app">' +
    markup +
    '</div></body></html>'
  const save = (f, s) => writeFileSync(join(dist, f), s)
  save('bare.html', doc([]))
  save('initial.html', doc(css))
  save(
    'hydrated.html',
    readFileSync(join(dist, 'index.html'), 'utf8').replace(
      '<div id="app"></div>',
      () => '<div id="app">' + markup + '</div>',
    ),
  )
  const result = await esbuild.build({
    absWorkingDir: root,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    minify: true,
    metafile: true,
    logLevel: 'silent',
    outdir: 'dist/es',
    entryPoints: ['main.js'],
  })
  const { cssBundle } = result.metafile.outputs['dist/es/main.js']
  const es = readFileSync(join(root, cssBundle), 'utf8')
  report.esBundle = cssBundle
  assert.equal(es.split('--qrl-comp-popup-results-max-height:').length - 1, 1)
  save(
    'es.html',
    doc([cssBundle.slice(5)]).replace(
      '</body>',
      '<script type="module" src="/es/main.js"></script></body>',
    ),
  )
  const host = await preview({
    root,
    configFile: false,
    preview: { host: '127.0.0.1', port: 0 },
  })
  try {
    for (const name of ['bare', 'initial', 'hydrated', 'es']) {
      const interactive = ['hydrated', 'es'].includes(name)
      const page = await browser.newPage({ javaScriptEnabled: interactive })
      const errs = []
      page.on('pageerror', e => errs.push(e.message))
      page.on('console', m => {
        if (m.type() === 'error') errs.push(m.text())
      })
      try {
        await page.goto(host.resolvedUrls.local[0] + name + '.html')
        if (interactive)
          await page
            .getByText('Order', { exact: true })
            .first()
            .waitFor({ timeout: 4000 })
        report[name] = await page.evaluate(() => {
          const style = s =>
            globalThis.document.querySelector(s) &&
            globalThis.getComputedStyle(globalThis.document.querySelector(s))
          return [
            style('.data-grid__table')?.display,
            style('.data-grid-theme')?.getPropertyValue(
              '--qrl-ref-font-size-12',
            ),
            style('.data-grid__body-row')?.height,
            style('section button')?.height,
            style('section input')?.height,
          ]
        })
        const [layout, token, row, button, input] = report[name]
        assert.deepEqual(errs, [], name)
        if (name === 'bare') assert.equal(token, '')
        else {
          assert.equal(layout, 'grid', name)
          assert.equal(token, '.75rem', name)
          if (interactive) assert.equal(row, '50px', name)
          if (ids.includes('ui'))
            assert.deepEqual([button, input], ['32px', '30px'], name)
        }
      } finally {
        await page.close()
      }
    }
  } finally {
    await host.close()
  }
  console.log(JSON.stringify(report))
}
