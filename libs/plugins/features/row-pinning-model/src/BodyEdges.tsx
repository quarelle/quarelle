import {
  rowSizeOf,
  rowNeedsOf,
  estimatedRowHeightOf,
} from '../../../../grid/engine/src/viewport/rowSizes'
import type { ComponentType, CSSProperties } from 'react'
import { commonOptionsOf } from '../../../../grid/engine/src/assembly/commonFeature'
import { usePluginView } from '../../../../grid/engine/src/extensions/pluginViews'
import type {
  SortablePinsProps,
  BodyEdgesProps,
  RowGeometry,
} from '../../../../grid/engine/src/extensions/pluginWrappers'
import type { PinTable } from './types'
import { pinnedEdges } from './pinnedStage'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { rowPinningLabels } from '../../../row-pinning/src/labels'
import { EdgeBlock } from './EdgeBlock'
import { hasPinLoader, serverPinLoad, retryPinnedRows } from './server'
import { LoadMoreError } from '../../../../grid/rendering/src/controls/LoadMoreError/LoadMoreError'
import styles from './BodyEdges.module.css'

const edgeItems = new WeakMap<object, RowGeometry>()
const edgeItem = (row: object, index: number, size: number): RowGeometry => {
  const previous = edgeItems.get(row)
  if (previous?.index === index && previous.size === size) return previous
  const item = { index, size, start: 0 }
  edgeItems.set(row, item)
  return item
}

export const BodyEdges = ({
  table,
  children,
  renderRow,
  renderSkeletonRow,
  rowHeight,
  stickyRows,
}: BodyEdgesProps) => {
  const t = table as unknown as PinTable
  const renderer = usePluginView<ComponentType<SortablePinsProps>>(
    commonOptionsOf(table).pluginViews,
    'rowDragging/SortablePins',
  )
  const gridLabels = useLocalization()
  const labels = rowPinningLabels(gridLabels)
  const sizeOf = (id: string) =>
    rowSizeOf(rowNeedsOf(table), id, rowHeight, estimatedRowHeightOf(table))
  if (t.options.getRowSource) {
    if (!hasPinLoader(t)) return children
    const load = serverPinLoad(t)
    if (load?.status !== 'ready') {
      const state = t.atoms.rowPinning.get()
      const pendingEdge = (
        ids: string[],
        side: 'top' | 'bottom',
        offset: number,
      ) =>
        ids.length > 0 && (
          <EdgeBlock
            side={side}
            offsetsStickyRows={side === 'top' && stickyRows}
          >
            {ids.map((id, index) =>
              load?.status === 'failed' ? (
                <LoadMoreError
                  key={id}
                  title={gridLabels.rowsLoadFailed}
                  reason={load.error}
                  retryLabel={gridLabels.loadMoreRetry}
                  onRetry={() => retryPinnedRows(t)}
                  navigable={!!table.options.enableKeyboardNavigation}
                />
              ) : (
                <div
                  role="row"
                  aria-busy="true"
                  key={id}
                  className={styles.pending}
                  style={
                    {
                      '--qrl-comp-row-height': sizeOf(id) + 'px',
                    } as CSSProperties
                  }
                >
                  <div
                    role="cell"
                    aria-colspan={table.getVisibleLeafColumns().length}
                  >
                    {renderSkeletonRow(offset + index)}
                  </div>
                </div>
              ),
            )}
          </EdgeBlock>
        )
      return (
        <>
          {pendingEdge(state.top, 'top', 0)}
          {children}
          {pendingEdge(
            state.bottom,
            'bottom',
            state.top.length + table.getRowSource().count(),
          )}
        </>
      )
    }
  }
  const { top, bottom } = pinnedEdges(t)
  const { movePinnedRow } = t.options
  const Renderer =
    renderer &&
    (top.length || bottom.length) &&
    'setRowDragging' in table &&
    table
      .getPluginDiagnostics()
      .some(
        entry =>
          entry.id === 'rowDragging' &&
          (entry.status === 'active' ||
            (entry.status === 'inert' && entry.reason === 'sorting')),
      )
      ? renderer
      : undefined
  const edge = (
    rows: typeof top,
    side: 'top' | 'bottom',
    offset: number,
    description: string,
  ) => {
    const render = (row: (typeof rows)[number], index: number) => {
      const path = [row.id]
      for (
        let parent = row.getParentRow();
        parent;
        parent = parent.getParentRow()
      ) {
        path.unshift(String(parent.groupingValue ?? parent.id))
      }
      return renderRow(
        row,
        edgeItem(row, index + offset, sizeOf(row.id)),
        description,
        path.length > 1 ? path.join(' › ') : undefined,
        !!Renderer && !!movePinnedRow,
      )
    }
    return Renderer && movePinnedRow ? (
      <Renderer
        movePinnedRow={movePinnedRow}
        table={table}
        rows={rows}
        side={side}
        render={render}
      />
    ) : (
      rows.map(render)
    )
  }
  return (
    <>
      {top.length > 0 && (
        <EdgeBlock side="top" offsetsStickyRows={stickyRows}>
          {edge(top, 'top', 0, labels.pinnedTop)}
        </EdgeBlock>
      )}
      {children}
      {bottom.length > 0 && (
        <EdgeBlock side="bottom">
          {edge(
            bottom,
            'bottom',
            top.length + table.getRowSource().count(),
            labels.pinnedBottom,
          )}
        </EdgeBlock>
      )}
    </>
  )
}
