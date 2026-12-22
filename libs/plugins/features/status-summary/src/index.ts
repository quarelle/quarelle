import { Columns3, Pin } from 'lucide-react'
import { statusIndicatorsLabels } from '../../../status-indicators/src/labels'
import { statusSummaryLabels } from './labels'
import { withPanelControls } from '../../../panel-controls/src/panelControls'
import type { RowData, TableFeatures } from '../../../../grid/types/src'
import {
  rowsOf,
  hasRowsView,
} from '../../../../grid/engine/src/rows/rowEngine/rows'
import { dataColumnsOf } from '../../../../grid/engine/src/stubs'
import {
  dataModeOf,
  knownCount,
  rowCountOf,
  isPaginationActive,
  partialRowsReason,
} from '../../../../grid/engine/src/rows/dataMode'
import { definePlugin } from '../../../../grid/engine/src/extensions/definePlugin'
import { StatusSummaryButton } from './StatusSummaryButton'

/** Configure the order of active indicators in the status summary and its preview. */
export interface StatusSummaryOptions {
  enabled?: boolean
  /** Show these active IDs first, then the remaining indicators in their default order. */
  order?: readonly string[]
  /** Ordered indicator IDs eligible for the preview. Defaults to the popover order. */
  preview?: readonly string[]
  /** Maximum number of preview labels. Defaults to two. */
  maxPreview?: number
}

export const statusSummary = /* @__PURE__ */ withPanelControls(
  definePlugin<StatusSummaryOptions>()({
    id: 'statusSummary',
    labels: [statusSummaryLabels, statusIndicatorsLabels],
    diagnose: () => undefined,
    options: ({ order, preview, maxPreview }) => ({
      statusSummaryOptions: { order, preview, maxPreview },
    }),
    statusIndicators: [
      {
        id: 'page',
        slices: [
          'pagination',
          'columnFilters',
          'globalFilter',
          'expanded',
          'grouping',
          'sorting',
        ],
        read(table, labels) {
          if (
            !isPaginationActive(table) ||
            partialRowsReason(table) === 'serverRowModel'
          )
            return
          const rows = rowsOf<{ getIsGrouped?: () => boolean }>(
            table,
            'shown',
          ).rows
          return {
            label: statusSummaryLabels(labels).page,
            value: rows.filter(row => !row.getIsGrouped?.()).length,
          }
        },
      },
      {
        id: 'pages',
        slices: ['pagination', 'columnFilters', 'globalFilter'],
        read(table, labels) {
          if (!isPaginationActive(table)) return
          const server = dataModeOf(table, 'pagination') === 'server'
          const state = table.store.get()
          if (
            server &&
            ((state.globalFilter && dataModeOf(table, 'search') === 'client') ||
              (state.columnFilters?.length &&
                dataModeOf(table, 'filtering') === 'client'))
          )
            return
          const count = server
            ? knownCount(rowCountOf(table))
            : rowsOf(
                table,
                hasRowsView(table, 'filtered') ? 'filtered' : 'core',
              ).flatRows.length
          if (count !== undefined)
            return { label: statusSummaryLabels(labels).pages, value: count }
        },
      },
      {
        id: 'table',
        slices: ['columnFilters', 'globalFilter'],
        read(table, labels) {
          if (!isPaginationActive(table) && !partialRowsReason(table))
            return {
              label: statusSummaryLabels(labels).table,
              value: rowsOf(
                table,
                hasRowsView(table, 'filtered') ? 'filtered' : 'core',
              ).flatRows.length,
            }
        },
      },
      {
        id: 'columns',
        slices: ['columnOrder', 'columnVisibility'],
        read(table, labels) {
          const columns = dataColumnsOf(table)
          const visible = columns.filter(column => column.getIsVisible()).length
          return {
            icon: { key: 'columns', fallback: Columns3 },
            label: statusSummaryLabels(labels).columns,
            value: visible,
            detail:
              visible < columns.length
                ? statusIndicatorsLabels(labels).hasHidden
                : undefined,
            settingsSection: 'columns',
          }
        },
      },
      {
        id: 'pinnedColumns',
        slices: ['columnVisibility', 'columnPinning'],
        read(table, labels) {
          const pins = table.store.get().columnPinning
          if (!pins) return
          const visibility = new Map(
            dataColumnsOf(table).map(column => [
              column.id,
              column.getIsVisible(),
            ]),
          )
          const left = pins.start?.filter(id => visibility.get(id)).length ?? 0
          const right = pins.end?.filter(id => visibility.get(id)).length ?? 0
          const isHidden = (id: string) => visibility.get(id) === false
          const hidden = pins.start?.some(isHidden) || pins.end?.some(isHidden)
          if (!left && !right && !hidden) return
          const own = statusSummaryLabels(labels)
          const sides =
            left && right ? `${own.left}: ${left}, ${own.right}: ${right}` : ''
          return {
            icon: { key: 'pinned', fallback: Pin },
            label: own.pinnedColumns,
            value: left + right,
            detail:
              [sides, hidden && statusIndicatorsLabels(labels).hasHidden]
                .filter(Boolean)
                .join('. ') || undefined,
            settingsSection: hidden ? 'columns' : undefined,
          }
        },
      },
    ],
    slots: [
      {
        id: 'statusSummary',
        slot: 'statusBarSlot',
        align: 'start',
        component: StatusSummaryButton,
      },
    ],
  }),
  { StatusSummaryButton },
)

declare module '@tanstack/react-table' {
  interface TableOptions_FeatureMap<
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- upstream declaration merging
    in out TFeatures extends TableFeatures,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- upstream declaration merging
    in out TData extends RowData,
  > {
    statusSummaryPlugin: { statusSummaryOptions?: StatusSummaryOptions }
  }
}
