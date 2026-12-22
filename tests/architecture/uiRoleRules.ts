import ts from 'typescript'
import { relative, resolve } from 'node:path'

const root = resolve('libs')
const directories = ['grid/rendering/src', 'plugins', 'ui']
const filePath = (file: string) => relative(root, file).replaceAll('\\', '/')
/** Каталоги реализаций общих ролей: их внутренние части — устройство роли (ADR 0243). */
const ROLE_DIRS = [
  'ui/checkbox/src/',
  'ui/icon-button/src/',
  'ui/button/src/',
  'ui/switch/src/',
]
const roleDirOf = (path: string) => ROLE_DIRS.find(dir => path.startsWith(dir))

/**
 * Производные кнопки (ADR 0128): обёртки размещения общей роли. Их вывод — не обход, если
 * обёртка сама читает свою роль через резолвер или её контекст.
 */
const ROLE_WRAPPERS = new Map([
  ['RoleField', 'Field'],
  ['Alert', 'Alert'],
  ['Bubble', 'Bubble'],
  ['CellIssue', 'CellIssue'],
  ['ExpandButton', 'IconButton'],
  ['LinearProgress', 'LinearProgress'],
  ['PopupEmptyState', 'EmptyState'],
  ['PopupNavItem', 'NavigationItem'],
  ['MenuSurface', 'MenuSurface'],
  ['MenuGroup', 'MenuGroupLabel'],
  ['MenuRow', 'MenuItemContent'],
  ['Skeleton', 'Skeleton'],
  ['StatusBarCount', 'StatusBarCount'],
  ['StatusIcon', 'StatusIcon'],
  ['ToolbarButton', 'ToolbarButton'],
])

const contextReaders = new Map<
  string,
  readonly [directory: string, reader: string]
>([
  ['Alert', ['alert/src', 'useOptionalRoleComponent']],
  ['Field', ['field/src/control', 'useContext']],
  ['Skeleton', ['skeleton/src', 'useContext']],
  ['Button', ['button/src', 'useRoleComponent']],
  ['IconButton', ['icon-button/src', 'useRoleComponent']],
  ['Bubble', ['bubble/src', 'useRoleComponent']],
  ['Tooltip', ['tooltip/src', 'useOptionalRoleComponent']],
  ['PopoverSurface', ['popup/src/popover', 'useContext']],
  ['NavigationItem', ['popup/src/levels', 'useRoleComponent']],
  ['MenuSurface', ['popup/src/menu', 'useContext']],
  ['MenuGroupLabel', ['popup/src/menu', 'useOptionalRoleComponent']],
  ['MenuItemContent', ['popup/src/menu', 'useOptionalRoleComponent']],
  ['EmptyState', ['stub/src', 'useRoleComponent']],
])

function readsRoleContext(
  call: ts.CallExpression,
  checker: ts.TypeChecker,
  role: string,
  directory: string,
  reader: string,
) {
  const [context] = call.arguments
  if (
    !context ||
    !ts.isIdentifier(context) ||
    !ts.isIdentifier(call.expression)
  )
    return false
  const hookSymbol = checker.getSymbolAtLocation(call.expression)
  const hook = hookSymbol?.declarations?.[0]
  if (!hook || !ts.isImportSpecifier(hook)) return false
  if (reader === 'useContext') {
    const source = hook.parent.parent.parent.moduleSpecifier
    if (
      (hook.propertyName ?? hook.name).text !== 'useContext' ||
      !ts.isStringLiteral(source) ||
      source.text !== 'react'
    )
      return false
  } else {
    const target = checker.getAliasedSymbol(hookSymbol)
    if (
      target.name !== reader ||
      !target.valueDeclaration ||
      filePath(target.valueDeclaration.getSourceFile().fileName) !==
        'ui/roles/src/useRoleComponent.ts'
    )
      return false
  }
  const imported = checker.getSymbolAtLocation(context)
  if (!imported || !(imported.flags & ts.SymbolFlags.Alias)) return false
  const symbol = checker.getAliasedSymbol(imported)
  return (
    symbol.name === role + 'Context' &&
    !!symbol.valueDeclaration &&
    filePath(symbol.valueDeclaration.getSourceFile().fileName) ===
      `ui/${directory}/${role}Context.ts`
  )
}

