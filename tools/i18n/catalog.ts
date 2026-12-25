import { readFileSync, readdirSync } from 'node:fs'
import ts from 'typescript'

export type Phrases = Record<string, string>
export type Catalog = {
  en: Phrases
  ru: Phrases
  args: Record<string, Phrases>
  owners: Map<string, string>
}

export function sources() {
  return readdirSync('libs', { recursive: true, encoding: 'utf8' })
    .map(file => 'libs/' + file.replaceAll('\\', '/'))
    .filter(file => /\/src\/.*\.tsx?$/.test(file))
    .sort()
}

function visit(node: ts.Node, fn: (n: ts.Node) => void) {
  fn(node)
  ts.forEachChild(node, child => visit(child, fn))
}
function unwrap(n: ts.Expression): ts.Expression {
  return ts.isAsExpression(n) || ts.isSatisfiesExpression(n)
    ? unwrap(n.expression)
    : n
}
function properties(n: ts.Expression) {
  const value = unwrap(n)
  if (!ts.isObjectLiteralExpression(value))
    throw Error('Expected a literal dictionary: ' + n.getText())
  return value.properties.map(p => {
    if (
      !ts.isPropertyAssignment(p) ||
      !(ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))
    )
      throw Error('Expected a named message: ' + p.getText())
    return [p.name.text, p.initializer] as const
  })
}
function add(dict: Phrases, key: string, value: string) {
  if (Object.hasOwn(dict, key)) throw Error('Duplicate message: ' + key)
  dict[key] = value
}
function literal(n: ts.Expression) {
  if (!ts.isStringLiteralLike(n))
    throw Error('Expected a string: ' + n.getText())
  return n.text
}
export function readTranslation(source: string) {
  const json = ts.parseJsonText('translations.json', source)
  const result: Phrases = Object.create(null)
  for (const [key, n] of properties(json.statements[0].expression))
    add(result, key, literal(n))
  JSON.parse(source)
  return result
}
function contract(file: ts.SourceFile, name: string) {
  const declaration = file.statements.find(
    (s): s is ts.InterfaceDeclaration =>
      ts.isInterfaceDeclaration(s) && s.name.text === name,
  )
  if (!declaration) throw Error('Missing contract ' + name)
  return declaration.members.map(m => {
    if (!ts.isPropertySignature(m) || !m.type) throw Error(m.getText())
    const fn = ts.isFunctionTypeNode(m.type) ? m.type : undefined
    const first = fn?.parameters[0]?.type
    const params =
      first && ts.isTypeLiteralNode(first)
        ? first.members.filter(ts.isPropertySignature)
        : (fn?.parameters ?? [])
    return [
      m.name.getText(),
      params.map(p => [p.name.getText(), p.type!.getText()] as const),
    ] as const
  })
}

export function catalog(files: string[]): Catalog {
  const en: Phrases = Object.create(null),
    ru = readTranslation(
      readFileSync('examples/localization/localization.ru.json', 'utf8'),
    )
  const args: Catalog['args'] = Object.create(null)
  const owners = new Map<string, string>()
  for (const path of files) {
    const core = path === 'libs/grid/labels/src/labels.ts'
    const ui = path === 'libs/ui/locale/src/UiLocaleProvider.tsx'
    const copy = path === 'libs/ui/locale/src/messages.ts'
    if (
      !core &&
      !ui &&
      !copy &&
      !(path.startsWith('libs/plugins/') && path.endsWith('/labels.ts'))
    )
      continue
    const file = ts.createSourceFile(
      path,
      readFileSync(path, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    )
    function load(
      name: string,
      prefix: string,
      defaults?: ts.Expression,
      parameters?: ts.Expression,
    ) {
      owners.set(path + '#' + name, prefix)
      if (defaults)
        for (const [key, n] of properties(defaults))
          add(en, prefix + key, literal(n))
      const names = new Map(parameters ? properties(parameters) : [])
      for (const [key, params] of contract(file, name)) {
        const decl = names.get(key)
        let ordered = params.map(([k]) => k)
        if (!ui) {
          if (decl && ts.isArrayLiteralExpression(decl))
            ordered = decl.elements.map(literal)
          else if (params.length || decl)
            throw Error('Missing parameter list: ' + prefix + key)
          if (
            ordered.length !== params.length ||
            ordered.some(
              (k, i) =>
                k !== params[i][0] &&
                !(k === 'count' && ['cells', 'rows'].includes(params[i][0])),
            )
          )
            throw Error('Parameter order: ' + prefix + key)
          names.delete(key)
        }
        args[prefix + key] = Object.fromEntries(
          params.map(([, type], i) => [ordered[i], type]),
        )
      }
      if (names.size) throw Error('Unknown parameters: ' + [...names.keys()])
    }
    const vars = new Map<string, ts.Expression>()
    visit(file, n => {
      if (
        ts.isVariableDeclaration(n) &&
        ts.isIdentifier(n.name) &&
        n.initializer
      )
        vars.set(n.name.text, n.initializer)
      if (
        ts.isCallExpression(n) &&
        ts.isCallExpression(n.expression) &&
        n.expression.expression.getText() === 'defineLabels'
      ) {
        const [owner, d, p] = n.arguments
        load(
          n.expression.typeArguments![0].getText(),
          literal(owner) + '.',
          d,
          p,
        )
      }
    })
    if (core)
      load(
        'GridLabels',
        '',
        vars.get('DEFAULT_LABELS'),
        vars.get('LABEL_PARAMS'),
      )
    if (ui) load('UiMessages', 'ui.')
    if (copy)
      for (const [key, n] of vars) {
        for (const [lang, v] of properties(n)) {
          const [language, ...suffix] = lang.split('_')
          if (language !== 'en' && language !== 'ru')
            throw Error('Unknown language ' + lang)
          add(
            language === 'en' ? en : ru,
            'ui.' + key + (suffix.length ? '_' + suffix.join('_') : ''),
            literal(v),
          )
        }
      }
  }
  return { en, ru, args, owners }
}
