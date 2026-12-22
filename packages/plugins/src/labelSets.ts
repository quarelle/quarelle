/**
 * Наборы подписей всех встроенных владельцев (ADR 0182, §9) — для проверки словаря в тесте
 * приложения: `unknownLabelKeys(dictionary, allLabelSets)`. В сборку попадает только по
 * явному импорту. Тип без аннотации: так декларация этого модуля ссылается на `labels.d.ts`
 * всех владельцев, иначе их дополнения `PluginLabels` не доходят до потребителя (AN18).
 */
import type { LabelSet } from '../../../libs/grid/engine/src/localization'
import { statusSummaryLabels } from '../../../libs/plugins/features/status-summary/src/labels'
import { statusIndicatorsLabels } from '../../../libs/plugins/status-indicators/src/labels'
import { objectTargetLabels } from '../../../libs/plugins/object-target/src/labels'
import { backToTopLabels } from '../../../libs/plugins/features/back-to-top/src/labels'
import { cellEditingLabels } from '../../../libs/plugins/features/cell-editing/src/labels'
import { cellSelectionLabels } from '../../../libs/plugins/features/cell-selection/src/labels'
import { columnDraggingLabels } from '../../../libs/plugins/features/column-dragging/src/labels'
import { columnFilteringLabels } from '../../../libs/plugins/features/column-filtering/src/labels'
import { columnPinningLabels } from '../../../libs/plugins/features/column-pinning/src/labels'
import { columnSizingLabels } from '../../../libs/plugins/features/column-sizing/src/labels'
import { columnSortingLabels } from '../../../libs/plugins/features/column-sorting/src/labels'
import { columnAggregationLabels } from '../../../libs/plugins/features/column-aggregation/src/labels'
import { columnVisibilityLabels } from '../../../libs/plugins/features/column-visibility/src/labels'
import { contextMenuLabels } from '../../../libs/plugins/features/context-menu/src/labels'
import { dataExportLabels } from '../../../libs/plugins/features/data-export/src/labels'
import { dataExportModelLabels } from '../../../libs/plugins/features/data-export-model/src/labels'
import { failureLogLabels } from '../../../libs/plugins/features/failure-log/src/labels'
import { editHistoryLabels } from '../../../libs/plugins/features/edit-history/src/labels'
import { infiniteScrollLabels } from '../../../libs/plugins/features/infinite-scroll/src/labels'
import { paginationLabels } from '../../../libs/plugins/features/pagination/src/labels'
import { quickSearchLabels } from '../../../libs/plugins/features/quick-search/src/labels'
import { rowActionsLabels } from '../../../libs/plugins/features/row-actions/src/labels'
import { rowDraggingLabels } from '../../../libs/plugins/features/row-dragging/src/labels'
import { rowExpandingLabels } from '../../../libs/plugins/features/row-expanding/src/labels'
import { rowGroupingLabels } from '../../../libs/plugins/features/row-grouping/src/labels'
import { rowPinningLabels } from '../../../libs/plugins/row-pinning/src/labels'
import { rowSelectionLabels } from '../../../libs/plugins/features/row-selection/src/labels'
import { rowSelectionModelLabels } from '../../../libs/plugins/features/row-selection-model/src/labels'
import { serverRowModelLabels } from '../../../libs/plugins/features/server-row-model/src/labels'
import { unsavedChangesLabels } from '../../../libs/plugins/features/unsaved-changes/src/labels'
import { calendarLabels } from '../../../libs/plugins/calendar/src/labels'
import { filteringLabels } from '../../../libs/plugins/filtering/src/labels'
import { optionsLabels } from '../../../libs/plugins/options/src/labels'