/** Проверяем чтение роли в самой обёртке. */
function resolvesRole(
  declaration: ts.Node,
  role: string | undefined,
  checker?: ts.TypeChecker,
): boolean {
  if (!role) return false
  const context = contextReaders.get(role)
  let found = false
  const visit = (node: ts.Node) => {
    if (found) return
    if (
      context &&
      checker &&
      ts.isCallExpression(node) &&
      readsRoleContext(node, checker, role, ...context)
    ) {
      found = true
      return
    }
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0]) &&
      node.arguments[0].text === role &&
      (node.expression.text === 'useUiComponent' ||
        node.expression.text === 'useOptionalUiComponent')
    ) {
      found = true
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(declaration)
  return found
}

// ADR 0480. Both plugins pass the resolved TimeField to Clock. Only the
// fallback after the early return may render the built-in clock.
function isClockFallback(node: ts.Node) {
  while (ts.isParenthesizedExpression(node.parent)) node = node.parent
  const result = node.parent
  if (!ts.isReturnStatement(result) || !ts.isBlock(result.parent)) return false
  const clock = result.parent.parent
  if (!ts.isFunctionDeclaration(clock) || clock.name?.text !== 'Clock')
    return false
  const param = clock.parameters[0]?.name
  if (
    !param ||
    !ts.isObjectBindingPattern(param) ||
    !param.elements.some(p => !p.propertyName && p.name.getText() === 'control')
  )
    return false
  return result.parent.statements.some(statement => {
    if (
      statement.pos >= result.pos ||
      !ts.isIfStatement(statement) ||
      statement.expression.getText() !== 'control' ||
      !ts.isReturnStatement(statement.thenStatement)
    )
      return false
    const view = statement.thenStatement.expression
    return (
      !!view &&
      ts.isJsxSelfClosingElement(view) &&
      view.tagName.getText() === 'ProductClock' &&
      view.attributes.properties.some(
        attr =>
          ts.isJsxAttribute(attr) &&
          attr.name.getText() === 'control' &&
          attr.initializer &&
          ts.isJsxExpression(attr.initializer) &&
          attr.initializer.expression?.getText() === 'control',
      )
    )
  })
}

// ADR 0326. Only the matching role implementation owns each primitive.
function rolePart(
  node: ts.Node,
  primitive: string,
  declaration: ts.Declaration,
  checker: ts.TypeChecker,
) {
  const source = filePath(node.getSourceFile().fileName)
  if (
    primitive === 'SearchField' &&
    (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node))
  ) {
    // Grid searches must opt into Field. Standalone UI controls retain their own input.
    return (
      filePath(declaration.getSourceFile().fileName) ===
        'ui/field/src/search/SearchField.tsx' &&
      (source.startsWith('ui/') ||
        node.attributes.properties.some(
          attr =>
            ts.isJsxAttribute(attr) &&
            attr.name.getText() === 'gridField' &&
            !attr.initializer,
        )) &&
      resolvesRole(declaration, 'Field', checker)
    )
  }
  if (
    source === 'plugins/calendar/src/controls.tsx' &&
    primitive === 'TimeField'
  )
    return isClockFallback(node)
  if (source !== 'ui/popup/src/menu/MenuParts.tsx') return false
  const wrapper =
    primitive === 'PopupSurface'
      ? 'MenuSurface'
      : primitive === 'PopupGroup'
        ? 'MenuGroup'
        : primitive === 'PopupItem' || primitive === 'PopupItemMark'
          ? 'MenuRow'
          : undefined
  if (!wrapper) return false
  const owner = ts.findAncestor(
    node,
    ancestor =>
      (ts.isFunctionDeclaration(ancestor) ||
        ts.isFunctionExpression(ancestor)) &&
      ancestor.name?.text === wrapper,
  )
  return !!owner && resolvesRole(owner, ROLE_WRAPPERS.get(wrapper), checker)
}

