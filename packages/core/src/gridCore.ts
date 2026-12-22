export {
  useCreateTable,
  type UseCreateTableParams,
} from '../../../libs/grid/engine/src/assembly/useCreateTable'
export type { GridFeatures } from '../../../libs/grid/engine/src/assembly/features'
export {
  CellAction,
  type CellActionProps,
} from '../../../libs/grid/rendering/src/ActionPlacement'
export type { SkeletonOptions } from '../../../libs/grid/engine/src/rows/skeletonOptions'
export type { FooterPosition } from '../../../libs/grid/engine/src/footer'
export type { ActiveCell } from '../../../libs/grid/engine/src/navigation/keyboardNavigation'
export type { RefreshOptions } from '../../../libs/grid/engine/src/loadingDisplay'
export type {
  ColumnOption,
  ColumnOptionsDef,
  ColumnLookup,
  LookupContext,
  OptionValue,
} from '../../../libs/grid/engine/src/columns/columnOptions'

// Публичная подсветка строк, ячеек, колонок и диапазонов (ADR 0080, ADR 0152): `table.highlight`.
export type {
  FlashTarget,
  HighlightHandle,
  HighlightOptions,
  HighlightTarget,
  HighlightTone,
  RangeTarget,
} from '../../../libs/grid/engine/src/highlights/highlightFeature'
// Транзакция строк (ADR 0157, ADR 0194): `table.applyRowTransaction` и `onDataChange`.
export type {
  RowTransaction,
  RowTransactionResult,
} from '../../../libs/grid/engine/src/transactions/rowTransactions'
// Запись в ячейки (ADR 0219): `table.writeCells`.
export type {
  CellWrite,
  CellWriteOptions,
  CellWriteReport,
  CellWriteSource,
} from '../../../libs/grid/engine/src/actions/cellWrites'
// Отмена длительных операций (ADR 0153): `table.cancelPending`.
export type {
  CancelPendingFilter,
  PendingKind,
} from '../../../libs/grid/engine/src/actions/cancellation'
// Ожидание и итог действия на ячейке (ADR 0176): `table.runCellAction` и хук контрола.
export {
  useCellPending,
  type RunCellActionOptions,
} from '../../../libs/grid/engine/src/actions/headerActions/cellActions'
// Реестр отказов (ADR 0177): `table.getFailures()`, `onFailure`, отметка ячейки.
export {
  useCellFailure,
  type Failure,
  type FailureReport,
  type FailureTarget,
} from '../../../libs/grid/engine/src/actions/failures/failuresFeature'
// Вспышка итога на цели асинхронного действия (ADR 0134): `table.flashOutcome`.
export type { FlashOutcome } from '../../../libs/grid/engine/src/flashes/flashFeature'
// Прокрутка к строке (ADR 0104): `table.scrollToRow`.
export type {
  ScrollAlign,
  ScrollToRowOptions,
} from '../../../libs/grid/engine/src/scroll/scrollToRowFeature'

// Источник строк тела (ADR 0138): `table.getRowSource()`.
export type {
  RowSource,
  RowWindow,
} from '../../../libs/grid/engine/src/rows/rowSource'

// Реактивность: подписки на состояние идут через атомы TanStack Store.
export {
  useSlice,
  useTableState,
} from '../../../libs/grid/engine/src/state/reactivity'
export { useVisibleViewSettingsSections } from '../../../libs/grid/engine/src/panels/useVisibleViewSettingsSections'

// Запись плагина, которую задаёт автор (ADR 0164).
export type { TablePlugin } from '../../../libs/grid/engine/src/extensions/pluginEntry'
export type {
  HeaderComponentProps,
  CellComponentProps,
  ToolbarComponentProps,
  PluginSlot,
} from '../../../libs/grid/engine/src/assembly/createSlots'
export type {
  ServiceColumn,
  ServiceColumnInfo,
} from '../../../libs/grid/engine/src/assembly/createColumns'
export type {
  KeyboardAction,
  CellKeyboardAction,
  HeaderKeyboardAction,
} from '../../../libs/grid/engine/src/navigation/keyboardActions'
export type {
  ColumnTransform,
  ColumnTransformState,
} from '../../../libs/grid/engine/src/columns/columnTransforms'
export type {
  PluginDiagnostic,
  PluginDiagnose,
  PluginInertReason,
} from '../../../libs/grid/engine/src/extensions/pluginDiagnostics'

