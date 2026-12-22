// Справочник API (ADR 0113 §5, DC7): один конфиг TypeDoc для сборки сайта
// (`starlight-typedoc`) и строгой проверки `docs:api` — предупреждение роняет сборку.

/** Типы внутри публичных сигнатур, которые намеренно не экспортируются, — с причиной. */
const INTERNAL = {
  // ADR 0470–0473. Public adapter types are indexed through UiRoleProps and UiComponents.
  'libs/grid/rendering/src/controls/components.tsx:SkeletonRole':
    'roles with a measurable placeholder',
  'libs/ui/roles/src/roleTypes.ts:UiRoleComponent':
    'ref-compatible component signature',
  'libs/grid/rendering/src/controls/components.tsx:UiSkeletonGeometry':
    'inferred through the adapter skeleton property',
  'libs/grid/rendering/src/controls/CellIssue/CellIssue.types.ts:CellIssueProps':
    'cell issue role only',
  'libs/grid/rendering/src/controls/Question/Question.types.ts:QuestionProps':
    'confirmation role only',
  'libs/grid/rendering/src/controls/StatusIcon/StatusIcon.types.ts:StatusIconProps':
    'status icon role only',
  // Фичи ядра в карте `GridFeatures`: устройство сборки, не API (ADR 0164).
  actionStatusFeature: 'core feature map',
  commonFeature: 'core feature map',
  draftsFeature: 'core feature map',
  failuresFeature: 'core feature map',
  flashFeature: 'core feature map',
  highlightFeature: 'core feature map',
  scrollToRowFeature: 'core feature map',
  serverActionFeature: 'core feature map',
  MergeFeatures: 'core feature map',
  // ADR 0449. Public inputs are DefinePluginConfig and the author's options.
  'libs/grid/engine/src/extensions/definePlugin/index.ts:PluginFactory':
    'computes whether factory arguments are required',
  'libs/grid/engine/src/extensions/definePlugin/index.ts:OptionShape':
    'checks the enabled flag',
  'libs/grid/engine/src/extensions/definePlugin/index.ts:PluginOptions':
    'adds enabled to user options',
  'libs/grid/rendering/src/toolbar/composition.tsx:ControlProps':
    'combines native element props with the render override',
  // Внутренности фич моделей строк в типе возврата фабрик.
  OwnSlot: 'row engine stage',
  SortColumn: 'sorting feature internals',
  TypedSortColumn: 'sorting feature internals',
  GroupingColumn: 'grouping feature internals',
  // Значения форматов выгрузки: публичный вход — `exportFormats`.
  csvFormat: 'reached through exportFormats',
  xlsxFormat: 'reached through exportFormats',
  // Служебные типы-вычисления словаря и опций.
  'libs/grid/labels/src/labels.ts:CoreLabelDictionary':
    'core portion of LabelDictionary before plugin keys are added',
  'libs/ui/checkbox/src/checkboxProps.ts:CheckboxRoleProps':
    'CheckboxProps with the ref forwarded by the grid adapter',
  'libs/ui/switch/src/switchProps.ts:SwitchRoleProps':
    'SwitchProps with the ref forwarded by the grid adapter',
  'libs/grid/rendering/src/controls/components.tsx:LookupChoice':
    'A labeled lookup option with an opaque adapter key',
  'libs/grid/engine/src/values/fieldRoles.ts:SelectRoleProps':
    'Grid select adapter',
  'libs/grid/engine/src/values/fieldRoles.ts:CalendarRoleProps':
    'Grid calendar adapter',
  'libs/grid/engine/src/values/fieldRoles.ts:TimeFieldRoleProps':
    'Grid time adapter',
  'libs/ui/field/src/control/FieldContext.ts:FieldRoleProps':
    'Single-line input attributes and native ref for the grid field adapter',
  'libs/ui/field/src/text/textProps.ts:TextAreaRoleProps':
    'TextAreaProps with the ref forwarded by the grid adapter',
  FunctionKeys: 'dictionary type helper',
  RowIdParams: 'useCreateTable params helper',
  // Пропсы Button с ref — служебное пересечение для forwardRef; публичные — ButtonProps.
  ButtonWithRef: 'forwardRef props helper',
  'libs/ui/selection-model/src/index.ts:Limits':
    'selection constraints documented on the owning groups and lists',
  'libs/ui/selection-model/src/index.ts:SelectionProps':
    'discriminated single and multiple selection shared by lists and fields',
  'libs/ui/selection/src/groupKeys.ts:GroupFormProps':
    'conditional name and serializer contract of named choice groups',
  'libs/ui/selection/src/groupKeys.ts:GroupChildren':
    'conditional typed child renderer shared by choice groups',
  'libs/ui/selection/src/choiceProps.ts:ChoiceAttributes':
    'DOM and form attributes shared by Switch, RadioGroup and its items',
  'libs/ui/selection/src/choiceProps.ts:ChoiceRootProps':
    'shared rendering and label props documented on Switch and RadioGroup.Item',
  'libs/ui/selection/src/optionContent.ts:OptionPresentation':
    'internal binding of getOptionContent to each list option type, documented on ListBox, Select and Combobox',
  'libs/ui/selection/src/optionContent.ts:ValuePresentation':
    'single-selection restriction of getValueContent documented on Select and Combobox',
  'libs/ui/selection/src/collection.ts:SearchProps':
    'shared query and selected option types specialized by each field',
  'libs/ui/button-states/src/useButtonStates.ts:ButtonStatesProps':
    'internal pending state shared by buttons and selection triggers',
  FieldInfo:
    'shared label and validation props exposed through individual field props',
  'libs/grid/labels/src/pluginLabels.ts:CountKeys':
    'selects labels with a count parameter for plural forms',
  'libs/grid/labels/src/pluginLabels.ts:NoExtraKeys':
    'checks inferred defaults and parameter keys against the declared labels',
  'libs/grid/labels/src/pluginLabels.ts:LabelParams':
    'maps each label function to a tuple of parameter names',
  'libs/grid/labels/src/pluginLabels.ts:PluginDictionary':
    'plugin portion of LabelDictionary, computed from registered label sets',
  'libs/grid/labels/src/resolveLabels.ts:ExactLabelDictionary':
    'checks extra keys on DataGridProps.localization after inference',
  SlotDeclOf: 'definePlugin type helper',
  // Ключ строки виртуализатора — тип вендора TanStack Virtual (ADR 0143).
  Key: 'vendored TanStack Virtual type',
}

export default {
  name: 'Quarelle API',
  entryPoints: [
    '../../packages/core/src/index.ts',
    '../../packages/plugins/src/index.ts',
    '../../packages/ui/src/index.ts',
  ],
  tsconfig: './tsconfig.typedoc.json',
  excludePrivate: true,
  excludeInternal: true,
  excludeExternals: true,
  readme: './api.md',
  intentionallyNotExported: Object.keys(INTERNAL),
  validation: {
    notExported: true,
    invalidLink: true,
    rewrittenLink: true,
    notDocumented: false,
    unusedMergeModuleWith: true,
  },
}
