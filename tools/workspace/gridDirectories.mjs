import { existsSync } from 'node:fs'
import { posix } from 'node:path'
import ts from 'typescript'

// Include lazy edges and mixed declarations. Pure types belong to the separate
// source project check, as they do not impose an execution order.
export function runtimeImports(path, text) {
  const specs = []
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const clause = ts.isImportDeclaration(node) ? node.importClause : node
      const names = clause?.namedBindings ?? clause?.exportClause
      if (
        clause?.isTypeOnly ||
        (!clause?.name &&
          names?.elements?.length &&
          names.elements.every(e => e.isTypeOnly))
      )
        return
      if (node.moduleSpecifier) specs.push(node.moduleSpecifier.text)
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword
    )
      specs.push(node.arguments[0]?.text)
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile(path, text, ts.ScriptTarget.Latest))
  return specs
    .filter(spec => spec?.startsWith('.'))
    .map(spec => posix.join(posix.dirname(path), spec))
}

export function addGridEdges(graph, root, file, targets) {
  const folder = path => {
    const local = path.slice(root.length + 1)
    return root + '/' + (local.includes('/') ? local.split('/')[0] : '(root)')
  }
  const from = folder(file)
  if (!graph.has(from)) graph.set(from, new Set())
  for (const path of targets) {
    if (!path.startsWith(root + '/')) continue
    const entry =
      !path.slice(root.length + 1).includes('/') &&
      !existsSync(path + '.ts') &&
      !existsSync(path + '.tsx') &&
      (existsSync(path + '/index.ts') || existsSync(path + '/index.tsx'))
    const to = folder(entry ? path + '/index' : path)
    if (from !== to) graph.get(from).add(to)
  }
}

export function checkCycles(graph) {
  const visited = new Set()
  function visit(name, stack = []) {
    if (visited.has(name)) return
    if (stack.includes(name))
      throw new Error('Source cycle: ' + [...stack, name].join(' -> '))
    for (const to of graph.get(name) ?? []) visit(to, [...stack, name])
    visited.add(name)
  }
  for (const name of graph.keys()) visit(name)
}
