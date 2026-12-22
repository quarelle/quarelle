// Design probe only. No package installation, builds or workspace edits.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { dirname, resolve, posix } from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'
import { packageEdges, packageNames } from '../workspace/workspacePackages.ts'

// Project a slice of actual imports. Other dependencies are outside the sample.
const modules = {
  virtualization: [
    'core-runtime',
    'vendor/tanstack-virtual/react-virtual/index.tsx',
    'vendor/tanstack-virtual/virtual-core/index.ts',
  ],
  decimal: ['core-runtime', 'lib/util/decimal.ts'],
  'number-format': [
    'plugins-runtime',
    'lib/util/percent.ts',
    'lib/util/measure.ts',
  ],
  'selection-model': [
    'plugins-runtime',
    'lib/ui/selection/selectionModel/index.ts',
    'lib/ui/selection/groupKeys.ts',
  ],
  'option-list': [
    'plugins-runtime',
    'lib/ui/ListBox/ListBox.tsx',
    'lib/ui/ListBox/useListBoxRows.tsx',
  ],
  'grid-viewport': ['core', 'lib/core/virtualization/rowVirtualizer.ts'],
  'grid-values': ['core', 'lib/core/dataTypeFormat.ts'],
  'edit-history': ['plugins', 'lib/plugins/editHistory/HistoryPopover.tsx'],
  'edit-values': [
    'plugins',
    'lib/plugins/cellEditing/editValue.ts',
    'lib/shared/numericUnit.ts',
  ],
  'numeric-field': ['ui', 'lib/ui/NumericField/numericLimits.ts'],
  'phone-field': [
    'ui',
    'lib/ui/Field/PhoneField.tsx',
    'lib/ui/Field/PhoneCountry.tsx',
    'lib/ui/Field/phoneAdapter.ts',
    'lib/ui/Field/countryFlagLoader.ts',
  ],
  combobox: ['ui', 'lib/ui/Combobox/Combobox.tsx'],
}
const entries = Object.entries(modules)
const owners = new Map()
for (const [name, [pkg, ...paths]] of entries) {
  assert.ok(packageNames.includes(pkg))
  for (const path of paths) {
    const key = path.replace(/(\/index)?\.tsx?$/, '')
    assert.ok(!owners.has(key), key)
    owners.set(key, name)
  }
}
mkdirSync('tmp', { recursive: true })
const cwd = mkdtempSync(resolve('tmp/nx-slice-'))
const write = (p, data) => {
  const file = resolve(cwd, p)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(
    file,
    typeof data === 'string' ? data : JSON.stringify(data, null, 2),
  )
}
write('nx.json', {
  neverConnectToCloud: true,
  pluginsConfig: { '@nx/js': { analyzeSourceFiles: true } },
})
write('package.json', { name: 'nx-slice', private: true })
const expected = {}
const evidence = []
for (const [name, [pkg, ...paths]] of entries) {
  const targets = new Set()
  for (const path of paths) {
    const code = readFileSync('src/' + path, 'utf8')
    for (const { fileName } of ts.preProcessFile(code, true, true)
      .importedFiles) {
      if (!fileName.startsWith('.')) continue
      const key = posix
        .join(posix.dirname(path), fileName)
        .replace(/\/index$/, '')
      const dep = owners.get(key)
      if (!dep || dep === name) continue
      evidence.push({ name, path, fileName, dep })
      const target = modules[dep][0]
      assert.ok(
        pkg === target || packageEdges[pkg].includes(target),
        name + ' -> ' + dep,
      )
      targets.add(dep)
    }
  }
  expected[name] = [...targets].sort()
  write('modules/' + name + '/project.json', {
    name,
    projectType: 'library',
    tags: ['kind:source', 'package:' + pkg],
  })
  write(
    'modules/' + name + '/index.ts',
    expected[name].map(dep => "import '../" + dep + "/index'").join('\n') +
      '\nexport {}\n',
  )
}
for (const pkg of packageNames) {
  const name = 'pack-' + pkg
  const owned = entries.filter(([, v]) => v[0] === pkg).map(([m]) => m)
  expected[name] = [...owned, ...packageEdges[pkg].map(k => 'pack-' + k)].sort()
  write('packages/' + pkg + '/project.json', {
    name,
    projectType: 'library',
    tags: ['kind:delivery'],
    implicitDependencies: expected[name],
  })
}
const cli = createRequire(import.meta.url).resolve('nx/bin/nx.js')
const nx = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [cli, ...args], {
      cwd,
      encoding: 'utf8',
      env: {
        ...process.env,
        NX_WORKSPACE_ROOT: cwd,
        NX_DAEMON: 'false',
        NX_SOCKET_DIR: '.nx/s',
        NX_NO_CLOUD: 'true',
      },
    }),
  )
const { graph } = nx('graph', '--file=stdout')
for (const [name, deps] of Object.entries(expected)) {
  assert.ok(graph.nodes[name], name)
  assert.deepEqual(
    graph.dependencies[name].map(d => d.target).sort(),
    deps,
    name,
  )
}
function affected(module) {
  const nodes = new Set([module])
  for (const id of nodes)
    for (const [key, deps] of Object.entries(expected))
      if (deps.includes(id)) nodes.add(key)
  return [...nodes].filter(n => n.startsWith('pack-')).sort()
}
assert.deepEqual(affected('phone-field'), ['pack-ui'])
assert.deepEqual(affected('selection-model'), [
  'pack-plugins',
  'pack-ui',
  'pack-plugins-runtime',
])
assert.equal(affected('virtualization').length, 5)
for (const name of ['phone-field', 'selection-model', 'virtualization']) {
  const actual = nx(
    'show',
    'projects',
    '--affected',
    '--files=modules/' + name + '/index.ts',
    '--json',
  )
    .filter(n => n.startsWith('pack-'))
    .sort()
  assert.deepEqual(actual, affected(name), name)
  console.log(name, actual.join(', '))
}
write('result.json', {
  expected,
  evidence,
  affected: Object.fromEntries(entries.map(([n]) => [n, affected(n)])),
})
console.log(
  cwd,
  entries.length,
  'source projects,',
  packageNames.length,
  'delivery projects,',
  evidence.length,
  'import sites',
)
