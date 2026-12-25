import ts from 'typescript'

// Match the declaration, not just the spelling. GridIcons and GridLabels may share keys.
export function inlineTranslation(node: ts.Node) {
  if (!ts.isConditionalExpression(node)) return false
  const { whenTrue: a, whenFalse: b } = node
  return (
    ts.isStringLiteralLike(a) &&
    ts.isStringLiteralLike(b) &&
    ((/[а-яё]/i.test(a.text) && /[a-z]/i.test(b.text)) ||
      (/[а-яё]/i.test(b.text) && /[a-z]/i.test(a.text)))
  )
}
export function readMessages(
  files: string[],
  owners: ReadonlyMap<string, string>,
  diagnostics?: string[],
) {
  const program = ts.createProgram(files, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
    skipLibCheck: true,
    strict: true,
  })
  const checker = program.getTypeChecker()
  const used = new Set<string>()
  function record(symbol: ts.Symbol | undefined) {
    if (!symbol) return
    for (const decl of symbol.declarations ?? []) {
      if (!ts.isInterfaceDeclaration(decl.parent)) continue
      const path = decl.getSourceFile().fileName.replaceAll('\\', '/')
      const prefix = owners.get(
        path.slice(path.lastIndexOf('libs/')) + '#' + decl.parent.name.text,
      )
      if (prefix !== undefined) used.add(prefix + symbol.name)
    }
  }
  function visit(node: ts.Node) {
    if (diagnostics && inlineTranslation(node)) {
      const source = node.getSourceFile()
      diagnostics.push(
        source.fileName +
          ':' +
          (source.getLineAndCharacterOfPosition(node.getStart()).line + 1) +
          ' inline translation',
      )
    }
    // A structural hand-off (e.g. Calendar labels) consumes the receiving role's keys.
    if (ts.isCallExpression(node)) {
      const target = checker.getContextualType(node)?.getNonNullableType()
      if (target && checker.getTypeAtLocation(node) !== target) {
        const source = checker.getTypeAtLocation(node)
        for (const property of target.getProperties())
          record(source.getProperty(property.name))
      }
    }
    if (ts.isPropertyAccessExpression(node))
      record(checker.getSymbolAtLocation(node.name))
    if (ts.isElementAccessExpression(node)) {
      const keys = checker.getTypeAtLocation(node.argumentExpression)
      const target = checker
        .getTypeAtLocation(node.expression)
        .getNonNullableType()
      for (const key of keys.isUnion() ? keys.types : [keys]) {
        if (key.isStringLiteral()) record(target.getProperty(key.value))
      }
    }
    if (ts.isObjectBindingPattern(node)) {
      const target = checker.getTypeAtLocation(node)
      for (const element of node.elements) {
        const name = element.propertyName ?? element.name
        if (ts.isIdentifier(name) || ts.isStringLiteral(name))
          record(target.getProperty(name.text))
      }
    }
    ts.forEachChild(node, visit)
  }
  for (const file of files) {
    const source = program.getSourceFile(file)
    if (source) visit(source)
  }
  return used
}
