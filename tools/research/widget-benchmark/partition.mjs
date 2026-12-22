// Compare distribution boundaries on one fixed graph. Only writes to tmp.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  mkdtempSync,
  statSync,
  readdirSync,
} from 'node:fs'
import { join, resolve, posix } from 'node:path'
import { execFileSync } from 'node:child_process'
const [, , input, mode] = process.argv
if (
  ![
    'four',
    'five',
    'fine',
    'strict',
    'widgets',
    'layered',
    'family',
    'light',
    'catalog',
  ].includes(mode)
)
  throw Error(
    'Choose four, five, fine, strict, widgets, layered, family, light or catalog',
  )
const read = f => readFileSync(f, 'utf8')
const { starts, info } = JSON.parse(read(join(input, 'graph.json')))
const roots = Object.keys(starts).filter(n =>
  mode === 'widgets'
    ? !n.startsWith('plugin-')
    : ['catalog', 'four', 'five', 'fine'].includes(mode)
      ? !n.includes('-')
      : ['family', 'light'].includes(mode)
        ? !n.startsWith('ui-')
        : true,
)
const variants = ['four', 'five', 'fine']
const custom = variants.includes(mode)
const generated = new Map()
const assigned = new Map()
const entries = {}
if (custom) {
  const b = JSON.parse(read(join(input, 'boundaries.json')))
  const merge = n =>
    ({ 'column-sizing': 'column-actions', 'ui-shared': 'ui-fields' })[n] ?? n
  for (const [name, ids] of Object.entries(b.files))
    for (const id of ids) assigned.set(id, merge(name))
  const raw = id => read(join(input, 'raw', id))
  const standard = raw('standardPlugins.js')
  const imports = code =>
    new Map(
      [...code.matchAll(/import { (.+?) } from "(.+?)";/g)].flatMap(
        ([, spec, path]) =>
          spec.split(', ').map(s => [s.split(' as ')[0], path]),
      ),
    )
  const base = imports(standard)
  const plugins = raw('plugins.js').replace(
    /import { (.+?) } from "\.\/standardPlugins.js";/,
    (_, spec) =>
      spec
        .split(', ')
        .map(s => {
          const name = s.split(' as ')[0],
            id = 'wrap-' + name + '.js'
          generated.set(
            id,
            'import { withActionMenus } from "./actionMenuPlugins.js";\nimport { ' +
              name +
              ' as create } from "' +
              base.get(name) +
              '";\nexport const ' +
              name +
              '=/* @__PURE__ */ withActionMenus(create);',
          )
          assigned.set(
            id,
            merge(Object.keys(b.roots).find(n => b.roots[n].includes(name))),
          )
          return 'import { ' + s + ' } from "./' + id + '";'
        })
        .join('\n'),
  )
  generated.set('plugins.js', plugins)
  delete info['plugins.js']
  for (const n of roots) assigned.set(starts[n][0], n)
  if (mode === 'fine') {
    const lookup = imports(plugins)
    for (const [n, list] of Object.entries(b.roots)) {
      if (n === 'core') continue
      const group = merge(n)
      const rows = (entries[group] ??= [])
      for (const key of list) {
        if (key.startsWith('ui-')) {
          const [js, types] = starts[key]
          assigned.set(js, group)
          rows.push([
            js,
            types,
            read(join(input, 'entry', key + '.ts')).split(' from ')[0],
          ])
        } else {
          const path = lookup.get(key)
          if (!path) throw Error(key)
          const types =
            'types/src/' +
            (base.get(key) ?? path).slice(2).replace(/\.js$/, '.d.ts')
          rows.push([path.slice(2), types, 'export { ' + key + ' }'])
        }
      }
    }
  }
}
const files = new Map()
const pattern =
  /(\bfrom\s*|\bimport\s*(?:\(\s*)?|\bdeclare module\s*)(['"])(\.{1,2}\/[^'"]+|#qrl-css\/[^'"]+)\2/g
function visit(id, n) {
  if (!files.has(id)) {
    const code = generated.get(id) ?? read(join(input, 'raw', id))
    const links = new Map()
    if (!id.endsWith('.css'))
      for (const [, , , spec] of code.matchAll(pattern)) {
        let dep = spec.startsWith('#qrl-css/')
          ? spec.slice(9)
          : posix.join(posix.dirname(id), spec)
        if (id.endsWith('.d.ts')) dep = dep.replace(/\.js$/, '.d.ts')
        if (!generated.has(dep) && !existsSync(join(input, 'raw', dep)))
          throw Error(id + ' missing ' + dep)
        links.set(spec, dep)
      }
    for (const dep of info[id] ?? [])
      if (info[dep] && ![...links.values()].includes(dep))
        throw Error(id + ' skipped ' + dep)
    files.set(id, {
      code,
      links,
      users: new Set(),
      out:
        'm' + files.size + (id.endsWith('.d.ts') ? '.d.ts' : posix.extname(id)),
    })
  }
  const f = files.get(id)
  if (f.users.has(n)) return
  f.users.add(n)
  for (const dep of f.links.values()) visit(dep, n)
}
for (const n of roots) for (const id of starts[n]) visit(id, n)
const groups = new Map()
const packages = new Map()
function pkg(n) {
  if (!packages.has(n))
    packages.set(n, {
      deps: new Set(),
      modules: [],
      imports: {},
      peers: new Set(),
    })
  return packages.get(n)
}
for (const n of roots) pkg(n)
if (custom) {
  for (const [n, rows] of Object.entries(entries)) {
    pkg(n)
    for (const [js, types] of rows) {
      visit(js, n)
      visit(types, n)
    }
  }
  for (const [id, f] of files) {
    const u = f.users
    const detail = [...u].filter(x => !roots.includes(x))
    const ui = u.has('ui') || detail.some(x => x.startsWith('ui-'))
    const plugin = u.has('plugins') || detail.some(x => !x.startsWith('ui-'))
    const base = ui && (u.has('core') || plugin)
    if (mode === 'fine' && !id.endsWith('.d.ts')) {
      f.owner = assigned.get(id)
      if (!f.owner) throw Error('missing ' + id)
    } else if (base)
      f.owner =
        mode === 'five' && !u.has('core') ? 'ui-shared' : 'ui-primitives'
    else if (u.has('core')) f.owner = 'core'
    else if (detail.length === 1) f.owner = detail[0]
    else if (detail.length > 1)
      f.owner = ui ? 'ui-primitives' : 'plugin-runtime'
    else f.owner = ui ? 'ui' : 'plugins'
    pkg(f.owner).modules.push(id)
  }
} else
  for (const [id, f] of files) {
    const names = [...f.users].sort()
    const widgets = names.filter(x => x.startsWith('ui-'))
    // Ignore a facade if the same module is already supplied by a specific entry.
    const consumers = names.filter(
      x =>
        !(x === 'ui' && widgets.length) &&
        !(x === 'plugins' && names.some(y => y.startsWith('plugin-'))),
    )
    if (
      ['layered', 'family', 'widgets', 'light'].includes(mode) &&
      consumers.length > 1
    ) {
      // Bound the shared layers without making UI depend on the grid.
      const grid = names.includes('core')
      const ui = widgets.length > 0 || names.includes('ui')
      const direct = consumers.filter(x => x.startsWith('plugin-'))
      const light = direct.some(
        x => !['plugin-cell-editing', 'plugin-column-filtering'].includes(x),
      )
      const shared = direct.length || names.includes('plugins')
      const calendar =
        widgets.length && widgets.every(x => /^ui-(calendar|date-)/.test(x))
      f.owner = grid
        ? ui
          ? 'foundation'
          : 'core'
        : direct.length === 1 && !ui
          ? direct[0]
          : (shared ? (ui ? 'controls' : 'models') : 'widgets') +
            (light ? '-basic' : calendar ? '-calendar' : '-common')
      pkg(f.owner).modules.push(id)
      continue
    }
    const key = consumers.join()
    if (!groups.has(key))
      groups.set(
        key,
        consumers.length === 1 ? consumers[0] : 'shared-' + groups.size,
      )
    f.owner = groups.get(key)
    pkg(f.owner).modules.push(id)
  }
const lightRoots = roots.filter(
  n =>
    n.startsWith('plugin-') &&
    !['plugin-cell-editing', 'plugin-column-filtering'].includes(n),
)
if (mode === 'light') {
  for (const name of [...lightRoots, 'models-basic']) {
    for (const id of packages.get(name).modules) {
      files.get(id).owner = 'plugin-basic'
      pkg('plugin-basic').modules.push(id)
    }
    packages.delete(name)
  }
}
if (custom && packages.size !== { four: 4, five: 5, fine: 34 }[mode])
  throw Error([...packages.keys()].join(','))
console.log(mode, files.size, packages.size)

const root = mkdtempSync(resolve('tmp/gpack-'))
console.log(root)
const scope = '@tessera-grid/'
const save = (name, data) => {
  const f = join(root, name)
  mkdirSync(join(f, '..'), { recursive: true })
  writeFileSync(
    f,
    typeof data === 'string' ? data : JSON.stringify(data, null, 2),
  )
}
save('package.json', { name: 'experiment', private: true, version: '0.0.1' })
save('pnpm-workspace.yaml', "packages: ['stage/*']\n")
const license = read('LICENSE')
const notices = read('THIRD_PARTY_LICENSES.txt')
const manifest = {}
for (const [n, p] of packages) {
  const dir = 'stage/' + n + '/'
  const put = (name, data) => save(dir + 'dist/' + name, data)
  function ref(id) {
    const f = files.get(id)
    if (n !== f.owner) p.deps.add(f.owner)
    const name = f.out.replace(/\.d\.ts$/, '.js')
    if (id.endsWith('.css')) {
      const tag = '#css-' + name
      p.imports[tag] = {
        browser:
          n === f.owner ? './dist/' + name : scope + f.owner + '/m/' + name,
        default: './dist/no-style.js',
      }
      return tag
    }
    return n === f.owner ? './' + name : scope + f.owner + '/m/' + name
  }
  for (const id of p.modules) {
    const f = files.get(id)
    const out = f.code.replace(pattern, (all, prefix, q, spec) =>
      f.links.has(spec) ? prefix + q + ref(f.links.get(spec)) + q : all,
    )
    for (const [, d] of out.matchAll(
      /(?:from\s*|import\s*\(?\s*|declare module\s*)['"](react-dom|react|@tanstack\/[\w-]+)(?:\/[^'"]*)?['"]/g,
    ))
      p.peers.add(d)
    put(f.out, out)
  }
  const exports = { './m/*': './dist/*' }
  if (entries[n]) {
    put(
      'index.js',
      entries[n]
        .map(
          ([js, , clause]) =>
            (n.startsWith('ui-') ? 'export *' : clause) +
            " from '" +
            ref(js) +
            "'",
        )
        .join('\n'),
    )
    put(
      'index.d.ts',
      entries[n]
        .map(([, types, clause]) => clause + " from '" + ref(types) + "'")
        .join('\n'),
    )
    exports['.'] = { types: './dist/index.d.ts', default: './dist/index.js' }
    if (!n.startsWith('ui-')) p.deps.add('core')
  } else if (n === 'plugin-basic') {
    put(
      'index.js',
      lightRoots
        .map(r => "export * from '" + ref(starts[r][0]) + "'")
        .join('\n'),
    )
    put(
      'index.d.ts',
      lightRoots
        .map(
          r =>
            read(join(input, 'entry', r + '.ts')).split(' from ')[0] +
            " from '" +
            ref(starts[r][1]) +
            "'",
        )
        .join('\n'),
    )
    exports['.'] = { types: './dist/index.d.ts', default: './dist/index.js' }
    p.deps.add('core')
  } else if (roots.includes(n)) {
    const [js, types] = starts[n]
    put('index.js', "'use client';\nexport * from '" + ref(js) + "'\n")
    const clause = n.includes('-')
      ? read(join(input, 'entry', n + '.ts')).split(' from ')[0]
      : 'export *'
    put('index.d.ts', clause + " from '" + ref(types) + "'\n")
    exports['.'] = { types: './dist/index.d.ts', default: './dist/index.js' }
    if (n.startsWith('plugin-') || n === 'plugins') p.deps.add('core')
  }
  if (Object.keys(p.imports).length) put('no-style.js', 'export {}')
  put('LICENSE', license)
  if (p.modules.some(id => id.includes('node_modules/')))
    put('THIRD_PARTY_LICENSES.txt', notices)
  const dependencies = Object.fromEntries(
    [...p.deps].map(d => [scope + d, '0.0.1']),
  )
  const peerDependencies = Object.fromEntries([...p.peers].map(d => [d, '*']))
  save(dir + 'package.json', {
    name: scope + n,
    version: '0.0.1',
    type: 'module',
    license: 'MIT',
    files: ['dist'],
    sideEffects: ['**/*.css'],
    exports,
    imports: p.imports,
    dependencies,
    peerDependencies,
  })
  manifest[n] = {
    deps: [...p.deps],
    external: [...p.peers],
    modules: p.modules,
    alias: Object.fromEntries(p.modules.map(id => [id, files.get(id).out])),
  }
}
save('modules.json', manifest)
const done = new Set()
function check(n, stack = []) {
  if (stack.includes(n)) throw Error([...stack, n].join(' -> '))
  if (done.has(n)) return
  for (const d of manifest[n].deps) check(d, [...stack, n])
  done.add(n)
}
for (const n of packages.keys()) check(n)
const args = [
  'pnpm',
  '--reporter=silent',
  '-r',
  'pack',
  '--filter',
  '@tessera-grid/*',
  '--pack-destination',
  'packs',
]
if (process.platform === 'win32') args.unshift('cmd.exe', '/d', '/c')
mkdirSync(join(root, 'packs'))
execFileSync(args[0], args.slice(1), {
  cwd: root,
  stdio: ['ignore', 'ignore', 'inherit'],
})
const stats = {}
for (const [n, { deps, external }] of Object.entries(manifest)) {
  const t = join(root, 'packs', 'tessera-grid-' + n + '-0.0.1.tgz')
  const p = join(root, 'node_modules', scope, n)
  mkdirSync(p, { recursive: true })
  execFileSync('tar', ['-xf', t, '-C', p, '--strip-components', '1'])
  const sizes = readdirSync(p, { recursive: true })
    .map(f => statSync(join(p, f)))
    .filter(s => s.isFile())
  stats[n] = {
    deps,
    external,
    packed: statSync(t).size,
    bytes: sizes.reduce((a, b) => a + b.size, 0),
    files: sizes.length,
  }
}
save('stats.json', stats)
