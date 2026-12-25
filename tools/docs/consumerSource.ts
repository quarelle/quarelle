import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { storyNameFromExport, toId } from 'storybook/internal/csf'
import type {
  StoryDocsProvider,
  StoryDocsPayload,
} from 'storybook/internal/types'
import ts from 'typescript'
import { componentGuide } from './componentGuide.ts'

const read = (file: string) =>
  readFileSync(file, 'utf8').replaceAll('\r\n', '\n')

function declarationsOf(file: ts.SourceFile) {
  const declarations = new Map<string, ts.Node>()
  for (const statement of file.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name)
      declarations.set(statement.name.text, statement)
    if (!ts.isVariableStatement(statement)) continue
    for (const d of statement.declarationList.declarations)
      if (ts.isIdentifier(d.name) && d.initializer)
        declarations.set(d.name.text, d.initializer)
  }
  return declarations
}

// A scenario's CSF often uses fixtures, Controls, play functions and private
// renderers. Keep its source separate from the module intended for consumers.
function storySources(path: string, id: string, ids: Set<string>) {
  const file = ts.createSourceFile(
    path,
    read(path),
    ts.ScriptTarget.Latest,
    true,
  )
  const sources = new Map<
    string,
    { line: number; code: string; args: Map<string, string> }
  >()
  const declarations = declarationsOf(file)
  function parts(node?: ts.Node): string[] {
    if (!node) return []
    if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node))
      return parts(node.expression)
    if (!ts.isObjectLiteralExpression(node)) {
      if (ts.isCallExpression(node)) {
        const factory = declarations.get(node.expression.getText())
        if (factory) return [factory.getText(), node.getText()]
      }
      return [node.getText()]
    }
    return node.properties
      .filter(
        p =>
          ts.isSpreadAssignment(p) ||
          (p.name &&
            ['args', 'render', 'loaders', 'component'].includes(
              p.name.getText(),
            )),
      )
      .map(p => p.getText())
  }
  // Only literal Controls can be transported without executing a story.
  function readArgs(node: ts.Node) {
    const args = new Map<string, string>()
    const visited = new Set<ts.Node>()
    function collect(value: ts.Node, insideArgs: boolean) {
      if (visited.has(value)) return
      visited.add(value)
      if (ts.isIdentifier(value)) {
        const definition = declarations.get(value.text)
        if (definition) collect(definition, insideArgs)
      }
      if (ts.isSatisfiesExpression(value) || ts.isAsExpression(value))
        collect(value.expression, insideArgs)
      if (!ts.isObjectLiteralExpression(value)) return
      for (const prop of value.properties) {
        if (ts.isSpreadAssignment(prop)) collect(prop.expression, insideArgs)
        if (!ts.isPropertyAssignment(prop)) continue
        const name = prop.name.getText(file)
        const init = prop.initializer
        if (!insideArgs && name === 'args') collect(init, true)
        if (insideArgs) {
          if (
            ts.isStringLiteral(init) ||
            ts.isNumericLiteral(init) ||
            init.kind === ts.SyntaxKind.TrueKeyword ||
            init.kind === ts.SyntaxKind.FalseKeyword
          )
            args.set(name, init.getText(file))
          else args.delete(name)
        }
        if (!insideArgs && name === 'render') {
          const state = init
            .getText(file)
            .match(
              /<(?:Button|IconButton)ActionExample state="(busy|pending|disabled)"/,
            )?.[1]
          if (state) args.set(state, 'true')
        }
      }
    }
    collect(node, false)
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(file) === 'groupLabelStory'
    )
      args.set('long', node.arguments[0]?.getText(file) ?? 'false')
    return args
  }
  const defaults = parts(declarations.get('meta'))
  if (defaults.includes('...dataGridMeta')) {
    const shared = ts.createSourceFile(
      'dataGridMeta.tsx',
      read('apps/storybook-grid/stories/dataGridMeta.tsx'),
      ts.ScriptTarget.Latest,
      true,
    )
    const init = declarationsOf(shared).get('dataGridMeta')
    if (!defaults.some(p => p.startsWith('render:')))
      defaults.push(...parts(init).filter(p => p.startsWith('render:')))
  }
  const renderer = defaults.find(p => p.startsWith('render:'))
  for (const [name, node] of declarations) {
    const key = toId(id, storyNameFromExport(name))
    if (!ids.has(key)) continue
    const local = parts(node)
    const render = local.find(p => p.startsWith('render:')) ?? renderer
    const helpers = new Set<string>()
    for (const match of render?.matchAll(/<([A-Z]\w*)\b/g) ?? []) {
      const helper = declarations.get(match[1])
      if (helper && ts.isFunctionDeclaration(helper))
        helpers.add(helper.getText(file))
    }
    const code = [
      defaults.length && 'Meta\n' + defaults.join(',\n'),
      local.length && name + '\n' + local.join(',\n'),
      ...helpers,
    ]
      .filter(Boolean)
      .join('\n\n')
    const line =
      file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1
    sources.set(key, { line, code, args: readArgs(node) })
  }
  return sources
}

