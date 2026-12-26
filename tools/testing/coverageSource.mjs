import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

let ts

/**
 * Начала инструкций и функций в исходнике. По ним отчёт отличает разную запись
 * одного места в Node и в браузере от настоящего расхождения.
 */
export function sourceShape(file) {
  let text
  try {
    text = readFileSync(file, 'utf8')
  } catch {
    // Без исходника слои сравниваются только между собой.
    return null
  }
  // Парсер нужен только отчёту с покрытием: задания без него не ставят зависимости.
  ts ??= createRequire(import.meta.url)('typescript')
  const tree = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const starts = {
    lines: new Set(),
    branches: new Set(),
    functions: new Set(),
    statements: new Set(),
  }
  const imports = []
  const lazy = new Set()
  const nested = new Map()
  const position = offset => {
    const { line, character } = tree.getLineAndCharacterOfPosition(offset)
    return [line + 1, character]
  }
  const start = node => position(node.getStart(tree)).join(':')
  const statement = node => {
    starts.statements.add(start(node))
    starts.lines.add(position(node.getStart(tree))[0])
  }
  function visit(node, owner) {
    if (ts.isImportDeclaration(node)) {
      imports.push([position(node.getStart(tree)), position(node.end)])
      return
    }
    if (ts.isStatement(node) && !ts.isBlock(node)) {
      statement(node)
      owner = node
    }
    if (
      (ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node)) &&
      node.initializer
    )
      statement(node.initializer)
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword
    )
      lazy.add(start(node))
    if (ts.isFunctionLike(node) && node.body) {
      starts.functions.add(start(node.body))
      if (!ts.isBlock(node.body)) statement(node.body)
      // Node ставит внешнюю из вложенных стрелок в начало всей инструкции.
      if (ts.isArrowFunction(node.body) && owner) {
        starts.functions.add(start(owner))
        if (ts.isBlock(node.body.body))
          nested.set(start(node.body.body), start(owner))
      }
    }
    ts.forEachChild(node, child => visit(child, owner))
  }
  visit(tree)
  return {
    has: (kind, anchor) => starts[kind].has(anchor),
    /** Блок внутренней стрелки браузер считает инструкцией, Node ставит её в начало внешней. */
    statementAt: anchor => nested.get(anchor) ?? anchor,
    /** Браузер оборачивает `import()` своей функцией в той же точке. */
    isLazyImport: anchor => lazy.has(anchor),
    /** Браузер превращает импорты CommonJS в объявления переменных. */
    isImport: ({ line, column }) =>
      imports.some(
        ([from, to]) =>
          (line > from[0] || (line === from[0] && column >= from[1])) &&
          (line < to[0] || (line === to[0] && column < to[1])),
      ),
  }
}
