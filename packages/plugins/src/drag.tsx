import { OverlayHeadCell } from '../../../libs/plugins/dnd/src/OverlayHeadCell'
import { renderRowCloud } from '../../../libs/plugins/dnd/src/OverlayBodyRow'
import { BodyBoundary } from '../../../libs/plugins/features/row-dragging/src/BodyBoundary'
import { HeadBoundary } from '../../../libs/plugins/features/column-dragging/src/HeadBoundary'
import { createRowDragging } from '../../../libs/plugins/features/row-dragging/src/registry'
import { createColumnDragging } from '../../../libs/plugins/features/column-dragging/src/registry'

export const rowDragging = /* @__PURE__ */ createRowDragging(props => (
  <BodyBoundary {...props} renderCloud={renderRowCloud} />
))
export const columnDragging = /* @__PURE__ */ createColumnDragging(
  ({ leftHeaderSlot, rightHeaderSlot, ...props }) => (
    <HeadBoundary
      {...props}
      renderCloud={header => (
        <OverlayHeadCell
          header={header}
          leftHeaderSlot={leftHeaderSlot}
          rightHeaderSlot={rightHeaderSlot}
        />
      )}
    />
  ),
)
export type { RowDraggingOptions } from '../../../libs/plugins/features/row-dragging/src/types'
export type { ColumnDraggingOptions } from '../../../libs/plugins/features/column-dragging/src/registry'
export type {
  RowDragEnd,
  RowDraggingHooks,
} from '../../../libs/plugins/features/row-dragging/src/types'
export type { ColumnDraggingHooks } from '../../../libs/plugins/features/column-dragging/src/types'
export { ROW_DRAGGING_COLUMN_ID } from '../../../libs/plugins/features/row-dragging/src/rowDraggingColumn'
