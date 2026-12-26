// Presence-based композиция: реестр распределён по плагинам, этот
// баррель собирает фабрики-примитивы для входа @quarelle/plugins.
// Центрального статического реестра нет — набор собирает потребитель импортами.

export {
  ROW_SELECTION_COLUMN_ID,
  rowSelection,
  type RowSelectionOptions,
} from '../../../libs/plugins/features/row-selection/src'
export {
  rowSelectionModel,
  type RowSelectionModelOptions,
} from '../../../libs/plugins/features/row-selection-model/src'
export {
  isAllSelection as isRowSelectionAll,
  type RowSelectionAll,
  type RowSelectionBranch,
  type RowSelectionGroup,
  type RowSelectionValue,
} from '../../../libs/grid/engine/src/rows/rowSelectionAll'
export {
  ROW_EXPANDING_COLUMN_ID,
  rowExpanding,
  type RowExpandingOptions,
} from '../../../libs/plugins/features/row-expanding/src'
export {
  rowExpandingModel,
  type RowExpandingModelOptions,
} from '../../../libs/plugins/features/row-expanding-model/src'
export {
  treeLines,
  type TreeLinesOptions,
} from '../../../libs/plugins/features/tree-lines/src'
export {
  textWrap,
  type AutoHeight,
  type TextWrapColumnDef,
  type TextWrapOptions,
} from '../../../libs/plugins/features/text-wrap/src'
export {
  rowGrouping,
  type RowGroupingOptions,
} from '../../../libs/plugins/features/row-grouping/src'
export {
  rowGroupingModel,
  type RowGroupingModelOptions,
} from '../../../libs/plugins/features/row-grouping-model/src'
export {
  ROW_ACTIONS_COLUMN_ID,
  rowActions,
  type RowActionsPluginOptions,
} from '../../../libs/plugins/features/row-actions/src'
export {
  cellEditing,
  type CellEditingOptions,
} from '../../../libs/plugins/features/cell-editing/src'
export {
  cellErrors,
  type CellErrorsOptions,
} from '../../../libs/plugins/features/cell-errors/src'
export {
  valueChangeFlash,
  type ValueChangeFlashColumnDef,
  type ValueChangeFlashOptions,
} from '../../../libs/plugins/features/value-change-flash/src'
export {
  cellSelection,
  type CellSelectionHandleOptions,
  type CellSelectionOptions,
  cellRangesToTsv,
  cellRangesToHtml,
  hasSelectedCells,
} from '../../../libs/plugins/features/cell-selection/src'
export {
  cellSelectionModel,
  type CellSelectionModelOptions,
} from '../../../libs/plugins/features/cell-selection-model/src'
export {
  contextMenu,
  type ContextMenuOptions,
  type CellContextMenuProps,
} from '../../../libs/plugins/features/context-menu/src'

export {
  columnSorting,
  type ColumnSortingOptions,
  type ColumnMultiSortOptions,
} from '../../../libs/plugins/features/column-sorting/src'
export {
  columnSortingModel,
  type ColumnSortingModelOptions,
} from '../../../libs/plugins/features/column-sorting-model/src'
import { withActionMenus } from './actionMenuPlugins'
import { actionMenus as customMenus } from '../../../libs/plugins/features/action-menus/src'
import { columnPinning as pinColumns } from '../../../libs/plugins/features/column-pinning/src'
import { columnAggregation as aggregateColumns } from '../../../libs/plugins/features/column-aggregation/src'
import { rowPinning as pinRows } from '../../../libs/plugins/features/row-pinning/src'
import { headerActionMenu as headerMenu } from '../../../libs/plugins/features/header-action-menu/src'
import { rowActionMenu as rowMenu } from '../../../libs/plugins/features/row-action-menu/src'

/** Provide the built-in menu renderer for custom actions without changing their layout. */
export const actionMenus = /* @__PURE__ */ withActionMenus(customMenus)
export type { ActionMenusOptions } from '../../../libs/plugins/features/action-menus/src'
export const columnPinning = /* @__PURE__ */ withActionMenus(pinColumns)
export const columnAggregation =
  /* @__PURE__ */ withActionMenus(aggregateColumns)
export const rowPinning = /* @__PURE__ */ withActionMenus(pinRows)
export const headerActionMenu = /* @__PURE__ */ withActionMenus(headerMenu)
export const rowActionMenu = /* @__PURE__ */ withActionMenus(rowMenu)
export type { ColumnPinningOptions } from '../../../libs/plugins/features/column-pinning/src'
export {
  columnSizing,
  type ColumnSizingOptions,
} from '../../../libs/plugins/features/column-sizing/src'
export {
  columnVisibility,
  type ColumnVisibilityOptions,
} from '../../../libs/plugins/features/column-visibility/src'

