import ts from 'typescript'
import { fileURLToPath } from 'node:url'

type Api = Record<
  string,
  Record<string, { description?: string; defaultValue?: string }>
>

// Bind the public contract to its owner. No expected values are stored here.
// An explicit list also catches a removed initializer, including in a shared hook.
type Source = readonly [
  file: string,
  owner: string,
  section: string,
  properties: string,
]

const sources: Source[] = [
  ['alert/src/Alert.tsx', 'PublicAlert', 'Alert', 'tone'],
  ['alert/src/Alert.tsx', 'Alert', 'Alert', 'shown layout'],
  ['bubble/src/Bubble.tsx', 'BuiltinBubble', 'Bubble', 'tone size'],
  ['bubble/src/Bubble.tsx', 'Bubble', 'Bubble', 'max'],
  [
    'button/src/Button.tsx',
    'ActionButton',
    'Button',
    'variant tooltipWhenDisabled type',
  ],
  ['button/src/Button.tsx', 'ButtonRoot', 'ButtonLink', 'variant'],
  ['calendar/src/time/TimeField.tsx', 'TimeField', 'TimeField', 'step'],
  [
    'calendar/src/date-time/DateTimeField.tsx',
    'DateClock',
    'DateTimeField',
    'step',
  ],
  [
    'calendar/src/date-time/DateTimeRangeField.tsx',
    'RangeClock',
    'DateTimeRangeField',
    'step',
  ],
  ['checkbox/src/CheckboxGroup.tsx', 'Root', 'CheckboxGroup', 'defaultValue'],
  ['combobox/src/Combobox.tsx', 'Combobox', 'Combobox', 'selectedOptions'],
  ['field/src/TextField.tsx', 'TextField', 'TextField', 'type clearable'],
  ['field/src/control/Field.tsx', 'Field', 'Field', 'render'],
  [
    'field/src/phone/PhoneField.tsx',
    'PhoneField',
    'PhoneField',
    'clearable defaultValue',
  ],
  [
    'field/src/text/useTextControl.ts',
    'useTextControl',
    'TextField',
    'defaultValue',
  ],
  [
    'field/src/text/useTextControl.ts',
    'useTextControl',
    'TextArea',
    'defaultValue',
  ],
  [
    'field/src/text-area-popover/TextAreaPopover.tsx',
    'TextAreaPopover',
    'TextAreaPopover',
    'width maxHeight rows',
  ],
  [
    'icon-button/src/IconButton.tsx',
    'IconButton',
    'IconButton',
    'type tooltipWhenDisabled variant shape size indicator indicatorTone',
  ],
  ['list-box/src/ListBox.tsx', 'ListBoxView', 'ListBox', 'query'],
  [
    'numeric-field/src/NumberField.tsx',
    'NumericInput',
    'NumberField',
    'defaultValue useGrouping minFractionDigits showStepper',
  ],
  [
    'numeric-field/src/NumberField.tsx',
    'NumericInput',
    'DecimalField',
    'defaultValue useGrouping showStepper',
  ],
  [
    'popup/src/levels/PopupNavItem.tsx',
    'NavigationRow',
    'NavigationItem',
    'direction disabled',
  ],
  ['popup/src/menu/Menu.tsx', 'Root', 'Menu', 'defaultOpen'],
  ['popup/src/menu/Menu.tsx', 'Item', 'MenuItem', 'closeOnSelect'],
  [
    'popup/src/menu/Menu.tsx',
    'CheckboxItem',
    'MenuCheckboxItem',
    'closeOnSelect',
  ],
  ['popup/src/menu/Menu.tsx', 'RadioItem', 'MenuRadioItem', 'closeOnSelect'],
  [
    'popup/src/panel-stack/PanelStack.tsx',
    'Root',
    'PanelStack',
    'keepMounted defaultPath',
  ],
  [
    'popup/src/popover/Popover.tsx',
    'Content',
    'PopoverContent',
    'side align width',
  ],
  [
    'search-field/src/SearchField.tsx',
    'SearchField',
    'SearchField',
    'defaultValue showIcon',
  ],
  [
    'segments/src/SegmentedLinks.tsx',
    'SegmentedLinks',
    'SegmentedLinks',
    'aria-current',
  ],
  ['select/src/Select.tsx', 'Select', 'Select', 'selectedOptions'],
  [
    'select-trigger/src/SelectTrigger.tsx',
    'SelectTrigger',
    'SelectTrigger',
    'type variant',
  ],
  ['skeleton/src/Skeleton.tsx', 'StockSkeleton', 'Skeleton', 'shape animation'],
  ['skeleton/src/Skeleton.tsx', 'Skeleton', 'Skeleton', 'animation'],
  ['spinner/src/Spinner.tsx', 'Spinner', 'Spinner', 'size'],
  ['stub/src/Stub.tsx', 'Stub', 'Stub', 'size'],
  ['stub/src/Stub.tsx', 'Stub', 'EmptyState', 'size'],
  ['stub/src/Stub.tsx', 'Stub', 'LoadErrorState', 'size'],
  ['switch/src/Switch.tsx', 'Switch', 'Switch', 'defaultChecked'],
  [
    'tooltip/src/Tooltip.tsx',
    'Tooltip',
    'Tooltip',
    'disabled side delayDuration overflowOnly longPress defaultOpen interactive closeDelay',
  ],
  [
    'tooltip/src/TooltipImpl.tsx',
    'TooltipPopup',
    'Tooltip',
    'sideOffset avoidCollisions arrow',
  ],
]

