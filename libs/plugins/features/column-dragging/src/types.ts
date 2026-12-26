/** Типы плагина columnDragging. */
import type { SessionCancelReason } from '../../../../grid/engine/src/actions/cancelInteraction'
import type { DragOverlayState } from '../../../drag-preview/src/dragOverlay'

export type { DragOverlayState }

export interface ColumnDraggingHooks {
  /**
   * A column was moved; a promise shows pending on the handle, a rejection returns the column
   * to its previous neighbors.
   */
  onColumnDragEnd: (props: {
    /** Index among draggable leaves; for a group — that of its first leaf. */
    dragIndex: number
    hoverIndex: number
    /** The moved node — a leaf or a group. */
    columnId: string
    /** The new leaf order. */
    columnOrder: string[]
  }) => void | PromiseLike<unknown>
  /** The drag ended without reordering. */
  onColumnDragCancel?: (end: {
    columnId: string
    reason: SessionCancelReason
  }) => void
}
