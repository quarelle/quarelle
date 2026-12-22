import { panelControl } from '../../../libs/grid/engine/src/panels/panelContext'
/** Complete search field from quickSearch(), including hint and clear actions. */
export const QuickSearch = /* @__PURE__ */ panelControl(
  'QuickSearch',
  'quickSearch',
)
/** Export trigger from dataExport(). */
export const ExportButton = /* @__PURE__ */ panelControl(
  'ExportButton',
  'dataExport',
)
/** Undo the last change tracked by editHistory(). */
export const UndoButton = /* @__PURE__ */ panelControl(
  'UndoButton',
  'editHistory',
)
/** Redo the last undone change tracked by editHistory(). */
export const RedoButton = /* @__PURE__ */ panelControl(
  'RedoButton',
  'editHistory',
)
/** History panel trigger from editHistory(). */
export const HistoryButton = /* @__PURE__ */ panelControl(
  'HistoryButton',
  'editHistory',
)
/** Draft actions from unsavedChanges(). */
export const UnsavedChangesButton = /* @__PURE__ */ panelControl(
  'UnsavedChangesButton',
  'unsavedChanges',
)
/** Failure log trigger from failureLog(). */
export const FailureLogButton = /* @__PURE__ */ panelControl(
  'FailureLogButton',
  'failureLog',
)

/** Selected row count. */
export const SelectedRowsCount = /* @__PURE__ */ panelControl(
  'SelectedRowsCount',
  'rowSelection',
)

/** Matching row count from search or column filters. */
export const FilteredRowsCount = /* @__PURE__ */ panelControl(
  'FilteredRowsCount',
  'columnFiltering',
  'quickSearch',
)

/** Loaded row count. */
export const LoadedRowsCount = /* @__PURE__ */ panelControl(
  'LoadedRowsCount',
  'infiniteScroll',
)

/** Complete page navigation. */
export const Pagination = /* @__PURE__ */ panelControl(
  'Pagination',
  'pagination',
)

/** Table summary trigger. */
export const StatusSummaryButton = /* @__PURE__ */ panelControl(
  'StatusSummaryButton',
  'statusSummary',
)

/** Scroll to the first column. */
export const BackToStartButton = /* @__PURE__ */ panelControl(
  'BackToStartButton',
  'backToTop',
)

/** Scroll to the first row. */
export const BackToTopButton = /* @__PURE__ */ panelControl(
  'BackToTopButton',
  'backToTop',
)