function component(file: ts.SourceFile, name: string) {
  for (const statement of file.statements) {
    if (
      ts.isFunctionDeclaration(statement) &&
      statement.name?.text === name &&
      statement.body
    )
      return statement
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== name)
        continue
      let expr = declaration.initializer
      while (
        expr &&
        ts.isCallExpression(expr) &&
        ts.isIdentifier(expr.expression) &&
        ['memo', 'forwardRef'].includes(expr.expression.text)
      )
        expr = expr.arguments[0]
      if (expr && (ts.isArrowFunction(expr) || ts.isFunctionExpression(expr)))
        return expr
    }
  }
}

function valueOf(
  node: ts.Expression,
  checker: ts.TypeChecker,
): string | undefined {
  if (ts.isStringLiteralLike(node)) return "'" + node.text + "'"
  if (ts.isNumericLiteral(node)) return node.text
  if (ts.isArrayLiteralExpression(node) && !node.elements.length) return '[]'
  if (ts.isParenthesizedExpression(node))
    return valueOf(node.expression, checker)
  if (
    [
      ts.SyntaxKind.TrueKeyword,
      ts.SyntaxKind.FalseKeyword,
      ts.SyntaxKind.NullKeyword,
    ].includes(node.kind)
  )
    return node.getText()
  if (ts.isIdentifier(node)) {
    const decl = checker.getSymbolAtLocation(node)?.valueDeclaration
    if (decl && ts.isBindingElement(decl) && ts.isParameter(decl.parent.parent))
      return (decl.propertyName ?? decl.name).getText()
    if (
      decl &&
      ts.isVariableDeclaration(decl) &&
      ts.isVariableDeclarationList(decl.parent) &&
      decl.parent.flags & ts.NodeFlags.Const
    ) {
      const type = checker.getTypeAtLocation(decl)
      if (type.isNumberLiteral()) return String(type.value)
      if (type.isStringLiteral()) return "'" + type.value + "'"
    }
  }
  if (ts.isConditionalExpression(node)) {
    const test = valueOf(node.condition, checker),
      yes = valueOf(node.whenTrue, checker),
      no = valueOf(node.whenFalse, checker)
    if (test && yes && no) return test + ' ? ' + yes + ' : ' + no
  }
}

type Component = NonNullable<ReturnType<typeof component>>

