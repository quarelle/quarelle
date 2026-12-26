/** Hook-слайс плагина rowExpanding. */
import type { Row } from '../../../../grid/types/src'

export type RowExpandPending = Record<string, number>

export interface RowExpandingHooks {
  /**
   * A row was expanded or collapsed. A promise on expand means pending (lazy loading of
   * descendants): a rejection collapses the row back.
   */
  onExpandRow: (
    row: Row<any, any>,
    expanded: boolean,
  ) => void | Promise<unknown>
  /** The row has children that aren't in `subRows`. */
  hasChildren?: (row: Row<any, any>) => boolean
  /**
   * Loads a lazy row's children — on every expand. An array is shown right away, a
   * promise — after waiting.
   */
  loadChildren?: (
    row: Row<any, any>,
    /** `signal` is aborted when the expand is cancelled. */
    context?: { signal: AbortSignal },
  ) => readonly unknown[] | PromiseLike<readonly unknown[]>
}
