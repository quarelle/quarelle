import { sourceOf } from '../architecture/importGraph'
import ts from 'typescript'

/** Public values, including aliases and the internal kit re-export (ADR 0385). */
export function uiValues(
  source = sourceOf('packages/ui/src/uiKit.ts'),
): string[] {
  const file = ts.createSourceFile('ui.ts', source, ts.ScriptTarget.Latest)
  const names: string[] = []
  for (const statement of file.statements) {
    if (!ts.isExportDeclaration(statement) || statement.isTypeOnly) continue
    const clause = statement.exportClause
    if (
      !clause &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier) &&
      statement.moduleSpecifier.text === './uiKit'
    ) {
      names.push(...uiValues(sourceOf('packages/ui/src/uiKit.ts')))
    } else if (clause && ts.isNamedExports(clause)) {
      for (const element of clause.elements)
        if (!element.isTypeOnly) names.push(element.name.text)
    }
  }
  return names
}