function bindings(fn: Component, owner: string, checker: ts.TypeChecker) {
  const values = new Map<string, ts.Expression[]>()
  function record(key: string, node: ts.Expression) {
    const list = values.get(key) ?? []
    list.push(node)
    values.set(key, list)
  }
  function destructure(name: ts.BindingName) {
    if (!ts.isObjectBindingPattern(name)) return
    for (const el of name.elements) {
      const prop = el.propertyName ?? el.name
      if (el.initializer && (ts.isIdentifier(prop) || ts.isStringLiteral(prop)))
        record(prop.text, el.initializer)
    }
  }
  for (const param of fn.parameters) destructure(param.name)
  // Distinguish references captured by reset callbacks from shadowing parameters.
  const props = fn.parameters.find(
    p => ts.isIdentifier(p.name) && p.name.text === 'props',
  )
  const isProps = (node: ts.Node) =>
    props &&
    ts.isIdentifier(node) &&
    checker.getSymbolAtLocation(node)?.valueDeclaration === props
  function visit(node: ts.Node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      isProps(node.initializer)
    )
      destructure(node.name)
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken &&
      ts.isPropertyAccessExpression(node.left) &&
      isProps(node.left.expression)
    )
      record(node.left.name.text, node.right)
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'minuteStep' &&
      node.arguments[0]?.getText() === 'props.step'
    ) {
      const step =
        checker.getResolvedSignature(node)?.declaration?.parameters[0]
      if (step && ts.isParameter(step) && step.initializer)
        record('step', step.initializer)
    }
    if (
      owner === 'Field' &&
      ts.isPropertyAssignment(node) &&
      node.name.getText() === 'defaultTagName'
    )
      record('render', node.initializer)
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText()
      const key = owner === 'Skeleton' ? 'animation' : 'type'
      if (tag === jsxTargets.get(owner)) {
        for (const prop of node.attributes.properties) {
          if (!ts.isJsxAttribute(prop) || prop.name.getText() !== key) continue
          const v = prop.initializer
          if (v && ts.isStringLiteral(v)) record(key, v)
          if (v && ts.isJsxExpression(v) && v.expression)
            record(key, v.expression)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  if (fn.body) visit(fn.body)
  return values
}

const jsxTargets = new Map([
  ['Skeleton', 'Placeholder'],
  ['SelectTrigger', 'button'],
  ['ActionButton', 'BaseButton'],
  ['IconButton', 'BaseButton'],
])

export function checkUiDefaults(
  program: ts.Program,
  api: Api,
  rules: readonly Source[] = sources,
) {
  const checker = program.getTypeChecker()
  const errors: string[] = []
  for (const [path, owner, section, keys] of rules) {
    const file =
      program.getSourceFile(
        fileURLToPath(new URL('../../libs/ui/' + path, import.meta.url)),
      ) ?? program.getSourceFile('libs/ui/' + path)
    const fn = file && component(file, owner)
    if (!file || !fn)
      throw new Error('Missing default source: ' + path + '#' + owner)
    const values = bindings(fn, owner, checker)
    for (const key of keys.split(' ')) {
      const id = section + '.' + key
      const documented = api[section]?.[key]?.defaultValue
      const nodes = values.get(key)
      if (!nodes?.length)
        errors.push(id + ' missing initializer in ' + path + '#' + owner)
      for (const node of nodes ?? []) {
        let actual = valueOf(node, checker)
        if (section === 'Field' && key === 'render' && ts.isStringLiteral(node))
          actual = '<' + node.text + ' />'
        if (documented !== undefined && actual === documented) continue
        const source = node.getSourceFile()
        const line =
          source.getLineAndCharacterOfPosition(node.getStart()).line + 1
        errors.push(
          id +
            ' @defaultValue ' +
            (documented ?? '(missing)') +
            ' ≠ ' +
            (actual ?? 'unsupported ' + node.getText()) +
            ' (' +
            source.fileName +
            ':' +
            line +
            ')',
        )
      }
    }
  }
  if (errors.length) throw new Error(errors.join('\n'))
}
