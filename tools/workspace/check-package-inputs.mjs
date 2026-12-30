// ADR 0412. Verify Nx's resolved files rather than reimplementing its glob rules.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, posix } from 'node:path'
import ts from 'typescript'
import { packageNames } from './workspacePackages.ts'
import { sourceProjects } from './sourceCatalog.mjs'

const read = file => readFileSync(file, 'utf8')
const nx = createRequire(import.meta.url).resolve('nx/package.json')
const cli = join(dirname(nx), JSON.parse(read(nx)).bin.nx)
const inputs = new Map()
function buildInputs(name, task = 'build') {
  const target =
    (Object.hasOwn(sourceProjects, name) ? name : '@quarelle/' + name) +
    ':' +
    task
  const result = JSON.parse(
    execFileSync(
      process.execPath,
      [cli, 'show', 'target', 'inputs', target, '--json'],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          NX_DAEMON: 'false',
          NX_CACHE_PROJECT_GRAPH: 'false',
        },
        maxBuffer: 16 * 1024 * 1024,
      },
    ),
  )
  return new Set(result.files.map(file => file.replaceAll('\\', '/')))
}
for (const name of packageNames) inputs.set(name, buildInputs(name))
const theme = 'libs/ui/theme/src/theme.css'
const runtime = 'core-runtime'
const dependencies = new Map()
function imports(file) {
  if (dependencies.has(file)) return dependencies.get(file)
  const text = read(file)
  const specs = file.endsWith('.css')
    ? [...text.matchAll(/(?:@import|from)\s+['"]([^'"]+)/g)].map(m => m[1])
    : ts.preProcessFile(text, true, true).importedFiles.map(m => m.fileName)
  const result = []
  for (const spec of new Set(specs)) {
    assert.ok(!spec.startsWith('@/'), file + ' refers to the removed src alias')
    if (!spec.startsWith('.')) continue
    const base = posix.join(posix.dirname(file), spec).split('?')[0]
    const target = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
      .map(ext => base + ext)
      .find(path => statSync(path, { throwIfNoEntry: false })?.isFile())
    assert.ok(target, file + ' cannot resolve ' + spec)
    result.push(target)
  }
  dependencies.set(file, result)
  return result
}
// The root task reads nested Nx projects. Check resolved inputs, not just glob spelling.
const tokenInputs = buildInputs('workspace', 'check-theme-tokens')
for (const file of [
  theme,
  ...imports(theme),
  'libs/grid/rendering/src/gridTheme.css',
  'libs/ui/theme/src/themeTokens.ts',
  'libs/grid/rendering/src/theme/themeTokens.ts',
])
  assert.ok(tokenInputs.has(file), 'check-theme-tokens missing input ' + file)

const projects = Object.values(sourceProjects).sort(
  (a, b) => b.root.length - a.root.length,
)
for (const [name, files] of inputs) {
  const root = 'packages/' + name
  const build = JSON.parse(read(root + '/package.json')).nx.targets.build
  assert.ok(build.outputs.includes('{projectRoot}/.source-maps'), name)
  const outputs = build.inputs.map(i => i.dependentTasksOutputFiles)
  if (name !== runtime)
    assert.ok(
      outputs.includes('**/*.d.ts'),
      name + ' must hash declaration outputs',
    )
  if (name === 'plugins-runtime')
    assert.ok(outputs.includes('**/.field-build/fields.json'))
  const visited = new Set()
  function visit(file) {
    if (visited.has(file)) return
    visited.add(file)
    // The partition plugin externalizes the theme. Only core-runtime emits it.
    if (name !== runtime && file === theme) return
    if (!files.has(file)) {
      const project = projects.find(p => file.startsWith(p.root + '/'))
      const shared =
        project?.owners.length === 1 && project.owners[0] === runtime
      assert.ok(
        shared && inputs.get(runtime).has(file) && /\.(tsx|css)$/.test(file),
        name + ' missing input ' + file,
      )
      if (file.endsWith('.tsx'))
        assert.ok(
          existsSync(
            'packages/core-runtime/dist/types/' +
              file.replace(/\.tsx$/, '.d.ts'),
          ),
          file + ' needs a published declaration',
        )
      return
    }
    for (const dep of imports(file)) visit(dep)
  }
  for (const file of readdirSync(root + '/src', { recursive: true }))
    if (/\.tsx?$/.test(file)) visit(root + '/src/' + file.replaceAll('\\', '/'))
  if (name === runtime) visit('packages/plugins-runtime/src/baseFields.ts')
  for (const tool of [
    'tools/build/declarations.ts',
    'tools/build/build-workspace.mjs',
    'tools/build/browserEntries.ts',
    'tools/build/field-runtime.mjs',
    'tools/build/sourceMaps.mjs',
    'tools/build/sourceMapColumns.ts',
    'tsconfig.json',
    'browser-targets.ts',
    'pnpm-lock.yaml',
  ])
    assert.ok(files.has(tool), name + ' missing ' + tool)
  console.log(
    name,
    [...files].filter(f => f.startsWith('libs/')).length,
    'source inputs',
  )
}
for (const [file, expected] of [
  ['libs/ui/combobox/src/Combobox.tsx', ['ui']],
  ['libs/ui/combobox/src/Combobox.module.css', ['ui']],
  ['libs/ui/field/src/phone/PhoneField.tsx', ['ui']],
  ['libs/ui/button/src/Button.tsx', [runtime]],
  ['libs/ui/button/src/tokens.css', [runtime]],
  ['libs/plugins/features/cell-editing/src/index.ts', ['plugins']],
  ['tools/build/declarations.ts', packageNames],
  ['libs/runtime/diagnostics/test/logger.test.ts', []],
]) {
  assert.ok(existsSync(file), file)
  assert.deepEqual(
    packageNames.filter(n => inputs.get(n).has(file)),
    expected,
    file,
  )
}

for (const app of ['storybook-ui', 'storybook-grid']) {
  const files = buildInputs(app)
  for (const task of ['test', 'test-stories']) {
    const resolved = buildInputs(app, task)
    for (const source of [
      theme,
      'libs/ui/load-more-error/src/tokens.css',
      'vitest.shared.ts',
      'examples/storybook/shared/__tests__/engines.ts',
      'apps/' + app + '/vitest.config.ts',
      app === 'storybook-grid'
        ? 'apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx'
        : 'apps/storybook-ui/stories/__tests__/visual/ui-locale.test.tsx',
    ])
      assert.ok(resolved.has(source), app + ':' + task + ' missing ' + source)
  }
  assert.deepEqual(
    buildInputs(app, 'build-chromatic'),
    files,
    app + ' assembly inputs',
  )
  for (const file of files) {
    assert.ok(
      !file.includes('/__tests__/') &&
        !(file.startsWith('libs/') && file.includes('/test/')),
      app + ' test input ' + file,
    )
    // A new story may start consuming a plugin directly, outside libs' graph.
    if (file.startsWith('apps/' + app + '/stories/') && /\.tsx?$/.test(file)) {
      for (const { fileName } of ts.preProcessFile(read(file), true, true)
        .importedFiles) {
        if (fileName === '@quarelle/plugins')
          assert.ok(
            files.has('packages/plugins/src/index.ts'),
            app + ' missing plugins for ' + file,
          )
        if (!fileName.startsWith('.')) continue
        const base = posix.join(posix.dirname(file), fileName.split('?')[0])
        if (!base.startsWith('libs/')) continue
        assert.ok(
          ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].some(ext =>
            files.has(base + ext),
          ),
          app + ' missing ' + base + ' from ' + file,
        )
      }
    }
    if (file.startsWith('libs/') && /\.(?:tsx?|css)$/.test(file))
      for (const dep of imports(file))
        assert.ok(files.has(dep), app + ' missing ' + dep + ' from ' + file)
  }
  for (const file of [
    theme,
    'libs/ui/button/src/Button.tsx',
    'libs/ui/button/src/tokens.css',
    'libs/plugins/features/column-filtering/src/labels.ts',
  ])
    assert.ok(files.has(file), app + ' missing ' + file)
  assert.equal(
    files.has('libs/plugins/features/cell-editing/src/index.ts'),
    app === 'storybook-grid',
    app,
  )
  console.log(
    app,
    [...files].filter(f => f.startsWith('libs/')).length,
    'source inputs',
  )
}
const sharedTests = buildInputs('storybook-tests', 'test')
for (const file of [
  'apps/storybook-grid/.storybook/main.ts',
  'tests/architecture/publicTypes.ts',
  'tests/integration/storyFiles.ts',
  'tools/performance/perfTools.ts',
  'docs/testing/async-outcomes.md',
  'apps/storybook-ui/stories/UI.Button.stories.tsx',
  'apps/storybook-grid/stories/__tests__/helpers.tsx',
  'tools/storybook/unit/react18.test.ts',
  'tools/react18/renderer.test.tsx',
  'packages/plugins/src/index.ts',
  'libs/plugins/features/cell-editing/src/index.ts',
])
  assert.ok(sharedTests.has(file), 'storybook-tests missing ' + file)

for (const [name, { root }] of Object.entries(sourceProjects)) {
  if (!JSON.parse(read(root + '/project.json')).targets?.['test-local'])
    continue
  const files = buildInputs(name, 'test-local')
  const tests = readdirSync(root + '/test', {
    recursive: true,
    withFileTypes: true,
  })
    .filter(
      entry =>
        entry.isFile() &&
        /\.test\.tsx?$/.test(entry.name) &&
        !entry.name.includes('.browser.'),
    )
    .map(test => join(test.parentPath, test.name).replaceAll('\\', '/'))
  assert.ok(tests.length, name + ' has no local Node tests')
  for (const file of [
    'tools/testing/nodeEnvironment.setup.ts',
    'vitest.node.config.ts',
    ...tests,
    ...tests.flatMap(imports),
  ])
    assert.ok(files.has(file), name + ' missing ' + file)
}