export type { HeaderActionMenuOptions } from '../../../libs/plugins/features/header-action-menu/src'
export type { RowActionMenuOptions } from '../../../libs/plugins/features/row-action-menu/src'
export type {
  RowActionMenuProps,
  HeaderActionMenuProps,
} from '../../../libs/grid/engine/src/actions/headerActions/types'
export type {
  MenuGroupModel,
  MenuItemModel,
} from '../../../libs/grid/engine/src/actions/menuModel'
export {
  pagination,
  type PaginationOptions,
} from '../../../libs/plugins/features/pagination/src'
export {
  paginationModel,
  type PaginationModelOptions,
} from '../../../libs/plugins/features/pagination-model/src'
export {
  infiniteScroll,
  type InfiniteScrollOptions,
  type InfiniteScrollLoadContext,
} from '../../../libs/plugins/features/infinite-scroll/src'
export {
  backToTop,
  type BackToTopOptions,
} from '../../../libs/plugins/features/back-to-top/src'
export {
  columnTotals,
  type ColumnTotalsOptions,
} from '../../../libs/plugins/features/column-totals/src'
export {
  type ColumnAggregationColumnDef,
  type ColumnAggregationFunction,
  type ColumnAggregationOptions,
  type ColumnAggregationsState,
} from '../../../libs/plugins/features/column-aggregation/src'
export {
  failureLog,
  type FailureLogOptions,
  type ProductFailureLogPanelProps,
  type ProductFailureLogEntry,
} from '../../../libs/plugins/features/failure-log/src'
export {
  unsavedChanges,
  type UnsavedChangesOptions,
  type ProductDraftEntry,
  type ProductUnsavedChangesPanelProps,
} from '../../../libs/plugins/features/unsaved-changes/src'
export {
  editHistory,
  useEditHistory,
  type EditHistoryOptions,
  type AppHistoryEntry,
  type EditHistoryChange,
  type EditHistorySource,
  type EditHistoryEntry,
  type EditHistoryState,
} from '../../../libs/plugins/features/edit-history/src'
export {
  serverRowModel,
  type ServerRowModelOptions,
  type ServerRowModelHooks,
  type ServerRowTransaction,
  type ServerRowTransactionResult,
  type ServerRowsRequest,
  type ServerRowsResponse,
  type RefreshRowsOptions,
} from '../../../libs/plugins/features/server-row-model/src'
export {
  columnFiltering,
  type ColumnFilteringOptions,
  type BooleanFilter,
  type ColumnFilterType,
  type ColumnFilterValue,
  type NumberFilter,
  type NumberFilterOperator,
  type TextFilter,
  type TextFilterOperator,
} from '../../../libs/plugins/features/column-filtering/src'
export {
  columnFilteringModel,
  type ColumnFilteringModelOptions,
} from '../../../libs/plugins/features/column-filtering-model/src'
export {
  quickSearch,
  type QuickSearchOptions,
} from '../../../libs/plugins/features/quick-search/src'
export {
  quickSearchModel,
  type QuickSearchModelOptions,
} from '../../../libs/plugins/features/quick-search-model/src'
export {
  dataExport,
  exportFormats,
  type ExportOptions,
  type ExportPanelChoice,
  type ProductExportPanelProps,
  type CsvFormatOptions,
  type XlsxFormatOptions,
  type ExportAllow,
  type ExportColumn,
  type ExportColumnDataType,
  type ExportContent,
  type ExportContext,
  type ExportColumns,
  type ExportData,
  type ExportFormat,
  type ExportPreset,
  type ExportRequest,
  type ExportRows,
  type ExportSettings,
  type ExportValueContext,
} from '../../../libs/plugins/features/data-export/src'
export {
  dataExportModel,
  type DataExportModelOptions,
} from '../../../libs/plugins/features/data-export-model/src'

// Контракт хуков для потребителя (types-mode b): слайсы как примитивы.
export type { ColumnPinningHooks } from '../../../libs/plugins/features/column-pinning/src/types'
export type { ColumnSizingHooks } from '../../../libs/plugins/features/column-sizing/src/types'
export type { ColumnSortingHooks } from '../../../libs/plugins/features/column-sorting/src/types'
export {
  useColumnVisibilityController,
  type ColumnVisibilityItem,
} from '../../../libs/plugins/features/column-visibility/src/useColumnVisibilityController'
export type { ColumnVisibilityHooks } from '../../../libs/plugins/features/column-visibility/src/types'
export type { CheckState as ColumnVisibilityCheckState } from '../../../libs/plugins/features/column-visibility/src/columnTree'
export type { ExportHooks } from '../../../libs/plugins/features/data-export-model/src/types'
export type { RowExpandingHooks } from '../../../libs/plugins/features/row-expanding/src/types'
export type {
  RowSelectionHooks,
  SelectAllScope,
} from '../../../libs/plugins/features/row-selection/src/types'
export type { PaginationHooks } from '../../../libs/plugins/features/pagination/src/types'
export type { InfiniteScrollHooks } from '../../../libs/plugins/features/infinite-scroll/src/types'
export type {
  CellEditingHooks,
  CellEditor,
  CellEditorProps,
  CellEditCancel,
  CellEditCommit,
  EditCancelReason,
  EditSession,
  CellEditingState,
  SubmittedCell,
} from '../../../libs/plugins/features/cell-editing/src/types'
export type { CellErrorsHooks } from '../../../libs/plugins/features/cell-errors/src/types'
export type { SessionCancelReason } from '../../../libs/grid/engine/src/actions/cancelInteraction'
export type {
  ServerActionContext,
  ServerActionResult,
} from '../../../libs/grid/engine/src/actions/serverActions'
export type { ToolbarPlacement } from '../../../libs/plugins/panel-controls/src/toolbarPlacement'
export {
  countViewSettingsValue,
  type ViewSettingsLevel,
  type ViewSettingsPanel,
  type ViewSettingsPanelProps,
  type ViewSettingsSection,
} from '../../../libs/grid/engine/src/panels/viewSettings'

