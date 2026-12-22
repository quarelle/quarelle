import { edgeNavigationRows } from './edgeNavigationRows'
import {
  assignPrototypeAPIs,
  assignTableAPIs,
  makeStateUpdater,
} from '@tanstack/react-table'
import type {
  RowData,
  TableFeature,
  TableFeatures,
  Updater,
} from '../../../../grid/types/src'
import { definePlugin } from '../../../../grid/engine/src/extensions/definePlugin'
import { serverRowModelReason } from '../../../../grid/engine/src/extensions/pluginDiagnostics'
import { scrollLayer } from '../../../../grid/engine/src/viewport/scrollStretch'
import { rowsOf } from '../../../../grid/engine/src/rows/rowEngine/rows'
import {
  createPinnedStage,
  dataRowsBeforePinning,
  pinnedEdges,
} from './pinnedStage'

export { hiddenPins } from './pinnedStage'
import { BodyEdges } from './BodyEdges'
import { pinLimitReached } from './capacity'
import { createDataPage } from '../../../../grid/engine/src/rows/rowEngine/engine'
import { withWrappers } from '../../../../grid/engine/src/extensions/pluginWrappers'

import type {
  PinOptions,
  PinPosition,
  PinnedRowsState,
  PinTable,
  RowPinningModelOptions,
} from './types'
import type { Row } from '../../../../grid/types/src'
import { reportAction } from '../../../../grid/engine/src/diagnostics/debugActions'
import { announceLabel } from '../../../../grid/engine/src/accessibility/announcer'
import { logWarn } from '../../../../runtime/diagnostics/src/logger'
import { rowPinningLabels } from '../../../row-pinning/src/labels'
import {
  hasPinLoader,
  reconcilePinnedRows,
  stopPinLoad,
  updatePinnedData,
  serverPinLoad,
} from './server'
import {
  rowSourceOf,
  type RowSource,
} from '../../../../grid/engine/src/rows/rowSource'
import { serverCenter } from './serverCenter'
import { viewportOf } from '../../../../grid/engine/src/scroll/viewport'
import { rowMotionTiming } from '../../../../grid/engine/src/rows/rowMotionTiming'

export type {
  PinPosition,
  PinnedRowsState,
  PinTable,
  RowPinningModelOptions,
} from './types'

/* eslint-disable @typescript-eslint/no-unused-vars -- upstream declaration merging */
declare module '@tanstack/react-table' {
  interface Plugins {
    gridRowPinningFeature: TableFeature
  }
  interface TableState_FeatureMap {
    gridRowPinningFeature: { rowPinning: PinnedRowsState }
  }
  interface TableOptions_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    gridRowPinningFeature: PinOptions
  }
  interface Table_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    gridRowPinningFeature: {
      /** Move a leaf row to an edge, or release it with false. */
      pinRow: (id: string, position: PinPosition, index?: number) => void
    }
  }
  interface Row_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    gridRowPinningFeature: { getIsPinned: () => PinPosition }
  }
}
/* eslint-enable @typescript-eslint/no-unused-vars */

const positionOf = (state: PinnedRowsState, id: string): PinPosition =>
  state.top.includes(id) ? 'top' : state.bottom.includes(id) ? 'bottom' : false

