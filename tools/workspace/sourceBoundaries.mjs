import { sourceEntries } from './sourceCatalog.mjs'
import { dirname, relative, resolve, sep } from 'node:path'
import { allowsSourceDependency, workspaceRoot } from './sourceProjects.mjs'

const local = file => relative(workspaceRoot, file).split(sep).join('/')

// Keep relative imports in emitted declarations. Check the destination,
// including TypeScript-only references that ESLint's import rules can miss.
export const sourceBoundaries = {
  meta: {
    type: 'problem',
    schema: [{ type: 'array' }],
    messages: {
      boundary: '{{from}} cannot import {{to}}. Check the source project tags.',
      deep: 'Import {{to}} through its project entry point.',
      dynamic: 'A source project must use a static module path.',
    },
  },
  create(context) {
    const [projects] = context.options
    const owner = path =>
      projects.find(p => path === p.root || path.startsWith(p.root + '/'))
    const file = local(context.filename)
    const test = /(?:^|\/)__tests__\/|\.(test|spec)\.[jt]sx?$/.test(file)
    const from = test ? undefined : owner(file)
    const entryOwner = sourceEntries[file.replace(/\.tsx?$/, '')]
    function check(node, source) {
      const spec =
        source?.value ??
        (source?.type === 'TemplateLiteral' && !source.expressions.length
          ? source.quasis[0].value.cooked
          : null)
      if (typeof spec !== 'string') {
        if (from) context.report({ node, messageId: 'dynamic' })
        return
      }
      if (spec.startsWith('@/') || spec.startsWith('@tessera-grid/')) {
        context.report({
          node,
          messageId: 'boundary',
          data: { from: file, to: spec },
        })
        return
      }
      const path = spec.startsWith('.')
        ? resolve(dirname(context.filename), spec)
        : null
      const target =
        path &&
        local(path)
          .replace(/[?#].*$/, '')
          .replace(/\.[cm]?[jt]sx?$/, '')
      const app = file.match(/^apps\/([^/]+)/)?.[1]
      const targetApp =
        target?.match(/^apps\/([^/]+)/)?.[1] ??
        spec.match(
          /^@quarelle\/(docs|storybook-ui|storybook-grid)(?:\/|$)/,
        )?.[1]
      const integration = file.startsWith('tools/storybook/')
      const catalog =
        targetApp === 'storybook-ui' || targetApp === 'storybook-grid'
      if (
        (targetApp && targetApp !== app && !(integration && catalog)) ||
        (!integration && target?.startsWith('tools/storybook/')) ||
        (app === 'docs' && target?.startsWith('examples/storybook/'))
      ) {
        context.report({
          node,
          messageId: 'boundary',
          data: { from: file, to: target ?? spec },
        })
        return
      }
      const to = target && owner(target)
      if (
        entryOwner &&
        path &&
        !(to
          ? entryOwner === 'plugins' ||
            to.tags.includes('scope:' + (entryOwner === 'core' ? 'grid' : 'ui'))
          : (sourceEntries[target] ?? sourceEntries[target + '/index']) ===
            entryOwner)
      ) {
        context.report({
          node,
          messageId: 'boundary',
          data: { from: file, to: target },
        })
        return
      }
      if (
        (from || entryOwner) &&
        to &&
        ((target !== to.root + '/src' &&
          !target.startsWith(to.root + '/src/')) ||
          /(?:^|\/)__tests__\/|\.(?:test|spec)$/.test(target))
      ) {
        context.report({
          node,
          messageId: 'boundary',
          data: { from: file, to: target },
        })
        return
      }
      if (from && from === to) return
      if (
        from &&
        !(to
          ? allowsSourceDependency(from, to)
          : !path && from.external.includes(spec))
      ) {
        context.report({
          node,
          messageId: 'boundary',
          data: { from: from.name, to: to?.name ?? spec },
        })
        return
      }
      if (
        !to ||
        target === to.root + '/src' ||
        target === to.root + '/src/index'
      )
        return
      // Test fixtures can inspect implementations. Library entry points cannot.
      if (
        !from &&
        !['grid-labels', 'grid-localization-react', 'selection-model'].includes(
          to.name,
        ) &&
        (test || !entryOwner)
      )
        return
      const entry = target.slice(to.root.length + 5).replace(/\/index$/, '')
      if (to.entries.includes(entry)) return
      // An augmentation must name the file declaring the interface (ADR 0182).
      if (
        node.type === 'TSModuleDeclaration' &&
        to.name === 'grid-labels' &&
        target === to.root + '/src/pluginLabels'
      )
        return
      context.report({ node, messageId: 'deep', data: { to: to.name } })
    }
    return {
      ImportDeclaration: node => check(node, node.source),
      ExportAllDeclaration: node => check(node, node.source),
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source)
      },
      ImportExpression: node => check(node, node.source),
      TSImportType: node => check(node, node.source ?? node.argument?.literal),
      TSExternalModuleReference: node => check(node, node.expression),
      TSModuleDeclaration(node) {
        if (node.id.type === 'Literal') check(node, node.id)
      },
      "CallExpression[callee.name='require']": node =>
        check(node, node.arguments[0]),
    }
  },
}
