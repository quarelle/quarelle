import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { format } from 'prettier'
import { checkUiDefaults } from './ui-defaults.ts'

// TypeScript orders union members by discovery order, which depends on the
// other entry points in TypeDoc's program. Preserve nested unions and aliases.
function stableUnion(text: string) {
  if (!text.includes(' | ')) return text
  const file = ts.createSourceFile(
    'prop.ts',
    'type Prop = ' + text,
    ts.ScriptTarget.Latest,
  )
  const declaration = file.statements[0]
  if (
    !ts.isTypeAliasDeclaration(declaration) ||
    !ts.isUnionTypeNode(declaration.type)
  )
    return text
  return declaration.type.types
    .map(type => type.getText(file))
    .sort()
    .join(' | ')
}

function propertyDocs(field: ts.Symbol) {
  // Intersections also expose React's declaration. Use the local override.
  let description: string | undefined
  for (const declaration of [...(field.declarations ?? [])].reverse()) {
    if (declaration.getSourceFile().isDeclarationFile) continue
    const doc = ts.getJSDocCommentsAndTags(declaration).find(ts.isJSDoc)
    const text = ts.getTextOfJSDocComment(doc?.comment)?.trim()
    if (!text) continue
    description ??= text
    const tags = doc?.tags?.filter(item => item.tagName.text === 'defaultValue')
    if (!tags?.length) continue
    const value = ts.getTextOfJSDocComment(tags[0].comment)?.trim()
    if (!value || tags.length > 1 || !(field.flags & ts.SymbolFlags.Optional)) {
      throw new Error(
        `Invalid @defaultValue for ${field.name} in ${declaration.getSourceFile().fileName}`,
      )
    }
    const literal = /^`([^`]+)`$/.exec(value)
    return {
      description: text,
      defaultValue: literal?.[1] ?? value,
      ...(!literal && { translateDefault: true }),
    }
  }
  if (description) return { description }
  throw new Error(
    'Missing JSDoc for ' +
      field.name +
      ' in ' +
      field.declarations?.[0]?.getSourceFile().fileName,
  )
}

export const uiEntry = fileURLToPath(
  new URL('../../packages/ui/src/index.ts', import.meta.url),
)
export const uiSnapshot = fileURLToPath(
  new URL('./ui-reference/schema.json', import.meta.url),
)

export function uiDocsProgram() {
  return ts.createProgram([uiEntry], {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    types: ['react'],
  })
}

export function uiDocsApi(program = uiDocsProgram()) {
  const checker = program.getTypeChecker()
  const source = program.getSourceFile(uiEntry)
  if (!source)
    throw new Error('Missing UI entry in the TypeScript program: ' + uiEntry)
  const exports = checker.getExportsOfModule(
    checker.getSymbolAtLocation(source)!,
  )
  function symbol(name: string) {
    const entry = exports.find(item => item.name === name)
    if (!entry) throw new Error('Missing /ui export ' + name)
    return checker.getAliasedSymbol(entry)
  }
  const props = (name: string) => checker.getDeclaredTypeOfSymbol(symbol(name))
  const button = props('ButtonProps')
  if (!button.isUnion()) throw new Error('Expected action and link props')
  const link = button.types.find(
    type => !(type.getProperty('href')!.flags & ts.SymbolFlags.Optional),
  )!
  const textLink = checker
    .getTypeOfSymbol(symbol('TextLink'))
    .getCallSignatures()[0].parameters[0]
  const links = props('SegmentedLinksProps')
  const option = checker
    .getTypeOfSymbol(links.getProperty('options')!)
    .getNumberIndexType()!
  function rows(type: ts.Type, native: string[] = [], omit: string[] = []) {
    const fields: Record<
      string,
      {
        type: string
        required: boolean
        detail?: string
        description: string
        defaultValue?: string
        translateDefault?: boolean
      }
    > = {}
    for (const field of type.getProperties()) {
      const name = field.name
      if (omit.includes(name)) continue
      // DOM attributes are grouped by element. Keep explicit overrides and Base UI behavior.
      const inherited = field.declarations?.every(d =>
        d
          .getSourceFile()
          .fileName.replaceAll('\\', '/')
          .includes('/@types/react/'),
      )
      if (inherited && !native.includes(name)) continue
      const required = !(field.flags & ts.SymbolFlags.Optional)
      const value = checker.getTypeOfSymbol(field)
      let summary = checker.typeToString(
        value,
        undefined,
        ts.TypeFormatFlags.NoTruncation,
      )
      if (!required)
        summary = summary
          .replace(/ \| undefined$/, '')
          .replace(/^\((\(.*?=>.*)\)$/, '$1')
      summary = stableUnion(summary)
        .replace(/^(Serialize<(?:K|Value)>)(?: \| \1)+$/, '$1')
        .replaceAll(
          'ReactElement<unknown, string | JSXElementConstructor<any>>',
          'ReactElement',
        )
        .replace('MaxWidth<string | number>', "CSSProperties['maxWidth']")
        .replaceAll('"', "'")
      const typeLabel = summary
        .replace(/^Serialize<(K|Value)>$/, '(key: $1) => string')
        .replace(/^GroupChildren<.*>$/, 'ReactNode | ((Item) => ReactNode)')
        .replace(
          /eventDetails: \{.*?\}\) => void$/,
          'eventDetails: ChangeEventDetails) => void',
        )
      fields[name] = {
        ...propertyDocs(field),
        type: typeLabel,
        required,
        ...(typeLabel === summary ? {} : { detail: summary }),
      }
    }
    return fields
  }
  const textAttributes = [
    'name',
    'placeholder',
    'minLength',
    'maxLength',
    'readOnly',
    'disabled',
    'inputMode',
    'autoComplete',
    'lang',
  ]
  const api = {
    Button: rows(
      button.types.find(type => type !== link)!,
      ['disabled', 'type', 'onClick', 'aria-busy'],
      ['href'],
    ),
    ButtonLink: rows(link, ['target', 'rel', 'download', 'onClick']),
    IconButton: rows(props('IconButtonProps'), [
      'disabled',
      'type',
      'onClick',
      'aria-busy',
      'aria-label',
    ]),
    TextLink: rows(checker.getTypeOfSymbol(textLink), [
      'children',
      'target',
      'rel',
      'download',
      'onClick',
    ]),
    Bubble: rows(props('BubbleProps'), ['lang']),
    Tag: rows(props('TagProps')),
    TagGroup: rows(props('TagGroupProps')),
    TagItem: rows(props('TagItem')),
    Tooltip: rows(props('TooltipProps')),
    Checkbox: rows(props('CheckboxProps')),
    CheckboxGroup: rows(props('CheckboxGroupProps')),
    CheckboxGroupItem: rows(props('CheckboxGroupItemProps')),
    RadioGroup: rows(props('RadioGroupProps'), [
      'children',
      'aria-label',
      'aria-labelledby',
    ]),
    RadioGroupItem: rows(props('RadioGroupItemProps'), ['aria-label']),
    Switch: rows(props('SwitchProps'), ['aria-label', 'id']),
    Segments: rows(props('SegmentsProps')),
    SegmentOption: rows(props('SegmentOption')),
    SegmentedLinks: rows(links),
    LinkOption: rows(option),
    Field: rows(
      props('FieldProps'),
      [
        'value',
        'defaultValue',
        'onChange',
        'placeholder',
        'readOnly',
        'disabled',
        'aria-label',
        'aria-describedby',
      ],
      ['children'],
    ),
    PanelStack: rows(props('PanelStackProps')),
    PanelStackPanel: rows(props('PanelStackPanelProps')),
    PanelStackItem: rows(props('PanelStackItemProps')),
    Alert: rows(props('AlertProps')),
    Skeleton: rows(props('SkeletonProps')),
    Spinner: rows(props('SpinnerProps')),
    Form: rows(props('FormProps'), [
      'children',
      'onSubmit',
      'onReset',
      'noValidate',
    ]),
    NavigationItem: rows(props('NavigationItemProps')),
    ListItem: rows(props('ListItemProps')),
    Menu: rows(props('MenuProps')),
    MenuTrigger: rows(props('MenuTriggerProps')),
    MenuContent: rows(props('MenuContentProps')),
    MenuGroup: rows(props('MenuGroupProps')),
    MenuSection: rows(props('MenuSectionProps')),
    MenuItem: rows(props('MenuItemProps')),
    MenuCheckboxItem: rows(props('MenuCheckboxItemProps')),
    MenuRadioGroup: rows(props('MenuRadioGroupProps')),
    MenuRadioItem: rows(props('MenuRadioItemProps')),
    Popover: rows(props('PopoverProps')),
    PopoverTrigger: rows(props('PopoverTriggerProps')),
    PopoverContent: rows(props('PopoverContentProps')),
    PopoverHeader: rows(props('PopoverHeaderProps')),
    PopoverBody: rows(props('PopoverBodyProps')),
    PopoverFooter: rows(props('PopoverFooterProps')),
    PopoverClose: rows(props('PopoverCloseProps')),
    SearchField: rows(props('SearchFieldProps')),
    TextField: rows(props('TextFieldProps'), textAttributes),
    PhoneField: rows(props('PhoneFieldProps')),
    DateTimeRangeField: rows(props('DateTimeRangeFieldProps')),
    DateRangeField: rows(props('DateRangeFieldProps')),
    DateTimeField: rows(props('DateTimeFieldProps')),
    DateField: rows(props('DateFieldProps')),
    Calendar: rows(props('CalendarProps')),
    TimeField: rows(props('TimeFieldProps')),
    TextAreaPopover: rows(props('TextAreaPopoverProps')),
    TextArea: rows(props('TextAreaProps'), textAttributes),
    NumberField: rows(props('NumberFieldProps'), [
      'name',
      'placeholder',
      'readOnly',
      'disabled',
      'required',
      'lang',
      'aria-label',
      'aria-describedby',
    ]),
    DecimalField: rows(props('DecimalFieldProps'), [
      'name',
      'placeholder',
      'readOnly',
      'disabled',
      'required',
      'lang',
      'aria-label',
      'aria-describedby',
    ]),
    FieldError: rows(props('FieldErrorProps'), ['children', 'id', 'role']),
    Stub: rows(props('StubProps')),
    Select: rows(props('SelectProps')),
    SelectTrigger: rows(props('SelectTriggerProps'), [
      'children',
      'disabled',
      'type',
      'onClick',
      'aria-busy',
      'aria-expanded',
      'aria-haspopup',
      'aria-label',
    ]),
    SelectOption: rows(props('SelectOption')),
    Combobox: rows(props('ComboboxProps')),
    ComboboxOption: rows(props('ComboboxOption')),
    ListBox: rows(props('ListBoxProps')),
    ListBoxOption: rows(props('ListBoxOption')),
    ListBoxSkeleton: rows(props('ListBoxSkeletonProps')),
    EmptyState: rows(props('EmptyStateProps')),
    LoadErrorState: rows(props('LoadErrorStateProps')),
  }
  checkUiDefaults(program, api)
  return api
}

if (import.meta.main) {
  writeFileSync(
    uiSnapshot,
    await format(JSON.stringify(uiDocsApi()), { parser: 'json' }),
  )
}
