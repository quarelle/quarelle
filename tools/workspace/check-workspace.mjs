// ADR 0412. Nx sees project edges, but a relative import can bypass a package's exports.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve, sep } from 'node:path'
import ts from 'typescript'
import {
  allowsEntry,
  allowsExternal,
  allowsSource,
  isInternal,
} from './packageOwnership.ts'
import { deliveryTags, packageEdges } from './workspacePackages.ts'
import {
  allowsSourceDependency,
  sourceProjects,
  validSourceProject,
} from './sourceProjects.mjs'
import { sourceEdges } from './sourceCatalog.mjs'
import {
  runtimeImports,
  addGridEdges,
  checkCycles,
} from './gridDirectories.mjs'
import { checkCssBoundaries } from './cssBoundaries.mjs'
import { checkSourceBoundaries } from './check-source-boundaries.mjs'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
// Include source examples rendered as strings, which Nx cannot see in the import graph.
for (const root of [
  'examples',
  'apps/docs/snippets',
  'apps/docs/src',
  'tools/storybook/unit',
  'apps/storybook-grid/stories',
  'apps/storybook-grid/unit',
  'apps/storybook-ui/stories',
]) {
  for (const file of readdirSync(root, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!file.isFile() || !/\.(?:[jt]sx?|mdx?|astro)$/.test(file.name)) continue
    const path = join(file.parentPath, file.name)
    if (path.startsWith(join('apps/docs/src/content/docs/api') + sep)) continue
    assert.doesNotMatch(
      readFileSync(path, 'utf8'),
      /['"](?:@tessera-grid\/[^'"]+|@quarelle\/tessera(?:\/(?:plugins|ui))?|(?:\.\.\/)+src\/(?:index|ui|plugins|uiKit|gridCore|labelSets))['"]/,
      path + ' must use public package entries',
    )
  }
}

