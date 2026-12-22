import { getCountries } from 'libphonenumber-js/min'
import { build } from 'vite'
import { gzipSync } from 'node:zlib'
import { resolve, join } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

for (const arg of process.argv.slice(2)) {
  const root = resolve(arg, 'node_modules/@tessera-grid')
  const entry = p => join(root, p, 'dist/index.js').replaceAll('\\', '/')
  const has = p => existsSync(entry(p))
  const phone = has('phone') ? 'phone' : 'ui'
  const external = has('flags')
  const load = p => import(pathToFileURL(entry(p)).href)
  const ui = await load('ui')
  const field = await load(phone)
  assert.ok(field.PhoneField)
  assert.equal(!!ui.PhoneField, phone === 'ui')
  const stats = JSON.parse(readFileSync(join(arg, 'stats.json'), 'utf8'))
  console.log(arg, phone, external)
  if (external) {
    const { countryFlagLoader } = await load('flags')
    field.setFlagLoader(countryFlagLoader)
    for (const iso of ['us', 'gb', 'sg', 'ru'])
      assert.match(await countryFlagLoader(iso)(), /^data:image\/svg/)
    assert.equal(countryFlagLoader('123'), undefined)
  }
  const app = (p, keys) =>
    'import {' + keys + '} from ' + JSON.stringify(entry(p)) + ';'
  const register = external
    ? app(phone, 'setFlagLoader') +
      app('flags', 'countryFlagLoader') +
      'setFlagLoader(countryFlagLoader);'
    : ''
  for (const [name, code, roots, flags] of [
    [
      'button',
      app('ui', 'Button') + 'globalThis.example=Button',
      ['ui'],
      false,
    ],
    [
      'calendar',
      app('ui', 'Calendar') + 'globalThis.example=Calendar',
      ['ui'],
      false,
    ],
    ...(external
      ? [
          [
            'plain',
            app(phone, 'PhoneField') + 'globalThis.example=PhoneField',
            [phone],
            false,
          ],
        ]
      : []),
    [
      'phone',
      register + app(phone, 'PhoneField') + 'globalThis.example=PhoneField',
      [phone, ...(external ? ['flags'] : [])],
      true,
    ],
    [
      'all',
      register +
        'import * as kit from ' +
        JSON.stringify(entry('ui')) +
        ';' +
        app(phone, 'PhoneField') +
        'globalThis.example=[kit,PhoneField]',
      ['ui', phone, ...(external ? ['flags'] : [])],
      true,
    ],
  ]) {
    const allowed = new Set(roots)
    for (const id of allowed) for (const d of stats[id].deps) allowed.add(d)
    const { output } = await build({
      root,
      configFile: false,
      publicDir: false,
      logLevel: 'error',
      plugins: [
        {
          name: 'consumer',
          resolveId(id) {
            if (id === 'consumer') return '\0consumer'
          },
          load(id) {
            if (id === '\0consumer') return code
          },
        },
      ],
      build: {
        write: false,
        reportCompressedSize: false,
        rollupOptions: { input: 'consumer' },
      },
    })
    const chunks = output.filter(x => x.type === 'chunk')
    const initial = new Set(chunks.filter(x => x.isEntry))
    for (const c of initial)
      for (const id of c.imports)
        initial.add(chunks.find(x => x.fileName === id))
    let count = 0
    let legacy = false
    for (const c of chunks)
      for (const id of Object.keys(c.modules)) {
        const file = id.replaceAll('\\', '/')
        const pkg = file.split('/node_modules/@tessera-grid/')[1]?.split('/')[0]
        if (pkg) assert.ok(allowed.has(pkg), pkg)
        if (
          file.includes('country-flag-icons/3x2/') ||
          file.includes('flag-icons/flags/')
        ) {
          legacy ||= file.includes('flag-icons/flags/')
          count++
          assert.ok(!initial.has(c))
        }
      }
    assert.equal(count, flags ? (legacy ? 257 : getCountries().length) : 0)
    const sum = a =>
      [...a].reduce((s, c) => s + gzipSync(c.code ?? c.source).length, 0)
    console.log(
      name,
      sum(initial),
      sum(chunks),
      sum(output.filter(x => x.fileName.endsWith('.css'))),
      count,
    )
  }
}
