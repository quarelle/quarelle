// Run against the unpacked control from pack.mjs. Use only tools already installed.
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  statSync,
} from 'node:fs'
import { join, resolve, dirname, relative } from 'node:path'
import { createRequire } from 'node:module'
import { getCountries } from 'libphonenumber-js/min'
import { gzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { build } from 'vite'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

function tool(name) {
  const store = resolve('node_modules/.pnpm')
  const matches = readdirSync(store).filter(x => x.startsWith(name + '@'))
  assert.equal(matches.length, 1, 'Expected one installed ' + name)
  return createRequire(join(store, matches[0], 'index.cjs'))(name)
}
const sharp = tool('sharp')
const { optimize } = tool('svgo')
const control = resolve(process.argv[2])
const stats = JSON.parse(readFileSync(join(control, 'stats.json')))
const base = join(control, 'node_modules/@tessera-grid/ui')
const loader = 'dist/lib/ui/Field/countryFlagLoader.js'
const original = readFileSync(join(base, loader), 'utf8')
const dir = dirname(
  resolve(base, dirname(loader), original.match(/import\("([^"]+)"/)[1]),
)
const root = mkdtempSync(resolve('tmp/flags-'))
console.log(root)
const common = stats['plugins-runtime'] ? 'plugins-runtime' : 'dates'
for (const name of ['core-runtime', common])
  cpSync(
    join(control, 'node_modules/@tessera-grid', name),
    join(root, 'node_modules/@tessera-grid', name),
    { recursive: true },
  )
const read = f => readFileSync(f, 'utf8')
const save = (f, s) => writeFileSync(f, s)
const json = (f, data) => save(f, JSON.stringify(data, null, 2))
const all = readdirSync(dir)
  .filter(x => /^[a-z]{2}\.svg\.js$/.test(x))
  .map(x => x.slice(0, 2))
  .sort()
const codes = getCountries().map(x => x.toLowerCase())
const used = all.filter(x => codes.includes(x))
assert.deepEqual(codes.filter(x => !all.includes(x)).sort(), ['ac', 'ta'])
const sizes = [32, 48, 64]
const images = {}

const raw = iso =>
  read(
    join(
      process.env.FLAG_ICONS_4X3 ?? 'node_modules/flag-icons/flags/4x3',
      iso + '.svg',
    ),
  )
const bytes = ids => ids.reduce((s, k) => s + Buffer.byteLength(raw(k)), 0)
const top = all
  .slice()
  .sort((a, b) => raw(b).length - raw(a).length)
  .slice(0, 10)
console.log(
  'all,used,top10',
  bytes(all),
  bytes(used),
  bytes(top),
  top.join(','),
)
const svgUrl = text =>
  'data:image/svg+xml,' +
  text
    .replaceAll('"', "'")
    .replaceAll('%', '%25')
    .replaceAll('#', '%23')
    .replaceAll('<', '%3c')
    .replaceAll('>', '%3e')
    .replaceAll(' ', '%20')
const toWebp = buf => 'data:image/webp;base64,' + buf.toString('base64')
const resize = (b, w) =>
  sharp(b).resize(w, Math.round((w * 3) / 4), { fit: 'fill' })
const png = async (b, w) => resize(b, w).png().toBuffer()
for (const iso of used) {
  const src = Buffer.from(raw(iso))
  const optimized = optimize(src.toString(), { multipass: true }).data
  const data = (images[iso] = { svg: svgUrl(optimized) })
  const reference = await png(src, 192)
  for (const size of sizes) {
    const encoded = await resize(reference, size)
      .webp({ lossless: true, effort: 6 })
      .toBuffer()
    data[size] = toWebp(encoded)
  }
}
json(join(root, 'images.json'), images)
console.log('converted', used.length)
const extra = process.argv[3]
  ? await (
      await import('./uniform-flags.mjs')
    ).uniformFlags({
      archive: process.argv[3],
      codes,
      used,
      sharp,
      svgUrl,
      raw,
      png,
      resize,
    })
  : undefined
if (extra) json(join(root, 'uniform.json'), extra.sets)
const modes = extra
  ? ['current', ...Object.keys(extra.sets)]
  : [
      'current',
      'subset',
      'svgo',
      'w32',
      'w48',
      'w64',
      'group',
      'single',
      'mix32',
      'mix48',
      'mix64',
      'sprite2x',
      'spriteBoth',
    ]
const selected = {}
json(join(root, 'package.json'), {
  name: 'study',
  private: true,
  version: '0.0.1',
})
save(join(root, 'pnpm-workspace.yaml'), "packages: ['stage/*']\n")
const output = {}
for (const mode of modes) {
  const pkg = join(root, 'stage', mode)
  const target = join(pkg, relative(base, dir))
  cpSync(base, pkg, { recursive: true, filter: f => !f.startsWith(dir) })
  mkdirSync(target, { recursive: true })
  const manifest = JSON.parse(read(join(base, 'package.json')))
  manifest.name = '@bench/' + mode
  json(join(pkg, 'package.json'), manifest)
  const set = extra?.sets[mode]
  const ids = set ? Object.keys(set) : mode === 'current' ? all : used
  if (mode.startsWith('compact')) {
    const license = join(pkg, 'dist/THIRD_PARTY_LICENSES.txt')
    save(license, read(license) + '\ncountry-flag-icons\n' + extra.license)
  }
  const index = join(pkg, loader)
  if (set && mode !== 'compactAll') {
    const imports = ids.map(id => {
      const file = join(target, id + '.js')
      save(file, 'export default ' + JSON.stringify(set[id]))
      return (
        id +
        ':()=>import("' +
        relative(dirname(index), file).replaceAll('\\', '/') +
        '").then(m=>m.default)'
      )
    })
    save(
      index,
      'const entries={' +
        imports.join(',') +
        '};export function countryFlagLoader(iso){if(iso&&/^[a-z]{2}$/i.test(iso))return entries[iso.toLowerCase()]}',
    )
  } else if (mode.startsWith('sprite')) {
    const offsets = Object.fromEntries(
      [
        ...read(
          'node_modules/intl-tel-input/dist/css/intlTelInput.css',
        ).matchAll(/\.iti__([a-z]{2}) \{\s+--iti-flag-offset: (-?\d+);/g),
      ].map(m => [m[1], -Number(m[2])]),
    )
    assert.deepEqual(
      codes.filter(k => !(k in offsets)),
      ['ta'],
    )
    const choices = mode === 'spriteBoth' ? ['flags', 'flags@2x'] : ['flags@2x']
    const loaders = []
    for (const name of choices) {
      const path = join(target, name + '.js')
      save(
        path,
        'export default ' +
          JSON.stringify(
            toWebp(
              readFileSync(
                'node_modules/intl-tel-input/dist/img/' + name + '.webp',
              ),
            ),
          ),
      )
      loaders.push(
        '()=>import("' +
          relative(dirname(index), path).replaceAll('\\', '/') +
          '")',
      )
    }
    save(
      index,
      'const chunks=[' +
        loaders.join(',') +
        '];const entries=Object.fromEntries(Object.entries(' +
        JSON.stringify(offsets) +
        ').map(([k,i])=>[k,()=>chunks[chunks.length===2&&globalThis.devicePixelRatio>1?1:0]().then(m=>({url:m.default,offset:i}))]));export function countryFlagLoader(iso){if(iso&&/^[a-z]{2}$/i.test(iso))return entries[iso.toLowerCase()]}',
    )
    const ui = join(dirname(index), 'PhoneCountry.js')
    const originalUI = read(ui)
    const next = originalUI.replace(
      /y\("img", \{\s*src: s.src,\s*alt: "",\s*draggable: !1\s*\}\)/,
      'y("span",{style:{width:"100%",aspectRatio:"4 / 3",borderRadius:"var(--qrl-comp-phone-flag-radius)",backgroundImage:"url("+s.src.url+")",backgroundSize:"24400% 100%",backgroundPosition:s.src.offset/243*100+"% 0",backgroundRepeat:"no-repeat"}})',
    )
    assert.notEqual(next, originalUI)
    save(ui, next)
  } else if (mode === 'group' || mode === 'single' || mode === 'compactAll') {
    const count = mode !== 'group' ? ids.length : 16
    const groups = []
    for (let i = 0; i < ids.length; i += count) {
      const subset = ids.slice(i, i + count)
      const file = join(target, 'set' + i + '.js')
      save(
        file,
        'export default ' +
          JSON.stringify(
            Object.fromEntries(subset.map(k => [k, set?.[k] ?? images[k][48]])),
          ),
      )
      groups.push(
        '()=>import("' +
          relative(dirname(index), file).replaceAll('\\', '/') +
          '")',
      )
    }
    save(
      index,
      'const chunks=[' +
        groups.join(',') +
        '];const entries=Object.fromEntries(' +
        JSON.stringify(ids) +
        '.map((k,i)=>[k,()=>chunks[Math.floor(i/' +
        count +
        ')]().then(m=>m.default[k])]));export function countryFlagLoader(iso){if(iso&&/^[a-z]{2}$/i.test(iso))return entries[iso.toLowerCase()]}',
    )
  } else {
    save(
      index,
      original
        .split('\n')
        .filter(line => {
          const key = line.match(/4x3\/([a-z]{2})\.svg":/)
          return !key || ids.includes(key[1])
        })
        .join('\n'),
    )
    for (const iso of ids) {
      const name = iso + '.svg.js'
      const text = read(join(dir, name))
      let url = mode === 'svgo' ? images[iso].svg : images[iso]?.[mode.slice(1)]
      if (mode.startsWith('mix')) {
        const candidate = images[iso][mode.slice(3)]
        if (
          gzipSync(candidate).length <
          gzipSync(JSON.parse(text.match(/var \w+ = (.*);/)[1])).length
        ) {
          url = candidate
          ;(selected[mode] ??= []).push(iso)
        }
      }
      save(
        join(target, name),
        url
          ? text.replace(/"data:image.*";/, () => JSON.stringify(url) + ';')
          : text,
      )
    }
  }
  const { countryFlagLoader } = await import(pathToFileURL(index))
  for (const id of codes) {
    const load = countryFlagLoader(id.toUpperCase())
    if (mode.startsWith('sprite')) {
      if (id === 'ta') assert.equal(load, undefined)
      else assert.ok((await load()).url.startsWith('data:image/webp'))
      continue
    }
    if (set?.[id]) {
      assert.equal(await load(), set[id])
      continue
    }
    if (!used.includes(id)) {
      assert.equal(load, undefined)
      continue
    }
    const url = await load()
    assert.ok(
      url.startsWith(
        selected[mode]?.includes(id) ||
          mode.startsWith('w') ||
          ['group', 'single'].includes(mode)
          ? 'data:image/webp'
          : 'data:image/svg',
      ),
      id + ' ' + mode,
    )
  }
  const app =
    'import {PhoneField} from ' +
    JSON.stringify(join(pkg, 'dist/index.js').replaceAll('\\', '/')) +
    ';globalThis.example=PhoneField'
  const { output: chunks } = await build({
    root: pkg,
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      write: false,
      reportCompressedSize: false,
      rollupOptions: { input: 'consumer' },
    },
    plugins: [
      {
        name: 'flags',
        resolveId(id) {
          if (id === 'consumer') return '\0consumer'
        },
        load(id) {
          if (id === '\0consumer') return app
        },
      },
    ],
  })
  const js = chunks.filter(c => c.type === 'chunk')
  const initial = new Set(js.filter(x => x.isEntry))
  for (const c of initial)
    for (const id of c.imports) initial.add(js.find(x => x.fileName === id))
  const assets = js.filter(c =>
    Object.keys(c.modules).some(m => m.includes('flag-icons/flags/')),
  )
  assert.ok(assets.every(c => !initial.has(c)))
  const sum = a => [...a].reduce((s, c) => s + gzipSync(c.code).length, 0)
  const chunkSizes = assets
    .map(c => gzipSync(c.code).length)
    .sort((a, b) => a - b)
  const files = readdirSync(pkg, { recursive: true })
    .map(x => join(pkg, x))
    .filter(f => statSync(f).isFile())
  output[mode] = {
    bytes:
      files.reduce((s, f) => s + statSync(f).size, 0) +
      stats[common].bytes +
      stats['core-runtime'].bytes,
    initial: sum(initial),
    total: sum(js),
    assets: sum(assets),
    requests: assets.length,
    median: chunkSizes[Math.floor(chunkSizes.length / 2)],
    max: chunkSizes.at(-1),
  }
  console.log(mode, JSON.stringify(output[mode]))
}
mkdirSync(join(root, 'packs'))
const args = [
  '-r',
  'pack',
  '--filter',
  '@bench/*',
  '--pack-destination',
  'packs',
]
execFileSync(
  process.platform === 'win32' ? 'cmd.exe' : 'pnpm',
  process.platform === 'win32' ? ['/d', '/c', 'pnpm', ...args] : args,
  { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] },
)
for (const mode of Object.keys(output))
  output[mode].packed =
    statSync(join(root, 'packs', 'bench-' + mode + '-0.0.1.tgz')).size +
    stats[common].packed +
    stats['core-runtime'].packed
json(join(root, 'selected.json'), selected)
json(join(root, 'report.json'), output)
console.table(output)