// ADR 0301. Tooltip defers the surface role until its popup mounts. Follow
// the actual JSX binding and lazy default export, never just the file name.
function resolvesTooltipSurface(declaration: ts.Node, checker: ts.TypeChecker) {
  if (
    filePath(declaration.getSourceFile().fileName) !==
    'ui/tooltip/src/Tooltip.tsx'
  )
    return false
  function visit(node: ts.Node): boolean {
    if (
      ts.isJsxSelfClosingElement(node) &&
      ts.isPropertyAccessExpression(node.tagName) &&
      node.tagName.name.text === 'Component'
    ) {
      const popup = checker.getSymbolAtLocation(
        node.tagName.expression,
      )?.valueDeclaration
      if (!popup || !ts.isVariableDeclaration(popup) || !popup.initializer)
        return false
      const init = popup.initializer
      if (
        !ts.isCallExpression(init) ||
        init.expression.getText() !== 'preloadable'
      )
        return false
      return !!ts.forEachChild(init, findSurface)
    }
    return !!ts.forEachChild(node, visit)
  }
  function findSurface(node: ts.Node): boolean {
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0]
    ) {
      const module = checker.getSymbolAtLocation(node.arguments[0])
      if (!module) return false
      let symbol = checker
        .getExportsOfModule(module)
        .find(entry => entry.name === 'default')
      if (symbol && symbol.flags & ts.SymbolFlags.Alias)
        symbol = checker.getAliasedSymbol(symbol)
      const target = symbol?.valueDeclaration
      return (
        !!target &&
        filePath(target.getSourceFile().fileName) ===
          'ui/tooltip/src/TooltipImpl.tsx' &&
        resolvesRole(target, 'Tooltip', checker)
      )
    }
    return !!ts.forEachChild(node, findSurface)
  }
  return visit(declaration)
}

// The compound root delegates its surface to the exported Content member (ADR 0335).
function resolvesPopoverSurface(declaration: ts.Node, checker: ts.TypeChecker) {
  if (!ts.isVariableDeclaration(declaration) || !declaration.initializer)
    return false
  const init = declaration.initializer
  if (
    !ts.isCallExpression(init) ||
    init.expression.getText() !== 'Object.assign'
  )
    return false
  const members = init.arguments[1]
  if (!members || !ts.isObjectLiteralExpression(members)) return false
  const content = members.properties.find(
    member => member.name?.getText() === 'Content',
  )
  if (!content || !ts.isShorthandPropertyAssignment(content)) return false
  const target =
    checker.getShorthandAssignmentValueSymbol(content)?.valueDeclaration
  return !!target && resolvesRole(target, 'PopoverSurface', checker)
}

// Resolve imported view bindings, like static cross-module JSX imports.
// Follow preloadable(() => import('./view').then(m => m.default)) through
// its narrow re-export. The noLib program cannot infer Promise.then types.
function lazyView(target: ts.Node, checker: ts.TypeChecker) {
  if (
    !ts.isPropertyAccessExpression(target) ||
    target.name.text !== 'Component'
  )
    return
  let binding = checker.getSymbolAtLocation(target.expression)
  if (!binding || !(binding.flags & ts.SymbolFlags.Alias)) return
  binding = checker.getAliasedSymbol(binding)
  const declaration = binding?.valueDeclaration
  if (!declaration || !ts.isVariableDeclaration(declaration)) return
  const init = declaration.initializer
  if (
    !init ||
    !ts.isCallExpression(init) ||
    init.expression.getText() !== 'preloadable'
  )
    return
  const factory = init.arguments[0]
  if (
    !factory ||
    !ts.isArrowFunction(factory) ||
    !ts.isCallExpression(factory.body)
  )
    return
  const { expression, arguments: args } = factory.body
  const pick = args[0]
  if (
    !ts.isPropertyAccessExpression(expression) ||
    expression.name.text !== 'then' ||
    !pick ||
    !ts.isArrowFunction(pick) ||
    !ts.isPropertyAccessExpression(pick.body)
  )
    return
  const load = expression.expression
  if (
    !ts.isCallExpression(load) ||
    load.expression.kind !== ts.SyntaxKind.ImportKeyword ||
    !load.arguments[0]
  )
    return
  const module = checker.getSymbolAtLocation(load.arguments[0])
  const name = pick.body.name.text
  const entry =
    module &&
    checker.getExportsOfModule(module).find(item => item.name === name)
  // Only a forwarding export represents a direct UI import at the JSX site.
  return entry?.declarations?.some(ts.isExportSpecifier) ? entry : undefined
}