const gridRowPinningFeature: TableFeature = {
  getInitialState: state => ({ rowPinning: { top: [], bottom: [] }, ...state }),
  getDefaultTableOptions: table => ({
    onRowPinningChange: makeStateUpdater('rowPinning', table),
  }),
  constructTableAPIs: table => {
    const t = table as unknown as PinTable
    const pageTable = table as unknown as {
      getPrePaginatedRowModel: () => unknown
    }
    const beforePage = pageTable.getPrePaginatedRowModel
    const project = createPinnedStage(t)
    const dataPage = createDataPage(t)
    const paged = () => !!t.options.pagedRows
    const keep = () => t.options.rowPinVisibility === 'keep'
    // 'keep' takes pins out before the page is cut, so they stay outside the page size.
    // 'hide' cuts the page first and takes its pins out of that page (§3).
    pageTable.getPrePaginatedRowModel = () => {
      const input = beforePage()
      return paged() && keep() ? project(input) : input
    }
    assignTableAPIs('gridRowPinningFeature', table, {
      table_projectDataRows: {
        fn: (base: RowSource) => dataRowsBeforePinning(t, base, dataPage),
      },
      table_projectNavigationRows: {
        fn: (source: RowSource<Row<any, any>>) =>
          edgeNavigationRows(source, pinnedEdges(t)),
      },
      table_projectBodyCenter: {
        fn: (input: unknown) => (paged() && !keep() ? input : project(input)),
      },
      table_projectBodyPage: {
        fn: (page: unknown) => (paged() && !keep() ? project(page) : page),
      },
      table_getBodyEdges: { fn: () => pinnedEdges(t) },
      table_projectServerCenter: {
        fn: (source: RowSource) => serverCenter(t, source),
      },
      table_updatePinnedData: {
        fn: (id: string, updater: Updater<unknown>) =>
          updatePinnedData(t, id, updater),
      },
      table_acceptPinnedBlock: {
        fn: (
          rows: readonly import('../../../../grid/types/src').Row<any, any>[],
        ) => {
          const load = serverPinLoad(t)
          if (load?.status !== 'ready') return
          for (const row of rows)
            if (load.rows.has(row.id)) load.rows.set(row.id, row)
        },
      },
      table_removePinnedData: {
        fn: (ids: ReadonlySet<string>) => {
          const state = t.atoms.rowPinning.get()
          const removed = [...state.top, ...state.bottom].filter(id =>
            ids.has(id),
          )
          if (!removed.length) return
          t.options.onRowPinningChange?.({
            top: state.top.filter(id => !ids.has(id)),
            bottom: state.bottom.filter(id => !ids.has(id)),
          })
          for (const id of removed) {
            announceLabel(t, labels => rowPinningLabels(labels).removed(id))
            reportAction(t, {
              plugin: 'rowPinningModel',
              action: 'unpin',
              source: 'auto',
              detail: { rowId: id, reason: 'removed' },
            })
          }
        },
      },
      table_pinRow: {
        fn: (id: string, position: PinPosition, index?: number) => {
          if (!t.options.enableRowPinning || pinningInert(table)) return
          const state = t.atoms.rowPinning.get()
          const previous = positionOf(state, id)
          if (previous === position && index === undefined) return
          if (position) {
            const row = (
              t.options.getRowSource
                ? t.options.getRowSource(t).byId(id)
                : rowsOf(t, 'core').byId(id)
            ) as
              { subRows: unknown[]; getCanExpand?: () => boolean } | undefined
            if (
              (!row && !previous) ||
              row?.subRows.length ||
              row?.getCanExpand?.()
            )
              return
            if (!previous && pinLimitReached(t, id)) return
          }
          const next = { ...state }
          if (previous)
            next[previous] = state[previous].filter(value => value !== id)
          if (position) {
            const ids = [...next[position]]
            ids.splice(
              index === undefined ? ids.length : Math.max(0, index),
              0,
              id,
            )
            next[position] = ids
          }
          const viewport = viewportOf(table)?.getScrollElement()
          if (viewport?.hasAttribute('data-row-animation')) {
            // The first visible row already sits directly under the header.
            // Moving it into an empty top edge leaves its screen position intact.
            const alreadyAtTop =
              position === 'top' &&
              !previous &&
              !state.top.length &&
              scrollLayer(viewport).top() === 0 &&
              rowSourceOf<{ id: string }>(table).at(0)?.id === id
            if (!alreadyAtTop) {
              const selector = `[data-row-id="${CSS.escape(id)}"]:not([data-sticky-copy])`
              const top = viewport
                .querySelector(selector)
                ?.getBoundingClientRect().top
              if (top !== undefined)
                requestAnimationFrame(() => {
                  const node = viewport.querySelector<HTMLElement>(selector)
                  if (!node?.isConnected) return
                  const delta = top - node.getBoundingClientRect().top
                  if (!delta || Math.abs(delta) > viewport.clientHeight) return
                  const timing = rowMotionTiming(node)
                  if (timing.duration)
                    node.animate(
                      [{ translate: `0 ${delta}px` }, { translate: '0 0' }],
                      timing,
                    )
                })
            }
          }
          if (t.options.onRowPinningChange) t.options.onRowPinningChange(next)
          else t.atoms.rowPinning.set(next)
        },
      },
    })
  },
  assignRowPrototype: (prototype, table) => {
    assignPrototypeAPIs('gridRowPinningFeature', prototype, table, {
      row_getIsPinned: {
        fn: (row: { table: PinTable; id: string }) =>
          row.table.options.enableRowPinning &&
          positionOf(row.table.atoms.rowPinning.get(), row.id),
      },
    })
  },
}