const standards: Record<string, string> = {
  forms: 'Form',
  accessibility: 'IconButton',
  color: 'Alert',
  content: 'TextLink',
  elevation: 'Popover',
  iconography: 'IconButton',
  illustrations: 'Stub',
  interaction: 'Checkbox',
  rounding: 'Button',
  states: 'Button',
  typography: 'TextLink',
}

function usage(name: string, example: string, args: Map<string, string>) {
  const props: string[] = []
  for (const [key, value] of args) {
    if (
      [
        'busy',
        'pending',
        'disabled',
        'readOnly',
        'required',
        'clearable',
        'indeterminate',
      ].includes(key) &&
      value === 'true'
    ) {
      props.push(key === 'busy' ? 'aria-busy' : key)
    } else if (
      ['variant', 'tone', 'shape'].includes(key) &&
      /^['"][a-z-]+['"]$/.test(value)
    ) {
      props.push(key + '=' + value)
    }
  }
  if (!props.length) return example
  return example.replace(
    new RegExp('<' + name + '(?=[\\s/>])'),
    tag => tag + ' ' + props.join(' '),
  )
}

const plugins: Record<string, string> = {
  'columns-sorting': 'columnSorting',
  'columns-resizing': 'columnSizing',
  'columns-visibility': 'columnVisibility',
  'columns-pinning': 'columnPinning',
  'columns-text-wrap': 'textWrap',
  'columns-dragging': 'columnDragging',
  'columns-header-menu': 'headerActionMenu',
  'columns-summary': 'columnAggregation',
  'rows-selection': 'rowSelection',
  'rows-expanding': 'rowExpanding',
  'rows-grouping': 'rowGrouping',
  'rows-pinning': 'rowPinning',
  'rows-dragging': 'rowDragging',
  'rows-back-to-top': 'backToTop',
  'rows-tree-data': 'rowExpanding',
  'cells-selection': 'cellSelection',
  'cells-paste-fill': 'cellSelection',
  'cells-keyboard': 'cellSelection',
  'cells-editing': 'cellEditing',
  'rows-editing': 'cellEditing',
  'cells-errors': 'cellErrors',
  'cells-value-change-flash': 'valueChangeFlash',
  'panels-pagination': 'pagination',
  'panels-failure-log': 'failureLog',
  'panels-unsaved-changes': 'unsavedChanges',
  'core-column-totals': 'columnTotals',
  filtering: 'columnFiltering',
  export: 'dataExport',
}

function gridUsage(id: string, args: Map<string, string>, storyId: string) {
  const topic = id.replace(/^tessera-datagrid-/, '')
  if (topic === 'tessera-customization-localization')
    return read('apps/docs/snippets/grid-locale.tsx')
  if (topic === 'tessera-customization-theming')
    return read('apps/docs/snippets/theme-tokens.tsx')
  if (topic === 'playground') return read('apps/docs/snippets/quick-start.tsx')
  if (storyId.endsWith('--plugin-api-controlled-state'))
    return read('apps/docs/snippets/controlled-state.tsx')
  if (topic === 'plugin-api') return read('apps/docs/snippets/plugins.tsx')
  const server =
    topic.startsWith('data-loading-server-row-model') ||
    args.get('enableServerRowModel') === 'true'
  const factories = new Set<string>()
  if (plugins[topic]) factories.add(plugins[topic])
  for (const key of new Set([
    ...Object.values(plugins),
    'editHistory',
    'quickSearch',
    'treeLines',
    'actionMenus',
    'rowActions',
    'contextMenu',
    'statusSummary',
  ])) {
    const enabled = args.get('enable' + key[0].toUpperCase() + key.slice(1))
    if (enabled === 'true') factories.add(key)
    if (enabled === 'false') factories.delete(key)
  }
  if (server) factories.add('serverRowModel')
  const imports = factories.size
    ? 'import { ' + [...factories].join(', ') + " } from '@quarelle/plugins'\n"
    : ''
  const calls = [...factories].map(key =>
    key === 'serverRowModel'
      ? 'serverRowModel({ getRows: ({ start, end }) => ({ rows: data.slice(start, end) }) })'
      : key + '()',
  )
  const options =
    (server ? ', rowCount: data.length' : '') +
    (calls.length ? ', plugins: [' + calls.join(', ') + ']' : '')
  const columns: Record<string, [string, unknown, unknown]> = {
    'columns-data-types-object': [
      'object',
      { id: 1, label: 'One' },
      { id: 2, label: 'Two' },
    ],
    'columns-data-types-boolean': ['boolean', true, false],
    'columns-data-types-date': ['dateString', '2026-03-12', '2026-03-13'],
    'columns-data-types-date-time': [
      'dateTimeString',
      '2026-03-12T10:00',
      '2026-03-13T14:30',
    ],
    'columns-data-types-decimal-string': ['numberString', '1.00', '1.25'],
    'columns-data-types-number': ['number', 1, 2],
  }
  const [type, first, second] = columns[topic] ?? ['text', 'London', 'Berlin']
  const column =
    (factories.has('columnSorting') ? ', enableSorting: true' : '') +
    (factories.has('cellEditing') ? ', editable: true' : '')
  const lookup = topic.startsWith('columns-lookup-')
    ? ', lookup: { options: [{value: "London",label: "London"}, {value:"Berlin",label:"Berlin"}], multiple: ' +
      (topic === 'columns-lookup-multiple') +
      ' }'
    : ''
  const value = (item: unknown) =>
    JSON.stringify(topic === 'columns-lookup-multiple' ? [item] : item)
  const label =
    args.get('long') === 'true'
      ? 'Product details — specifications, warehouse availability, reserved quantities and delivery terms'
      : 'Product details'
  const definition =
    topic === 'columns-header-groups'
      ? "[{id:'productDetails', header:" +
        JSON.stringify(label) +
        ",columns:[{accessorKey:'id',header:'SKU'},{accessorKey:'name',header:'Name'}]}]"
      : "[{ accessorKey: 'name', header: 'Value', dataType: '" +
        type +
        "' as const" +
        column +
        lookup +
        ' }]'
  return `import { DataGrid, useCreateTable } from '@quarelle/core'
${imports}
const columns = ${definition}
const data = [{ id: '1', name: ${value(first)} }, { id: '2', name: ${value(second)} }]

${server ? 'const empty: typeof data = []' : ''}
export function Example() {
  const table = useCreateTable({ columns, data: ${server ? 'empty' : 'data'}${options} })
  return <DataGrid table={table} height={300} />
}`
}

export function consumerSource(next?: StoryDocsProvider) {
  if (!next) return
  return {
    ...next,
    async extract(inputs) {
      const results = await next.extract(inputs)
      return Promise.allSettled(
        results.map(async result => {
          if (result.status === 'rejected') throw result.reason
          return result.value && withExample(result.value)
        }),
      )
    },
  } satisfies StoryDocsProvider
}

function withExample(docs: StoryDocsPayload): StoryDocsPayload {
  const path = docs.path.replaceAll('\\', '/').replace(/^\.\//, '')
  if (!/^apps\/storybook-(grid|ui)\/stories\//.test(path)) return docs
  const file = basename(path).replace(/\.stories\.tsx?$/, '')
  const source = storySources(path, docs.id, new Set(Object.keys(docs.stories)))
  const ui = path.startsWith('apps/storybook-ui/')
  const name = standards[file] ?? file.replace(/^UI\./, '')
  const guide = ui
    ? componentGuide(read('docs/ui-kit/components/' + name + '.md')).example(
        'Использование',
      )
    : undefined
  const stories = { ...docs.stories }
  for (const [id, story] of Object.entries(stories)) {
    const original = source.get(id)
    if (!original) throw new Error('Missing story source for ' + id)
    const snippet = guide
      ? usage(name, guide, original.args)
      : gridUsage(docs.id, original.args, id)
    const link =
      'https://github.com/quarelle/quarelle/blob/master/' +
      path +
      '#L' +
      original.line
    const description = [
      story.description,
      '[Story source](' + link + ')',
      original.code &&
        'Storybook configuration (requires the demo environment)\n\n' +
          original.code
            .split('\n')
            .map(line => '    ' + line)
            .join('\n'),
      'Standalone usage example for the component or feature. The interactive demo is linked above.',
    ]
      .filter(Boolean)
      .join('\n\n')
    stories[id] = {
      id,
      name: story.name,
      summary: story.summary,
      description,
      snippet,
    }
  }
  return { ...docs, import: undefined, stories }
}