/** Direct consumers of UI components, resolved to declarations across imports and barrels. */
export function directUiRenders(
  program: ts.Program,
  sources: readonly ts.SourceFile[],
) {
  const checker = program.getTypeChecker()
  const sites: string[] = []
  const exportsByFile = new Map<ts.SourceFile, Set<ts.Symbol>>()
  function exported(source: ts.SourceFile, symbol: ts.Symbol) {
    let symbols = exportsByFile.get(source)
    if (!symbols) {
      const module = checker.getSymbolAtLocation(source)
      symbols = new Set(
        module
          ? checker
              .getExportsOfModule(module)
              .map(entry =>
                entry.flags & ts.SymbolFlags.Alias
                  ? checker.getAliasedSymbol(entry)
                  : entry,
              )
          : [],
      )
      exportsByFile.set(source, symbols)
    }
    return symbols.has(symbol)
  }
  for (const source of sources) {
    function visit(node: ts.Node, owner: string) {
      if (
        (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) &&
        node.name &&
        ts.isIdentifier(node.name)
      ) {
        owner = node.name!.getText(source)
      }
      let target: ts.Node | undefined
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))
        target = node.tagName
      if (ts.isCallExpression(node)) {
        let callee = checker.getSymbolAtLocation(node.expression)
        if (callee && callee.flags & ts.SymbolFlags.Alias)
          callee = checker.getAliasedSymbol(callee)
        if (callee?.name === 'createElement') target = node.arguments[0]
      }
      if (
        ts.isPropertyAssignment(node) &&
        node.name.getText(source) === 'component'
      )
        target = node.initializer
      if (target) {
        let symbol =
          lazyView(target, checker) ?? checker.getSymbolAtLocation(target)
        if (symbol && symbol.flags & ts.SymbolFlags.Alias)
          symbol = checker.getAliasedSymbol(symbol)
        const declaration = symbol?.valueDeclaration
        if (declaration) {
          const path = filePath(declaration.getSourceFile().fileName)
          if (
            (path.startsWith('ui/') ||
              path.startsWith('grid/rendering/src/controls/') ||
              /^plugins\/(?:features\/)?[^/]+\/src\/controls\//.test(path)) &&
            exported(declaration.getSourceFile(), symbol!) &&
            /^[A-Z][a-z]/.test(symbol!.name) &&
            path.endsWith('.tsx') &&
            !path.startsWith('ui/icons/') &&
            path !== 'grid/rendering/src/controls/components.tsx' &&
            !(
              path === 'ui/locale/src/UiLocaleProvider.tsx' &&
              symbol!.name === 'UiLocaleProvider'
            ) &&
            !(
              path === 'ui/popup/src/surface/PortalLanguage.tsx' &&
              symbol!.name === 'PortalLanguage'
            ) &&
            !path.startsWith('ui/theme/') &&
            !(
              roleDirOf(path) &&
              roleDirOf(path) === roleDirOf(filePath(source.fileName))
            ) &&
            !rolePart(node, symbol!.name, declaration, checker) &&
            !(
              symbol!.name === 'Popover' &&
              resolvesPopoverSurface(declaration, checker)
            ) &&
            !resolvesRole(
              declaration,
              ROLE_WRAPPERS.get(symbol!.name),
              checker,
            ) &&
            !(
              symbol!.name === 'Tooltip' &&
              resolvesTooltipSurface(declaration, checker)
            )
          ) {
            sites.push(
              filePath(source.fileName) +
                ' | ' +
                owner +
                ' | ' +
                symbol!.name +
                ' | ' +
                path,
            )
          }
        }
      }
      ts.forEachChild(node, child => visit(child, owner))
    }
    visit(source, 'module')
  }
  return sites.sort()
}

export function currentUiRenders() {
  const files = directories.flatMap(dir =>
    ts.sys.readDirectory(
      resolve(root, dir),
      ['.ts', '.tsx'],
      ['**/__tests__/**', '**/test/**'],
    ),
  )
  const program = ts.createProgram(files, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noLib: true,
    types: [],
    skipLibCheck: true,
  })
  const paths = new Set(files.map(filePath))
  return directUiRenders(
    program,
    program.getSourceFiles().filter(s => paths.has(filePath(s.fileName))),
  )
}
