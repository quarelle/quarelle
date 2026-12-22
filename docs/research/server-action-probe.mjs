// Изолированный опыт на ESM после npm run build. Запуск из корня на Node 25.
// Подмена действует только в памяти этого процесса и в сборках Vite с write: false.
import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { Buffer } from 'node:buffer'
import console from 'node:console'
import { setImmediate } from 'node:timers'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { build } from 'vite'

const path = name => resolve('dist', name).replaceAll('\\', '/')
const target = path('lib/core/features.js')
const feature = path('lib/core/serverActions/serverActionFeature.js')
const collect = (entries, base) => {
  const seen = new Map()
  for (const entry of entries) {
    for (const dep of entry.uses ?? []) {
      if (seen.has(dep.id)) {
        if (seen.get(dep.id) !== dep) throw Error(dep.id)
        continue
      }
      seen.set(dep.id, dep)
      for (const [key, value] of Object.entries(dep.features)) {
        if (
          key in base ||
          entries.some(e => Object.hasOwn(e.features ?? {}, key))
        )
          throw Error(key)
        base[key] = value
      }
    }
  }
}
function patch(code, mode) {
  const removed = code.replace(/^\s*serverActionFeature:\s*\w+,/m, '')
  assert.notEqual(removed, code, 'Изменилась сборка features')
  if (mode === 'direct') return removed
  const injected = removed.replace(
    /for \(let (\w+) of (\w+\(\w+\)\.entries)\) Object.assign\((\w+), \1.features\);/,
    'const owners=$2;(' +
      collect.toString() +
      ')(owners,$3);for(let $1 of owners) Object.assign($3,$1.features);',
  )
  assert.notEqual(injected, removed, 'Изменилась сборка плагинов')
  return injected
}
const variant = process.argv[2]
if (!variant) {
  for (const mode of ['base', 'direct', 'uses'])
    execFileSync(process.execPath, [process.argv[1], mode], {
      stdio: 'inherit',
    })
} else {
  assert.ok(['base', 'direct', 'uses'].includes(variant))
  const hook = registerHooks({
    load(url, ctx, next) {
      const out = next(url, ctx)
      return variant !== 'base' && url === pathToFileURL(target).href
        ? { ...out, source: patch(Buffer.from(out.source).toString(), variant) }
        : out
    },
  })
  const load = name => import(pathToFileURL(path(name)).href)
  const { useCreateTable, DataGrid } = await load('index.js')
  const {
    columnSorting,
    columnFiltering,
    columnSortingModel,
    cellEditing,
    serverRowModel,
  } = await load('plugins.js')
  const { serverActionFeature } = await load(
    'lib/core/serverActions/serverActionFeature.js',
  )
  const {
    runServerAction,
    readServerAction,
    writeServerAction,
    abortServerActions,
    dismissServerActionError,
  } = await load('lib/core/serverActions/index.js')
  hook.deregister()
  let registrations = 0
  const dep = {
    id: 'server-actions',
    features: {
      serverActionFeature: {
        ...serverActionFeature,
        constructTableAPIs(t) {
          registrations++
          return serverActionFeature.constructTableAPIs(t)
        },
      },
    },
  }
  const withDep = entry =>
    variant === 'direct'
      ? { ...entry, features: { ...entry.features, ...dep.features } }
      : { ...entry, uses: [dep] }
  function mount(plugins, dataMode = 'server') {
    let table
    function Host() {
      table = useCreateTable({
        data: [{ id: 'a', color: 'red' }],
        columns: [{ accessorKey: 'color' }],
        plugins,
        dataMode,
      })
      return createElement(DataGrid, { table })
    }
    renderToString(createElement(Host))
    return table
  }
  const bare = mount([])
  if (variant === 'base') {
    assert.equal(typeof bare.setServerAction, 'function')
    bare.setServerAction({ loadingRows: { kind: 'paste', since: 1 } })
    assert.equal(readServerAction(bare).loadingRows.kind, 'paste')
    console.log('base: setServerAction OK')
  } else {
    assert.equal(bare.setServerAction, undefined)
    assert.equal('serverAction' in bare.store.get(), false)
    assert.equal(registrations, 0)
    const sorting = () => withDep(columnSorting())
    const filtering = () => withDep(columnFiltering())
    for (const plugins of [
      [sorting()],
      [filtering()],
      [withDep(columnSorting({ enabled: false }))],
      [withDep(columnSortingModel())],
      [sorting(), filtering()],
      [filtering(), sorting()],
    ]) {
      const before = registrations
      const t = mount(plugins)
      assert.equal(registrations, before + 1)
      assert.equal(typeof t.setServerAction, 'function')
      assert.ok(t.atoms.serverAction)
    }
    assert.throws(
      () => collect([{ uses: [dep] }, { uses: [{ ...dep }] }], {}),
      /server-actions/,
    )
    assert.throws(
      () => collect([{ uses: [dep] }], { serverActionFeature }),
      /serverActionFeature/,
    )
    function request(table, kind) {
      const pending = Promise.withResolvers()
      runServerAction(
        table,
        kind,
        () => {},
        ({ signal }) => {
          pending.signal = signal
          return pending.promise
        },
      )
      return pending
    }
    const tick = () => new Promise(resolve => setImmediate(resolve))
    const source = mount(
      [
        sorting(),
        serverRowModel({ getRows: async () => ({ rows: [], rowCount: 0 }) }),
      ],
      'client',
    )
    assert.equal(typeof source.getRowSource().whenLoaded, 'function')
    const loadRequest = request(source, 'sorting')
    assert.equal(readServerAction(source).pending.kind, 'sorting')
    abortServerActions(source.store)
    assert.ok(loadRequest.signal.aborted)
    loadRequest.resolve()
    const missing = mount([columnSorting()])
    const missingRequest = request(missing, 'sorting')
    assert.equal(readServerAction(missing).pending, undefined)
    missingRequest.resolve()
    await tick()
    const a = mount([sorting(), filtering()])
    const b = mount([sorting()])
    const old = request(a, 'sorting')
    const other = request(b, 'sorting')
    const current = request(a, 'filtering')
    assert.ok(old.signal.aborted)
    assert.equal(other.signal.aborted, false)
    old.reject(Error('late'))
    await tick()
    assert.equal(readServerAction(a).pending.kind, 'filtering')
    assert.equal(readServerAction(b).pending.kind, 'sorting')
    current.reject(Error('failed'))
    await tick()
    assert.equal(readServerAction(a).failed.kind, 'filtering')
    assert.equal(typeof readServerAction(a).failed.retry, 'function')
    dismissServerActionError(a)
    assert.equal(readServerAction(a).failed, undefined)
    abortServerActions(b.store)
    assert.ok(other.signal.aborted)
    other.resolve()
    const mixed = mount([sorting(), filtering()], { sorting: 'server' })
    request(mixed, 'filtering').resolve()
    assert.equal(readServerAction(mixed).pending, undefined)
    const success = request(mixed, 'sorting')
    assert.equal(readServerAction(mixed).pending.kind, 'sorting')
    success.resolve()
    await tick()
    assert.equal(readServerAction(mixed).pending, undefined)
    const client = mount([withDep(cellEditing())], 'client')
    writeServerAction(client, () => ({
      loadingRows: { kind: 'paste', since: 1 },
    }))
    writeServerAction(client, () => ({}))
    assert.equal(readServerAction(client).loadingRows.kind, 'paste')
    console.log(
      variant,
      'SSR, registration, server source, isolation, abort, stale reply, failure, mixed mode, loadingRows OK',
    )
  }
}
if (!variant) {
  // Во всех вариантах сохраняем одни и те же внешние зависимости и входы.
  for (const names of [
    [],
    ['columnSorting'],
    ['columnSorting', 'columnFiltering'],
  ]) {
    for (const mode of ['base', 'direct', 'uses']) {
      const entry = path('experiment.js')
      let applied = false
      const src = [
        'import {DataGrid,useCreateTable} from ' +
          JSON.stringify(path('index.js')),
        names.length
          ? 'import {' +
            names.join(',') +
            '} from ' +
            JSON.stringify(path('plugins.js'))
          : '',
        names.length && mode !== 'base'
          ? 'import {serverActionFeature} from ' +
            JSON.stringify(feature) +
            ';const dep={id:"server-actions",features:{serverActionFeature}}'
          : '',
        !names.length
          ? 'console.log(DataGrid,useCreateTable)'
          : 'console.log(DataGrid,useCreateTable,[' +
            names
              .map(n =>
                mode === 'base'
                  ? n + '()'
                  : mode === 'direct'
                    ? '((p)=>({...p,features:{...p.features,...dep.features}}))(' +
                      n +
                      '())'
                    : '({...' + n + '(),uses:[dep]})',
              )
              .join(',') +
            '])',
      ].join('\n')
      const result = await build({
        configFile: false,
        logLevel: 'silent',
        plugins: [
          {
            name: 'experiment',
            resolveId(id) {
              if (id.replaceAll('\\', '/') === entry) return id
            },
            load(id) {
              if (id.replaceAll('\\', '/') === entry) return src
            },
            transform(code, id) {
              if (id.replaceAll('\\', '/') === target) {
                applied = true
                if (mode !== 'base') return patch(code, mode)
              }
            },
          },
        ],
        build: {
          write: false,
          minify: true,
          lib: { entry, formats: ['es'], fileName: 'dataGrid' },
          rollupOptions: {
            external: [
              /^react(\/|$)/,
              /^react-dom(\/|$)/,
              /^@tanstack\//,
              /^@dnd-kit\//,
            ],
          },
        },
      })
      assert.ok(applied)
      const chunks = [result]
        .flat()
        .flatMap(o => o.output)
        .filter(c => c.type === 'chunk')
      const modules = chunks
        .flatMap(c => Object.entries(c.modules))
        .filter(([id]) => id.includes('/serverActions/'))
      const retained = chunks.some(c =>
        c.code.includes('table_setServerAction'),
      )
      assert.equal(retained, mode === 'base' || names.length > 0)
      console.log(
        names.length,
        mode,
        chunks.reduce((sum, c) => sum + gzipSync(c.code).length, 0),
        modules
          .map(([id, m]) => id.split('/').pop() + '=' + m.renderedLength)
          .join(' '),
      )
    }
  }
}