export const pinningInert = (table: unknown) =>
  serverRowModelReason(table) && !hasPinLoader(table)
    ? 'serverRowModel'
    : undefined
const observedPins = new WeakMap<object, Set<string>>()

const rowPinningModelEntry = definePlugin<RowPinningModelOptions>()({
  id: 'rowPinningModel',
  labels: [rowPinningLabels],
  actions: { unpin: labels => rowPinningLabels(labels).unpin },
  features: { gridRowPinningFeature },
  slices: ['rowPinning'],
  state: () => ({}),
  hooks: o => ({ getPinnedRows: o.getPinnedRows }),
  options: o => ({
    enableRowPinning: o.enabled !== false,
    maxPinnedRows: o.maxPinnedRows ?? 5,
    rowPinVisibility: o.visibility ?? 'hide',
  }),
  diagnose: pinningInert,
  setup: o => table => {
    if ((o.maxPinnedRows ?? 5) > 20)
      logWarn(
        table as never,
        'rowPinning: more than 20 pinned rows render outside row virtualization',
        'rowPinning:max',
      )
    if (pinningInert(table))
      logWarn(
        table as never,
        'rowPinning: serverRowModel requires getPinnedRows',
        'rowPinning:getPinnedRows',
      )
    return () => stopPinLoad(table as unknown as PinTable)
  },
  reconcile: (table, { enabled }) => {
    if (!enabled) return
    const t = table as PinTable
    if (serverRowModelReason(table)) return reconcilePinnedRows(t)
    const state = t.atoms.rowPinning.get()
    if (!state.top.length && !state.bottom.length) {
      observedPins.delete(t.atoms)
      return
    }
    const rows = rowsOf<{ subRows: unknown[]; getCanExpand?: () => boolean }>(
      t,
      'core',
    )
    const invalid = new Set<string>()
    const previous = observedPins.get(t.atoms)
    const seen = new Set<string>()
    for (const id of [...state.top, ...state.bottom]) {
      const row = rows.byId(id)
      if (!row && !previous?.has(id)) continue
      if (row) seen.add(id)
      if (row && !row.subRows.length && !row.getCanExpand?.()) continue
      invalid.add(id)
      announceLabel(t, labels =>
        row
          ? rowPinningLabels(labels).becameParent(id)
          : rowPinningLabels(labels).removed(id),
      )
      reportAction(t, {
        plugin: 'rowPinningModel',
        action: 'unpin',
        source: 'auto',
        detail: { rowId: id, reason: row ? 'hasChildren' : 'removed' },
      })
    }
    observedPins.set(t.atoms, seen)
    if (!invalid.size) return
    const next = {
      top: state.top.filter(id => !invalid.has(id)),
      bottom: state.bottom.filter(id => !invalid.has(id)),
    }
    if (t.options.onRowPinningChange) t.options.onRowPinningChange(next)
    else t.atoms.rowPinning.set(next)
  },
})

export const rowPinningModel = withWrappers(rowPinningModelEntry, {
  bodyEdges: { id: 'rowPinningModel', component: BodyEdges },
})
