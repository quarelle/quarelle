/** Типы плагина rowDragging. */
import type { FailedAttempts } from '../../../action-feedback/src/failedAttempts'
import type { Row, Updater } from '../../../../grid/types/src'
import type { SessionCancelReason } from '../../../../grid/engine/src/actions/cancelInteraction'
import type { DragOverlayState } from '../../../drag-preview/src/dragOverlay'
import type { RowDragSession } from '../../../../grid/engine/src/dragSession'

/** Срез сессии перетаскивания строки: поля, которые рисует грид, — у ядра (ADR 0168, §3). */
export interface RowDragOverlayState extends RowDragSession {
  activeId: DragOverlayState
  isExpanded: boolean
  /** Строка под слотом: по ней место выравнивается, когда строки окна сдвинулись. */
  overId: string | null
  /** Группы, раскрытые паузой над ними за сессию (ADR 0109, §3). */
  openedByDelay: readonly string[]
  /** Место недопустимо только до прихода строк ветки серверной модели (ADR 0159, §4). */
  waitsForBranch: boolean
}

export const DEFAULT_ROW_DRAG_OVERLAY_STATE: RowDragOverlayState = {
  activeId: null,
  offsetLeft: 0,
  isExpanded: false,
  acceptable: true,
  fromIndex: null,
  overIndex: null,
  overId: null,
  depth: 0,
  openedByDelay: [],
  waitsForBranch: false,
}

export interface RowDragEnd {
  rowId: string
  dragIndex: number
  hoverIndex: number
  /** Parent after the move; `undefined` — the root. */
  parentId?: string
  /** Parent before the move. */
  previousParentId?: string
  /** Position among siblings after the move. */
  index: number
  /** Position among siblings before the move (ADR 0222, §13). */
  previousIndex: number
  /** The move was made by the edit history: undo or redo (ADR 0222, §13). */
  source?: 'undo' | 'redo'
  /**
   * Server grouping (ADR 0159, §5): the group's grouping column values after the move — column →
   * value.
   */
  groupValues?: Record<string, unknown>
  /** The group's grouping column values before the move. */
  previousGroupValues?: Record<string, unknown>
}

export interface RowDraggingHooks {
  /**
   * A row was reordered (ADR 0112): `dragIndex`/`hoverIndex` are positions among the shown rows
   * before the move, `parentId`/`index` are the parent and the position among siblings after it.
   * A promise shows pending on the handle; a rejected lazy move returns the row.
   */
  onRowDragEnd: (props: RowDragEnd) => void | PromiseLike<unknown>
  /** The drag ended without reordering (ADR 0040, §1). */
  onRowDragCancel?: (end: {
    rowId: string
    reason: SessionCancelReason
  }) => void
}

export interface RowSortableData {
  virtualIndex: number
  row: Row<any, any>
  parentRow?: Row<any, any>
}

/** Отказы переноса: строка → попытка и ошибка (отметка на ручке, ADR 0136). */
export type RowMoveFailed = FailedAttempts

export interface RowDraggingOptions {
  /** `false` disables the plugin. */
  enabled?: boolean
  /** Whether a row can be dragged; any row by default. To disable the plugin — `enabled`. */
  canDragRow?: (row: Row<any, any>) => boolean
  /**
   * Pause over a collapsed group after which it expands, ms; 500 by default, `0` — never expand
   * (ADR 0109).
   */
  expandDelay?: number
  /**
   * A row was moved: its place after the move; a promise shows pending on the handle. In a lazy
   * tree a move isn't allowed without it (ADR 0112).
   */
  onRowDragEnd?: RowDraggingHooks['onRowDragEnd']
  /**
   * Revert the move when the `onRowDragEnd` promise rejects; `true` by default. `false` — the
   * client keeps the new order, a mismatch with the server is allowed (ADR 0114).
   */
  revertOnReject?: boolean
  /** The drag was cancelled: Escape, a drop outside, disallowed on the fly, the row went away (ADR 0040). */
  onRowDragCancel?: RowDraggingHooks['onRowDragCancel']
  /**
   * The new data order after the move — as a function of the previous one (ADR 0120, §4): the
   * application applies it to its `data`.
   */
  onRowOrderChange?: (updater: Updater<any[]>) => void
}