// Types that public signatures reference (ADR 0113, DC7): the API reference links to them.
export type {
  CellsWritten,
  WrittenCell,
  WrittenMove,
  WrittenRow,
} from '../../../libs/grid/engine/src/actions/cellWrites'
export type {
  DataTypeName,
  DateCellValue,
} from '../../../libs/grid/engine/src/values/dataTypes'
export type { ServiceColumnMode } from '../../../libs/grid/engine/src/extensions/servicePresence'
export type {
  ApplyOutcome,
  CellEditBatch,
  CellEditBatchResult,
  EditingCell,
  PendingPackage,
} from '../../../libs/plugins/features/cell-editing/src/types'
export type {
  FillValue,
  ParseClipboard,
} from '../../../libs/plugins/features/cell-selection/src/types'
export type { CellSelectionState } from '../../../libs/plugins/features/cell-selection-model/src/indexSelection'
export type { CellSelectionPredicateCell } from '../../../libs/plugins/features/cell-selection-model/src/registry'
export type { AggregationColumn } from '../../../libs/plugins/features/column-aggregation/src/functions'
export type {
  DateFilter,
  EmptinessFilter,
  NumberBound,
  OptionFilter,
} from '../../../libs/plugins/features/column-filtering-model/src/types'
export type { BuildXlsxOptions } from '../../../libs/plugins/features/data-export-model/src/xlsxBuild'
export type { EditHistoryApplied } from '../../../libs/plugins/features/edit-history/src/history'
export type { PageNumbersMode } from '../../../libs/plugins/features/pagination/src/registry'
export type { CellErrorHook } from '../../../libs/plugins/cell-changes/src/cellHooks'
export type {
  FilterChangeHook,
  SearchChangeHook,
} from '../../../libs/plugins/filtering/src/filtering'
export type { ToolbarPlacementOption } from '../../../libs/plugins/panel-controls/src/toolbarPlacement'
export type { Preloadable } from '../../../libs/runtime/react/src/preloadable'
export type { BuiltInDataType } from '../../../libs/grid/engine/src/values/dataTypes'
export type { CellEditBatchItem } from '../../../libs/plugins/features/cell-editing/src/types'
export type { CellSelectionRange } from '../../../libs/plugins/features/cell-selection-model/src/indexSelection'
export type { ColumnFilterEntry } from '../../../libs/plugins/filtering/src/filtering'
export type { DateFilterPreset } from '../../../libs/plugins/features/column-filtering-model/src/types'
export type { FillContext } from '../../../libs/plugins/features/cell-selection/src/types'
export type { RowInsertBatchItem } from '../../../libs/plugins/features/cell-editing/src/types'
export type { RowPlace } from '../../../libs/grid/engine/src/actions/cellWrites'
export type { SearchScope } from '../../../libs/plugins/filtering/src/filtering'
export type { BUILT_IN_DATA_TYPES } from '../../../libs/grid/engine/src/values/dataTypes'
export {
  rowPinningModel,
  type RowPinningModelOptions,
  type PinPosition,
  type PinnedRowsState,
} from '../../../libs/plugins/features/row-pinning-model/src'
export type { RowPinningOptions } from '../../../libs/plugins/features/row-pinning/src'
export type {
  GetPinnedRows,
  PinnedRowsRequest,
} from '../../../libs/plugins/features/row-pinning-model/src/types'
export type { FeatureController } from '../../../libs/plugins/panel-controls/src/featureController'
export { usePaginationController } from '../../../libs/plugins/features/pagination/src/usePaginationController'
export { useQuickSearchController } from '../../../libs/plugins/features/quick-search/src/useQuickSearchController'
export type {
  ServerActionMarks,
  ServerActionKind,
} from '../../../libs/grid/engine/src/actions/serverActions'
export type { CancelSource } from '../../../libs/grid/engine/src/actions/cancellation'
export {
  statusSummary,
  type StatusSummaryOptions,
} from '../../../libs/plugins/features/status-summary/src'
export type {
  StatusIndicator,
  StatusIndicatorValue,
} from '../../../libs/grid/engine/src/panels/statusIndicators'

export {
  QuickSearch,
  ExportButton,
  UndoButton,
  RedoButton,
  HistoryButton,
  UnsavedChangesButton,
  FailureLogButton,
  SelectedRowsCount,
  FilteredRowsCount,
  LoadedRowsCount,
  Pagination,
  StatusSummaryButton,
  BackToStartButton,
  BackToTopButton,
} from './panelControls'
