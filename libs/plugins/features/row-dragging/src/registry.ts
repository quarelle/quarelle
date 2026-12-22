import { attachPluginViews } from '../../../../grid/engine/src/extensions/pluginViews'
/**
 * Запись плагина rowDragging на `definePlugin`. Кастомная фича
 * `rowDraggingFeature` (слайс состояния + row-метод getCanDrag) и служебная
 * колонка-ручка. Обёртка тела, декораторы строки и незагруженной строки встраивают
 * dnd-kit в грид (ADR 0168, §2); dnd-редьюсер — getRowDraggingEvents.
 */
import { rowMover } from './historyMove'
import { definePlugin } from '../../../../grid/engine/src/extensions/definePlugin'
import type { ComponentType } from 'react'
import type { BodyBoundaryProps } from '../../../../grid/engine/src/extensions/pluginWrappers'
import { withWrappers } from '../../../../grid/engine/src/extensions/pluginWrappers'
import { SortablePins } from './SortablePins'
import { DroppablePendingRow } from './DroppablePendingRow'
import { SortableRow } from './SortableRow'
import {
  ROW_DRAGGING_COLUMN_ID,
  getRowDraggingColumn,
} from './rowDraggingColumn'
import { moveRowKeyboardAction, nestRowKeyboardAction } from './keyboardActions'
import {
  rowDraggingFeature,
  rowDraggingInertReason,
} from './rowDraggingFeature'
import { reconcileRowMoves } from './reconcileRowMoves'
import type { RowDraggingOptions } from './types'
import { rowDraggingLabels } from './labels'
import { DEFAULT_ROW_DRAG_EXPAND_DELAY } from './getRowDraggingEvents'

const rowDraggingEntry = definePlugin<RowDraggingOptions>()({
  id: 'rowDragging',
  labels: [rowDraggingLabels],
  actions: {
    drag: labels => rowDraggingLabels(labels).moveRow,
    commitMove: labels => rowDraggingLabels(labels).moveRow,
    dragCancel: labels => rowDraggingLabels(labels).actionDragCancel,
    dragOver: labels => rowDraggingLabels(labels).actionDragOver,
    drop: labels => rowDraggingLabels(labels).actionDrop,
    expandOnHover: labels => rowDraggingLabels(labels).actionExpandOnHover,
    awaitBranch: labels => rowDraggingLabels(labels).actionAwaitBranch,
    'rowDragging.move': labels => rowDraggingLabels(labels).moveRow,
    'rowDragging.nest': labels => rowDraggingLabels(labels).actionNest,
    handleMenu: labels => rowDraggingLabels(labels).actionHandleMenu,
  },
  // Предикат влияет на отрисовку ячеек: новая ссылка — перерисовка (ADR 0039).
  refreshOn: ['canDragRow'],
  features: { rowDraggingFeature },
  hooks: o => ({
    onRowDragEnd: o.onRowDragEnd,
    onRowDragCancel: o.onRowDragCancel,
  }),
  keyboardActions: [moveRowKeyboardAction, nestRowKeyboardAction],
  diagnose: rowDraggingInertReason,
  reconcile: reconcileRowMoves,
  column: {
    id: ROW_DRAGGING_COLUMN_ID,
    make: getRowDraggingColumn,
    side: 'leading',
    order: 0,
    pin: { side: 'start', when: 'with-user' },
    label: labels => rowDraggingLabels(labels).reorderColumn,
  },
  options: o => ({
    enableRowDragging: o.enabled === false ? false : (o.canDragRow ?? true),
    rowDragExpandDelay: o.expandDelay ?? DEFAULT_ROW_DRAG_EXPAND_DELAY,
    rowDragRevertOnReject: o.revertOnReject !== false,
    rowDragReportsMoves: !!o.onRowDragEnd,
    onRowOrderChange: o.onRowOrderChange,
    ...(o.enabled === false ? {} : { rowMover }),
  }),
})

export const createRowDragging = (
  BodyBoundary: ComponentType<BodyBoundaryProps>,
) =>
  withWrappers(
    (options?: RowDraggingOptions) => {
      const entry = rowDraggingEntry(options)
      attachPluginViews(entry, { SortablePins })
      return entry
    },
    {
      bodyBoundary: { id: 'rowDragging', component: BodyBoundary },
      rowDecorator: { id: 'rowDragging', component: SortableRow },
      pendingRowDecorator: {
        id: 'rowDragging',
        component: DroppablePendingRow,
      },
    },
  )