// Авторский API плагина: definePlugin + типы пропсов компонентов. Каналы (hooks/state)
// definePlugin подмешивает в компонент пропсами, без кастов.
export {
  definePlugin,
  type DefinePluginConfig,
  readPluginHooks,
  type PluginCellProps,
  type PluginHeaderProps,
  type PluginCellStateProps,
  type PluginCellOwnerProps,
} from '../../../libs/grid/engine/src/extensions/definePlugin'
// Предикат из `refreshOn` при отрисовке — перерисовка по его ответу (ADR 0193).
export { usePredicateResult } from '../../../libs/grid/engine/src/renderVersion'
// Вклад в тело грида для автора плагина: поле `body` у definePlugin (ADR 0173).
export type {
  PluginBody,
  PluginBodyEvents,
  PluginBodyEventTarget,
  PluginBodyOutput,
  PluginCellContext,
  PluginKeyContext,
  PluginKeyEvent,
  PluginKeysBody,
  PluginRootBody,
  PluginRootContext,
  PluginRootHookProps,
  PluginRowContext,
  PluginTargetBody,
} from '../../../libs/grid/engine/src/extensions/bodyContributions'
// Канал действий грида: опция `onDebugAction`, `table.reportAction` и итог промиса (ADR 0125).
export {
  reportOutcome,
  sourceOf,
  type ActionReport,
  type DebugAction,
  type DebugActionSource,
  type OnDebugAction,
} from '../../../libs/grid/engine/src/diagnostics/debugActions'
// Первая загрузка для компонентов слотов: значения из данных — скелетом (ADR 0060, SL21).
export { isSkeletonShown } from '../../../libs/grid/engine/src/rows/skeletonOptions'
// Заглушки пустой таблицы: записи реестра для `definePlugin({ stubs })` и проп `stubs` (ADR 0123).
export type {
  StubAction,
  StubContext,
  StubEntry,
  StubId,
  StubRenderProps,
  StubsOverride,
} from '../../../libs/grid/engine/src/stubs'

// Единый дескриптор действия слота (кебаб-меню): плагины объявляют действия
// данными, ядро решает подачу (инлайн-кнопка или строка меню). `SlotAction<TCtx>`
// — обобщённый дескриптор; `HeaderAction`/`RowAction` — псевдонимы под контекст.
export type {
  ActionTone,
  SlotAction,
  SlotName,
  HeaderAction,
  RowAction,
  ActionMenuDeclaration,
  ContextMenuAction,
  ContextMenuContext,
} from '../../../libs/grid/engine/src/actions/headerActions'

export { DataGrid } from '../../../libs/grid/rendering/src/composition/DataGrid'
export {
  type DataGridProps,
  type GridTableInstance,
} from '../../../libs/grid/rendering/src/dataGridTypes'

export type {
  ColorMode,
  ContrastMode,
} from '../../../libs/grid/rendering/src/theme'
export type { GridThemeTokens } from '../../../libs/grid/rendering/src/theme/themeTokens'

export type { IconReference } from '../../../libs/grid/engine/src/iconReference'
export type {
  GridIcons,
  IconComponent,
} from '../../../libs/grid/rendering/src/icons'

export {
  type GridLabels,
  useLocalization,
  type LabelDictionary,
  type LabelSet,
  type PluginLabels,
  defineLabels,
  DEFAULT_LABELS,
  unknownLabelKeys,
} from '../../../libs/grid/engine/src/localization'