for (const file of [
  'tsconfig.json',
  'nx.json',
  'package.json',
  'vite.config.ts',
  'vitest.shared.ts',
  'vitest.node.config.ts',
]) {
  assert.doesNotMatch(
    readFileSync(file, 'utf8'),
    /(?:^|['" ])(?:src\/lib\/|scripts\/|\.\/src\/\*)/m,
    'Legacy workspace path in ' + file,
  )
}
const manifest = read('package.json')
assert.equal(manifest.private, true)
for (const key of ['exports', 'main', 'module', 'types', 'files', 'imports'])
  assert.ok(!(key in manifest), 'Unexpected root package field: ' + key)
const nx = createRequire(import.meta.url).resolve('nx/package.json')
const { graph, tasks } = JSON.parse(
  execFileSync(
    process.execPath,
    [
      join(dirname(nx), read(nx).bin.nx),
      'run',
      '@quarelle/workspace:verify-release',
      '--graph=stdout',
    ],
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

// Check the resolved release DAG without executing tasks or starting browsers.
const workspace = '@quarelle/workspace:'
function requires(task, expected) {
  const id = workspace + task
  assert.deepEqual(
    tasks.dependencies[id]?.map(edge => edge.id).sort(),
    expected.map(dep => (dep.startsWith('@') ? dep : workspace + dep)).sort(),
    'Unexpected CI dependencies: ' + id,
  )
}
requires('verify-release', ['ci', 'prerelease'])
requires('ci', [
  'ci-static',
  'ci-apps',
  'ci-packages',
  'ci-tests',
  'ci-browsers',
])
requires('ci-static', [
  'ci-format',
  'lint',
  'typecheck',
  'ci-requirements',
  'ci-workspace',
  'ci-unused',
  'check-i18n',
  'check-theme-tokens',
])
requires('ci-apps', ['@quarelle/docs:build', 'check-storybooks'])
requires('check-storybooks', [
  '@quarelle/storybook-ui:build',
  '@quarelle/storybook-grid:build',
  '@quarelle/storybook-tests:check-tests',
])
requires(
  'ci-tests',
  [1, 2, 3, 4, 5, 6, 7, 8].map(n => 'ci-shard-' + n),
)
requires('prerelease', ['pre-engines', 'pre-react18', 'pre-packages'])
requires('pre-engines', ['pre-firefox', 'pre-webkit', 'pre-mobile'])
requires('pre-react18', ['pre-react18-1', 'pre-react18-2', 'pre-react18-aux'])
for (const part of ['1', '2', 'aux'])
  requires('pre-react18-' + part, ['pre-react18-install'])
requires('ci-build', [
  '@quarelle/core:build',
  '@quarelle/plugins:build',
  '@quarelle/ui:build',
])
const consumers = [
  'ci-inputs',
  'ci-archives',
  'ci-styles',
  'ci-tree',
  'ci-theme',
  'ci-css',
]
requires('ci-packages', consumers)
for (const task of [...consumers, 'pre-packages']) requires(task, ['ci-build'])
for (const name of Object.keys(packageEdges))
  assert.ok(tasks.tasks['@quarelle/' + name + ':build'], name)
for (const [id, task] of Object.entries(tasks.tasks)) {
  assert.ok(
    !id.endsWith(':test') || id === '@quarelle/docs:test',
    'Duplicate test suite ' + id,
  )
  if (id.startsWith(workspace) && id !== workspace + 'check-theme-tokens') {
    assert.ok(!task.cache, 'Unexpected cached CI check ' + id)
  }
}

// Every library file has one source owner. Composition roots live in package src.
const directories = new Map()
const roots = Object.entries(sourceProjects)
for (const file of readdirSync('libs', { recursive: true })) {
  const path = 'libs/' + file.replaceAll('\\', '/')
  if (!/\.(?:tsx?|css)$/.test(path)) continue
  const owners = roots.filter(
    ([, p]) =>
      path.startsWith(p.root + '/src/') || path.startsWith(p.root + '/test/'),
  )
  assert.equal(owners.length, 1, 'Ownership: ' + path)
  const [name, project] = owners[0]
  const root = project.root + '/src'
  if (!path.startsWith(root + '/')) continue
  const css = path.endsWith('.css')
    ? checkCssBoundaries(path, readFileSync(path, 'utf8'))
    : null
  if (name === 'grid-engine' || name === 'grid-rendering')
    addGridEdges(
      directories,
      root,
      path,
      css ?? runtimeImports(path, readFileSync(path, 'utf8')),
    )
}
checkCycles(directories)
checkCycles(
  new Map(roots.map(([name, project]) => [name, project.dependencies])),
)

const prefix = '@quarelle/'
const edges = {
  workspace: ['core', 'plugins', 'ui'],
  // The root project owns shared sources, fixtures and configuration.
  'grid-e2e': ['workspace', 'core', 'plugins', 'ui'],
  docs: ['workspace', 'core', 'plugins', 'ui'],
  'storybook-grid': ['workspace', 'core', 'plugins', 'ui'],
  'storybook-tests': [
    'workspace',
    'storybook-ui',
    'storybook-grid',
    'core',
    'plugins',
    'ui',
  ],
  'storybook-ui': ['workspace', 'core', 'ui'],
  ...packageEdges,
}
// Nx also sees dev-only consumers and source entry points. These are not
// dependencies to install or publish in package.json.

for (const [id, project] of Object.entries(sourceProjects)) {
  assert.ok(validSourceProject(project), id)
  const data = graph.nodes[id]?.data
  assert.equal(data?.root, project.root, id)
  assert.equal(data.sourceRoot, project.root + '/src', id)
  assert.equal(data.projectType, 'library', id)
  assert.deepEqual([...data.tags].sort(), [...project.tags].sort(), id)
  for (const dep of project.dependencies)
    assert.ok(
      allowsSourceDependency(project, { ...sourceProjects[dep], name: dep }),
      id + ' -> ' + dep,
    )
}
for (const name of Object.keys(edges))
  assert.ok(graph.nodes[prefix + name], 'Missing Nx project ' + name)
for (const [id, node] of Object.entries(graph.nodes)) {
  const source = Object.hasOwn(sourceProjects, id)
    ? sourceProjects[id]
    : undefined
  const name = id.slice(prefix.length)
  assert.ok(
    source || (id.startsWith(prefix) && Object.hasOwn(edges, name)),
    'Define workspace boundaries for ' + id,
  )
  const expected = source ? [] : edges[name].map(target => prefix + target)
  const targets = graph.dependencies[id]
    .map(edge => edge.target)
    .filter(target => graph.nodes[target])
  assert.deepEqual(
    [...new Set(targets)].sort(),
    [...expected, ...(source?.dependencies ?? sourceEdges[name] ?? [])].sort(),
    'Unexpected Nx dependencies of ' + id,
  )
  if (source) continue
  if (name === 'grid-e2e') {
    assert.equal(node.data.projectType, 'application')
    assert.equal(node.data.targets.e2e.cache, false)
    assert.match(
      node.data.targets.e2e.command ??
        node.data.targets.e2e.options?.command ??
        '',
      /playwright test/,
    )
    continue
  }
  if (node.data.projectType === 'application' || name === 'storybook-tests') {
    const { targets, root } = node.data
    const catalog = root.startsWith('apps/storybook-')
    for (const task of catalog ? ['test', 'test-stories'] : ['test']) {
      const target = targets[task]
      const label = id + ':' + task
      assert.equal(target?.cache, false, label)
      assert.ok(
        target.options.command.includes(
          '--config ' + root + '/vitest.config.ts',
        ),
        label,
      )
      if (catalog || name === 'storybook-tests') {
        assert.equal(target.parallelism, false, label)
        assert.ok(
          target.options.command.includes(
            task === 'test' ? 'browser*' : 'storybook*',
          ),
          label,
        )
      }
    }
  }
  if (name === 'storybook-tests') {
    assert.equal(node.data.root, 'tools/storybook')
    assert.ok(node.data.tags.includes('kind:test'))
    continue
  }
  if (node.data.root.startsWith('apps/')) {
    assert.equal(node.data.root, 'apps/' + name)
    assert.equal(node.data.projectType, 'application')
    assert.ok(node.data.tags.includes('kind:app'))
    const build = node.data.targets.build
    assert.deepEqual(build.outputs, ['{projectRoot}/dist'], id)
    if (name.startsWith('storybook-')) {
      assert.equal(build.executor, 'nx:run-commands')
      assert.deepEqual(build.dependsOn, [])
      assert.ok(build.inputs.includes('storybook'))
      if (name === 'storybook-ui')
        assert.ok(build.inputs.includes('{workspaceRoot}/docs/ui-kit/**/*'))
      continue
    }
    assert.equal(build.executor, 'nx:run-script')
  }
  const root = node.data.root
  const pkg = read(join(root, 'package.json'))
  for (const section of [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
    'peerDependencies',
  ]) {
    for (const dep of Object.keys(pkg[section] ?? {})) {
      if (dep.startsWith(prefix))
        assert.ok(expected.includes(dep), id + ' cannot depend on ' + dep)
    }
  }
  if (!root.startsWith('packages/')) continue
  const tags = (node.data.tags ?? []).filter(tag =>
    /^(delivery|visibility):/.test(tag),
  )
  assert.deepEqual(tags.sort(), deliveryTags(name), 'Unexpected Nx tags: ' + id)
  assert.equal(pkg.name, id)
  assert.equal(
    pkg.version,
    read('package.json').version,
    'Version drift: ' + id,
  )
  for (const dep of expected)
    assert.equal(
      name === 'plugins' && dep === prefix + 'core'
        ? pkg.peerDependencies?.[dep]
        : pkg.dependencies?.[dep],
      'workspace:*',
      id + ' must declare ' + dep,
    )
  const src = join(root, 'src')
  for (const file of readdirSync(src, { recursive: true })) {
    if (!/\.[cm]?[jt]sx?$/.test(file)) continue
    const path = join(src, file)
    if (isInternal(name))
      assert.ok(
        allowsEntry(name, file),
        'Unclassified entry: ' + path + ' (ADR 0423)',
      )
    const imports = ts.preProcessFile(
      readFileSync(path, 'utf8'),
      true,
      true,
    ).importedFiles
    for (const { fileName: spec } of imports) {
      if (spec.startsWith(prefix)) {
        const dep = spec.split('/').slice(0, 2).join('/')
        assert.ok(expected.includes(dep), path + ' cannot import ' + spec)
        const entry = '.' + spec.slice(dep.length)
        assert.ok(
          Object.hasOwn(
            read(join(graph.nodes[dep].data.root, 'package.json')).exports,
            entry,
          ),
          path + ' bypasses exports: ' + spec,
        )
      } else if (spec.startsWith('@/')) {
        assert.fail(path + ' uses the removed src alias')
      } else if (spec.startsWith('.')) {
        const target = resolve(dirname(path), spec)
        const local = relative(src, target)
        if (!local.startsWith('..' + sep) && local !== '..') continue
        const shared = relative('.', target).split(sep).join('/')
        const allowed = isInternal(name)
          ? allowsSource(name, file, shared)
          : roots.some(
              ([id, p]) =>
                sourceEdges[name].includes(id) &&
                (shared === p.root + '/src' ||
                  shared.startsWith(p.root + '/src/')) &&
                (name === 'plugins' ||
                  (name === 'core' && file === 'extensions.ts') ||
                  p.tags.includes(name === 'core' ? 'scope:grid' : 'scope:ui')),
            )
        assert.ok(
          allowed,
          path + ' crosses a source boundary: ' + spec + ' (ADR 0423)',
        )
      } else if (isInternal(name)) {
        assert.ok(
          allowsExternal(name, file, spec),
          path + ' imports unclassified dependency ' + spec + ' (ADR 0423)',
        )
      }
    }
  }
}
await checkSourceBoundaries()
console.log(
  'Nx workspace boundaries OK:',
  Object.keys(sourceProjects).length,
  'source projects,',
  Object.keys(edges).length,
  'workspace, delivery and application projects',
)
