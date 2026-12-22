import ts from 'typescript'

// Match the declaration, not just the spelling. GridIcons and GridLabels may share keys.
export function readGridLabels(files: string[]) {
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
    if (
      symbol?.declarations?.some(
        decl =>
          ts.isInterfaceDeclaration(decl.parent) &&
          decl.parent.name.text === 'GridLabels' &&
          decl.getSourceFile().fileName.endsWith('/grid/labels/src/labels.ts'),
      )
    )
      used.add(symbol.name)
  }
  function visit(node: ts.Node) {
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