export const allLabelSets = [
  statusSummaryLabels,
  statusIndicatorsLabels,
  objectTargetLabels,
  backToTopLabels,
  cellEditingLabels,
  cellSelectionLabels,
  columnDraggingLabels,
  columnFilteringLabels,
  columnPinningLabels,
  columnSizingLabels,
  columnSortingLabels,
  columnAggregationLabels,
  columnVisibilityLabels,
  contextMenuLabels,
  dataExportLabels,
  dataExportModelLabels,
  failureLogLabels,
  editHistoryLabels,
  infiniteScrollLabels,
  paginationLabels,
  quickSearchLabels,
  rowActionsLabels,
  rowDraggingLabels,
  rowExpandingLabels,
  rowGroupingLabels,
  rowPinningLabels,
  rowSelectionLabels,
  rowSelectionModelLabels,
  serverRowModelLabels,
  unsavedChangesLabels,
  calendarLabels,
  filteringLabels,
  optionsLabels,
] as const satisfies readonly LabelSet[]

// Типы наборов подписей — для справочника API (ADR 0113, DC7).
export type { StatusSummaryLabels } from '../../../libs/plugins/features/status-summary/src/labels'
export type { StatusIndicatorsLabels } from '../../../libs/plugins/status-indicators/src/labels'
export type { ObjectTargetLabels } from '../../../libs/plugins/object-target/src/labels'
export type { BackToTopLabels } from '../../../libs/plugins/features/back-to-top/src/labels'
export type { CalendarLabels } from '../../../libs/plugins/calendar/src/labels'
export type { CellEditingLabels } from '../../../libs/plugins/features/cell-editing/src/labels'
export type { CellSelectionLabels } from '../../../libs/plugins/features/cell-selection/src/labels'
export type { ColumnAggregationLabels } from '../../../libs/plugins/features/column-aggregation/src/labels'
export type { ColumnDraggingLabels } from '../../../libs/plugins/features/column-dragging/src/labels'
export type { ColumnFilteringLabels } from '../../../libs/plugins/features/column-filtering/src/labels'
export type { ColumnPinningLabels } from '../../../libs/plugins/features/column-pinning/src/labels'
export type { ColumnSizingLabels } from '../../../libs/plugins/features/column-sizing/src/labels'
export type { ColumnSortingLabels } from '../../../libs/plugins/features/column-sorting/src/labels'
export type { ColumnVisibilityLabels } from '../../../libs/plugins/features/column-visibility/src/labels'
export type { ContextMenuLabels } from '../../../libs/plugins/features/context-menu/src/labels'
export type { DataExportLabels } from '../../../libs/plugins/features/data-export/src/labels'
export type { DataExportModelLabels } from '../../../libs/plugins/features/data-export-model/src/labels'
export type { EditHistoryLabels } from '../../../libs/plugins/features/edit-history/src/labels'
export type { FailureLogLabels } from '../../../libs/plugins/features/failure-log/src/labels'
export type { FilteringLabels } from '../../../libs/plugins/filtering/src/labels'
export type { InfiniteScrollLabels } from '../../../libs/plugins/features/infinite-scroll/src/labels'
export type { OptionsLabels } from '../../../libs/plugins/options/src/labels'
export type { PaginationLabels } from '../../../libs/plugins/features/pagination/src/labels'
export type { QuickSearchLabels } from '../../../libs/plugins/features/quick-search/src/labels'
export type { RowActionsLabels } from '../../../libs/plugins/features/row-actions/src/labels'
export type { RowDraggingLabels } from '../../../libs/plugins/features/row-dragging/src/labels'
export type { RowExpandingLabels } from '../../../libs/plugins/features/row-expanding/src/labels'
export type { RowGroupingLabels } from '../../../libs/plugins/features/row-grouping/src/labels'
export type { RowPinningLabels } from '../../../libs/plugins/row-pinning/src/labels'
export type { RowSelectionLabels } from '../../../libs/plugins/features/row-selection/src/labels'
export type { RowSelectionModelLabels } from '../../../libs/plugins/features/row-selection-model/src/labels'
export type { ServerRowModelLabels } from '../../../libs/plugins/features/server-row-model/src/labels'
export type { UnsavedChangesLabels } from '../../../libs/plugins/features/unsaved-changes/src/labels'