// Types that public signatures reference (ADR 0113, DC7): the API reference links to them.
export type {
  ActionId,
  ActionLabel,
  ActionLabels,
  ActionRef,
} from '../../../libs/grid/engine/src/actions/actions'
export type { CoreOptions } from '../../../libs/grid/engine/src/assembly/commonFeature.types'
export type {
  CoreTableHandlers,
  CoreTableState,
} from '../../../libs/grid/engine/src/assembly/coreState'
export type { ServiceColumnLabel } from '../../../libs/grid/engine/src/assembly/createColumns'
export type {
  BodyEndComponentProps,
  RegisterSlotParams,
  StatusBarComponentProps,
} from '../../../libs/grid/engine/src/assembly/createSlots/types'
export type { DefaultColumnSizing } from '../../../libs/grid/engine/src/assembly/defaultColumn'
export type { DraftKind } from '../../../libs/grid/engine/src/actions/drafts/drafts'
export type { NarrowState } from '../../../libs/grid/engine/src/assembly/effectiveState'
export type { FailureBulk } from '../../../libs/grid/engine/src/actions/failures/failuresFeature'
export type { PluginReconcileContext } from '../../../libs/grid/engine/src/extensions/pluginEntry'
export type {
  ActionPanelControls,
  CellSelectionSummary,
  DisabledResult,
  HeaderActionSlot,
  HeaderMenuItem,
  MenuAction,
  MenuSection,
} from '../../../libs/grid/engine/src/actions/headerActions/types'
export type { KeyboardShortcutDefinition } from '../../../libs/grid/engine/src/input/keyboardShortcut'
export type { KeyboardShortcutsRequest } from '../../../libs/grid/rendering/src/dataGridTypes'
export { shortcutDefinitions as getKeyboardShortcutDefinitions } from '../../../libs/grid/engine/src/navigation/shortcuts'
export type {
  BranchArrival,
  NewRowPlace,
  RowFailure,
  RowListChange,
  RowLoadError,
} from '../../../libs/grid/engine/src/rows/rowSource'
export type {
  StubLoadError,
  StubRender,
} from '../../../libs/grid/engine/src/stubs'
export type { BodyEventHandler } from '../../../libs/grid/engine/src/extensions/bodyContributions'
export type { DataMode } from '../../../libs/grid/engine/src/rows/dataMode'
export type { DataTypeRegistry } from '../../../libs/grid/engine/src/values/dataTypes'
export type { DisabledState } from '../../../libs/grid/engine/src/actions/headerActions/types'
export type { Draft } from '../../../libs/grid/engine/src/actions/drafts/drafts'
export type { KeyboardPlatformOption } from '../../../libs/grid/engine/src/input/keyboardPlatform'
export type { NarrowContext } from '../../../libs/grid/engine/src/assembly/effectiveState'
export type { RowDraftMark } from '../../../libs/grid/engine/src/actions/drafts/drafts'
export type { ShortcutSection } from '../../../libs/grid/engine/src/input/keyboardShortcut'
export type { SkeletonRowsRequest } from '../../../libs/grid/engine/src/assembly/createSlots/types'
export type { WriteLimits } from '../../../libs/grid/engine/src/actions/cellWrites'
export type { DataModeValue } from '../../../libs/grid/engine/src/rows/dataMode'
export type { DataOperation } from '../../../libs/grid/engine/src/rows/dataMode'
export type { DataTypeDefinition } from '../../../libs/grid/engine/src/values/dataTypes'
export type { DraftTarget } from '../../../libs/grid/engine/src/actions/drafts/drafts'
export type { KeyboardPlatform } from '../../../libs/grid/engine/src/input/keyboardPlatform'
export type { PluginServiceColumn } from '../../../libs/grid/engine/src/extensions/definePlugin'
export type { PluginSlotDecl } from '../../../libs/grid/engine/src/extensions/definePlugin/channels'
export type { DataTypeAlign } from '../../../libs/grid/engine/src/values/dataTypes'
export type { DataTypeFormat } from '../../../libs/grid/engine/src/values/dataTypes'
export type { ServiceColumnParts } from '../../../libs/grid/engine/src/extensions/definePlugin'
export type { ServicePresence } from '../../../libs/grid/engine/src/extensions/servicePresence'
export type { PresenceTable } from '../../../libs/grid/engine/src/extensions/servicePresence'
export type {
  WidgetNavigation,
  WidgetTarget,
  WidgetDestination,
  NavigationResult,
  NavigationOrigin,
} from '../../../libs/grid/engine/src/navigation/widgetNavigation'

export {
  useUiComponent,
  type UiComponents,
  type UiRoleProps,
} from '../../../libs/grid/rendering/src/controls/components'
export { Toolbar } from '../../../libs/grid/rendering/src/toolbar/composition'
export { ViewSettingsButton } from '../../../libs/grid/rendering/src/toolbar/viewSettings'
