import type { Row } from '../../../../grid/types/src'
import type {
  PinPosition,
  RowPinningModelOptions,
} from '../../row-pinning-model/src/types'

export interface RowPinningOptions extends RowPinningModelOptions {
  /** Edges offered by the row menu. */
  sides?: readonly ('top' | 'bottom')[]
  /** Eligibility or the reason why the row cannot be pinned. */
  canPinRow?: (
    row: Row<any, any>,
  ) => boolean | string | Promise<boolean | string>
  /** Confirm an optimistic pin, unpin or move. */
  onRowPin?: (event: {
    rowId: string
    position: PinPosition
    index: number
    previous: PinPosition
    signal: AbortSignal
  }) => void | Promise<void>
}
