// ADR 0256. Public package first, then the same scenarios with separate source entries.
import { publicEntries } from '../../tools/build/publicEntries.ts'
import { packageNames } from '../../tools/workspace/workspacePackages.ts'
import assert from 'node:assert/strict'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import { build, preview } from 'vite'
import { buildContextFixture, checkContexts } from './check-ui-contexts.mjs'

for (const split of [false, true]) {
  const mode = split ? 'source' : 'package'
  const root = mkdtempSync(resolve('.styles-'))
  const output = join(root, 'dist')
  const config = {
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    ...(split && { resolve: { alias: publicEntries } }),
  }
  const write = (file, content) => writeFileSync(join(root, file), content)
  const html = file => readFileSync(join(output, file, 'index.html'), 'utf8')
  async function bundle(name, source, markup = '') {
    const dir = join(root, name)
    mkdirSync(dir)
    write(
      name + '/index.html',
      `<!doctype html><button id="outside">Host</button><main id="${name}">${markup}</main><script type="module" src="./app.jsx"></script>`,
    )
    write(name + '/app.jsx', "import React from 'react'\n" + source)
    await build({
      ...config,
      root: dir,
      base: '/' + name + '/',
      build: { outDir: join(output, name) },
    })
  }

  let server, browser
  try {
    write('package.json', JSON.stringify({ private: true, type: 'module' }))
    write(
      'server.mjs',
      `
    import React from 'react'
    import { renderToString } from 'react-dom/server'
    import { Bubble } from '@quarelle/ui'
    import { DataGrid } from '@quarelle/core'
    export default DataGrid && renderToString(React.createElement(Bubble,{id:'count'},'42'))
  `,
    )
    let entry = join(root, 'server.mjs')
    if (!split) {
      const require = createRequire(entry)
      for (const name of packageNames) {
        const dest = join(root, 'node_modules/@quarelle', name)
        mkdirSync(dest, { recursive: true })
        for (const file of ['package.json', 'dist'])
          cpSync(join('packages', name, file), join(dest, file), {
            recursive: true,
          })
        assert.throws(
          () => require.resolve('@quarelle/' + name + '/style.css'),
          {
            code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
          },
        )
      }
      assert.ok(
        require('@quarelle/core').DataGrid && require('@quarelle/ui').Bubble,
      )
    } else {
      const outDir = join(root, 'ssr')
      await build({
        ...config,
        root,
        build: {
          ssr: entry,
          outDir,
          rolldownOptions: { output: { entryFileNames: 'server.mjs' } },
        },
      })
      entry = join(outDir, 'server.mjs')
    }
    const { default: markup } = await import(pathToFileURL(entry).href)
    await bundle(
      'ui',
      `
    import { createRoot, hydrateRoot } from 'react-dom/client'
    import { Bubble, Button, UiPortalProvider } from '@quarelle/ui'
    const root = document.querySelector('#ui')
    const original = root.firstChild
    hydrateRoot(root, <Bubble id="count" ref={el=>{ if(el) el.dataset.hydrated=String(el===original) }}>42</Bubble>,{onRecoverableError(e){throw e}})
    function controls(host) {
      const mount = host.appendChild(document.createElement('div'))
      const portal = host.appendChild(document.createElement('aside'))
      createRoot(mount).render(<UiPortalProvider value={portal}><Button tooltip="Details">Open</Button></UiPortalProvider>)
    }
    const area = document.body.appendChild(document.createElement('section'))
    area.className='dark'
    controls(area)
    const shadow=document.body.appendChild(document.createElement('article')).attachShadow({mode:'open'})
    shadow.append(document.querySelector('link[rel=stylesheet][href*="/ui/"]').cloneNode())
    controls(shadow)
  `,
      markup,
    )
    // UIKB34. Build the internal entry without the package stylesheet or Storybook.
    await bundle(
      'kit',
      `
    import {createRoot} from 'react-dom/client'
    import {Button, Popover, UiPortalProvider} from '../../packages/ui/src/index.ts'
    const portal=document.body.appendChild(document.createElement('aside'))
    document.body.className='dark'
    createRoot(document.querySelector('#kit')).render(
      <UiPortalProvider value={portal}>
        <Button tooltip="Details">Open</Button>
        <Popover>
          <Popover.Trigger><Button>Panel</Button></Popover.Trigger>
          <Popover.Content label="Panel"><Button>Inside</Button></Popover.Content>
        </Popover>
      </UiPortalProvider>
    )
  `,
      '',
    )
    write(
      'table.jsx',
      `
    import React from 'react'
    import { useCreateTable, DataGrid } from '@quarelle/core'
    import { columnSorting, headerActionMenu } from '@quarelle/plugins'
    const data=[{id:'one',name:'Order'}]
    const columns=[{id:'name',header:'Name',accessorKey:'name'}]
    export default function Table({mode}) {
      const host=React.useRef(null)
      const table=useCreateTable({data,columns,getRowId:row=>row.id,enableToolbar:false,plugins:[columnSorting(),headerActionMenu({mode:'always'})]})
      return <div style={{height:220}}><DataGrid table={table} colorMode={mode} portalContainer={host}/><aside ref={host} data-owner={mode}/></div>
    }
  `,
    )
    await bundle(
      'grid',
      `
    import {createRoot} from 'react-dom/client'
    import Table from '../table'
    createRoot(document.querySelector('#grid')).render(<Table mode="light"/>)
  `,
    )
    await bundle(
      'mixed',
      `
    import {createRoot} from 'react-dom/client'
    import {Button,Popover,UiPortalProvider} from '@quarelle/ui'
    const panel=document.body.appendChild(document.createElement('aside'))
    panel.className='dark'
    createRoot(panel).render(
      <UiPortalProvider value={panel}>
        <div style={{position:'fixed',top:0,right:0}}>
          <Popover open onOpenChange={()=>{}}>
            <Popover.Trigger><Button>Tools</Button></Popover.Trigger>
            <Popover.Content label="Tools"><Button tooltip="Keep this panel open">Keep open</Button></Popover.Content>
          </Popover>
        </div>
      </UiPortalProvider>
    )
    const Table=React.lazy(()=>import('../table'))
    function Routes(){
      const [show,set]=React.useState(false)
      return <><Button onClick={()=>set(!show)}>Route</Button>
      {show && <React.Suspense fallback={null}><Table mode="light"/><Table mode="dark"/></React.Suspense>}</>
    }
    createRoot(document.querySelector('#mixed')).render(<Routes/>)
  `,
    )
    // ADR 0410. The entry and lazy routes use the same package specifier.
    write(
      'first.jsx',
      `
      import React from 'react'
      import { Button } from '@quarelle/ui'
      export default ({next}) => <Button onClick={next}>Next</Button>
    `,
    )
    write(
      'second.jsx',
      `
      import React from 'react'
      import { TextField } from '@quarelle/ui'
      export default () => <TextField label="Name" value="Ada" readOnly />
    `,
    )
    await bundle(
      'lazy',
      `
      import { createRoot } from 'react-dom/client'
      import { UiLocaleProvider } from '@quarelle/ui'
      import { useCreateTable } from '@quarelle/core'
      globalThis.probe = useCreateTable
      const First=React.lazy(()=>import('../first'))
      const Second=React.lazy(()=>import('../second'))
      function App(){
        const [step,set]=React.useState(0)
        return <UiLocaleProvider lang="en"><React.Suspense fallback={null}>
          {step===0 ? <button onClick={()=>set(1)}>Start</button> : <First next={()=>set(2)}/>}
          {step===2 && <Second/>}
        </React.Suspense></UiLocaleProvider>
      }
      createRoot(document.querySelector('#lazy')).render(<App/>)
    `,
    )
    await buildContextFixture(write, bundle)
    const combined = (first, second) =>
      html(first) +
      html(second).replace(/<!doctype html>|<button.*?<\/button>/gi, '') +
      '<iframe src="/ui/"></iframe>'
    write('dist/index.html', combined('ui', 'grid'))
    write('dist/reverse.html', combined('grid', 'ui'))
    server = await preview({
      ...config,
      root,
      preview: { host: '127.0.0.1', port: 0 },
    })
    browser = await chromium.launch()
    const page = await browser.newPage({
      baseURL: server.resolvedUrls.local[0],
    })
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', e => {
      console.error(e)
      errors.push(e.message)
    })
    const scheme = async (locator, expected) => {
      await locator.waitFor({ state: 'visible' })
      assert.equal(
        await locator.evaluate(el =>
          globalThis
            .getComputedStyle(el)
            .getPropertyValue('--qrl-sys-scheme')
            .trim(),
        ),
        expected,
      )
    }
    // Count linked CSS in the main document only. Gzip is per asset, not a transfer measurement.
    // The results limit is declared exactly once in the shared base theme.
    const stats = async () => {
      const urls = await page.evaluate(() =>
        Array.from(globalThis.document.styleSheets, sheet => sheet.href).filter(
          Boolean,
        ),
      )
      const files = urls.map(url =>
        readFileSync(join(output, new URL(url).pathname)),
      )
      return {
        sheets: files.length,
        grid: files.some(file => file.includes('--qrl-comp-row-height:')),
        bytes: files.reduce((n, f) => n + f.length, 0),
        gzip: files.reduce((n, f) => n + gzipSync(f).length, 0),
        themes: files.reduce(
          (n, f) =>
            n +
            (f.toString().match(/--qrl-comp-popup-results-max-height\s*:/g)
              ?.length ?? 0),
          0,
        ),
      }
    }
    const snapshot = locator =>
      locator.evaluate(el => {
        const css = globalThis.getComputedStyle(el)
        return [
          el.offsetHeight,
          css.color,
          css.backgroundColor,
          css.getPropertyValue('--qrl-sys-scheme'),
          css.getPropertyValue('--qrl-comp-control-error-color'),
        ]
      })
    await page.goto('/lazy/')
    const lazy = page.locator('#lazy')
    await lazy.getByText('Start').waitFor()
    assert.equal(
      (await stats()).sheets,
      0,
      'Provider and table hook must not load CSS',
    )
    await page.addStyleTag({
      content:
        '#lazy [data-qrl-ui] { --qrl-comp-button-size: var(--qrl-comp-field-height) }',
    })
    await lazy.getByText('Start').click()
    const first = lazy.getByRole('button', { name: 'Next' })
    await first.waitFor()
    const firstSheet = await stats()
    assert.equal(firstSheet.themes, 1)
    assert.equal(firstSheet.grid, false)
    assert.equal(await first.evaluate(el => el.offsetHeight), 32)
    await first.click()
    await lazy.locator('input').waitFor()
    const secondSheet = await stats()
    assert.equal(secondSheet.themes, 1)
    assert.equal(secondSheet.grid, false)
    assert.ok(secondSheet.bytes > firstSheet.bytes)
    console.log(mode, { firstSheet, secondSheet })
    assert.equal(await first.evaluate(el => el.offsetHeight), 32)
    await page.goto('/kit/')
    const standalone = page.getByRole('button', { name: 'Open' })
    await scheme(standalone, 'dark')
    const kitHeight = await standalone.evaluate(el => el.offsetHeight)
    assert.equal(kitHeight, 32)
    assert.equal(
      await standalone.evaluate(el =>
        globalThis
          .getComputedStyle(el)
          .getPropertyValue('--qrl-comp-row-height'),
      ),
      '',
    )
    // UIKB36. A grid selector must not affect a standalone portal.
    await page.addStyleTag({
      content:
        'aside .qrl-theme { --qrl-comp-button-size: 41px; --qrl-comp-z-index-popup: 2200; --qrl-comp-z-index-tooltip: 2201 } aside .data-grid-theme { --qrl-comp-button-size: 55px }',
    })
    const checkPortal = async (selector, layer) => {
      const surface = page.locator('aside .qrl-theme' + selector)
      await scheme(surface, 'dark')
      assert.equal(
        await surface.evaluate(el => el.closest('.data-grid-theme') === null),
        true,
      )
      assert.equal(
        await surface.evaluate(
          el =>
            globalThis.getComputedStyle(el.parentElement.closest('.qrl-theme'))
              .zIndex,
        ),
        layer,
      )
    }
    await standalone.hover()
    await checkPortal('[data-tooltip-popup]', '2201')
    await page.getByRole('button', { name: 'Panel' }).click()
    await checkPortal('[data-popup-surface]', '2200')
    assert.equal(
      await page
        .getByRole('button', { name: 'Inside' })
        .evaluate(el => el.offsetHeight),
      41,
    )
    await page.evaluate(() => globalThis.document.body.classList.remove('dark'))
    await scheme(page.locator('aside [data-popup-surface]'), 'light')
    await page.goto('/grid/')
    await scheme(
      page.locator('[data-qrl-grid]:not([data-qrl-grid-pending])').first(),
      'light',
    )
    const grid = await stats()
    assert.ok(grid.grid)
    await page.goto('/mixed/')
    const route = page.getByText('Route', { exact: true })
    await scheme(route, 'light')
    const before = await stats()
    const probe = page.getByRole('button', { name: 'Keep open' })
    await scheme(probe, 'dark')
    const original = await snapshot(probe)
    assert.equal(original[0], 32)
    assert.equal(before.themes, 1)
    assert.equal(before.grid, false)
    let loaded
    for (let i = 0; i < 2; i++) {
      await route.click()
      await scheme(
        page.locator('[data-qrl-grid]:not([data-qrl-grid-pending])').nth(0),
        'light',
      )
      await scheme(
        page.locator('[data-qrl-grid]:not([data-qrl-grid-pending])').nth(1),
        'dark',
      )
      if (i === 0) {
        const trigger = page
          .locator('[data-qrl-grid]')
          .nth(1)
          .locator('.data-grid__head-cell [aria-haspopup="menu"]')
          .first()
        await trigger.press('Enter')
        await scheme(
          page.locator(
            '[data-owner=dark] .qrl-theme.data-grid-theme[role=menu]',
          ),
          'dark',
        )
        await page.keyboard.press('Escape')
        await page.locator('[role=menu]').waitFor({ state: 'detached' })
        await trigger.press('ControlOrMeta+Slash')
        await scheme(
          page.locator('[data-owner=dark] [data-testid=keyboard-shortcuts]'),
          'dark',
        )
        await page.keyboard.press('Escape')
        // Include the lazy tooltip before comparing repeat visits. Keyboard
        // navigation alone may or may not have loaded it by this point.
        await probe.hover()
        await page
          .getByText('Keep this panel open', { exact: true })
          .first()
          .waitFor()
        await route.hover()
        await probe.evaluate(el =>
          Promise.allSettled(el.getAnimations().map(a => a.finished)),
        )
      }
      const current = await stats()
      assert.equal(current.themes, 1)
      assert.ok(current.grid)
      if (i === 0) loaded = current
      else assert.deepEqual(current, loaded)
      assert.deepEqual(await snapshot(probe), original)
      await route.click()
      await page
        .locator('[data-qrl-grid]')
        .first()
        .waitFor({ state: 'detached' })
      assert.deepEqual(await snapshot(probe), original)
    }
    await page.goto('/ui/')
    await scheme(page.locator('#count[data-hydrated=true]'), 'light')
    const ui = await stats()
    assert.equal(ui.themes, 1)
    assert.equal(ui.grid, false)
    assert.ok(loaded.bytes > before.bytes)
    assert.equal(
      await page
        .locator('#count')
        .evaluate(el =>
          globalThis
            .getComputedStyle(el)
            .getPropertyValue('--qrl-comp-row-height'),
        ),
      '',
    )
    assert.equal(
      await page.locator('#count').evaluate(el => el.offsetHeight),
      15,
    )
    assert.equal(
      await page
        .locator('#outside')
        .evaluate(el =>
          globalThis.getComputedStyle(el).getPropertyValue('--qrl-sys-scheme'),
        ),
      '',
    )
    assert.equal(
      await page.locator('section button').evaluate(el => el.offsetHeight),
      kitHeight,
    )
    await page.addStyleTag({
      content:
        'section [data-qrl-ui], section .data-grid-theme { --qrl-comp-button-size: 47px }',
    })
    const button = page.locator('section button')
    await scheme(button, 'dark')
    assert.equal(await button.evaluate(el => el.offsetHeight), 47)
    await button.hover()
    await scheme(page.locator('section aside [data-tooltip-popup]'), 'dark')
    await page.locator('#outside').hover()
    await page.locator('article button').hover()
    await scheme(page.locator('article aside [data-tooltip-popup]'), 'light')
    let independent
    for (const url of ['/', '/reverse.html']) {
      await page.goto(url)
      await scheme(
        page
          .locator('#grid [data-qrl-grid]:not([data-qrl-grid-pending])')
          .first(),
        'light',
      )
      await scheme(page.locator('#ui #count[data-hydrated=true]'), 'light')
      await scheme(page.locator('section button'), 'dark')
      assert.equal(
        await page.locator('section button').evaluate(el => el.offsetHeight),
        kitHeight,
      )
      await scheme(
        page.frameLocator('iframe').locator('#count[data-hydrated=true]'),
        'light',
      )
      await scheme(
        page.frameLocator('iframe').locator('section button'),
        'dark',
      )
      await page.frameLocator('iframe').locator('section button').hover()
      await scheme(
        page
          .frameLocator('iframe')
          .locator('section aside [data-tooltip-popup]'),
        'dark',
      )
      const both = await stats()
      if (independent) assert.deepEqual(both, independent)
      else independent = both
    }
    console.log(mode, { ui, grid, before, loaded, independent })
    await checkContexts(page)
    assert.deepEqual(errors, [])
    console.log('ADR 0256 S1–S10, UIKB2, UIKB34, UIKB36 and UIKB37 OK')
  } finally {
    await browser?.close()
    await server?.close()
    rmSync(root, { recursive: true, force: true })
  }
}
