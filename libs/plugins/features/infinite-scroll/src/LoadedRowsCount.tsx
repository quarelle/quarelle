/**
 * Счётчик загруженных строк в нижней панели (ADR 0081, `loadedCount`). Не
 * live-область: приход блока объявляет сам хвост ленты.
 */
import { Rows3 } from 'lucide-react'
import type { StatusBarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import {
  knownCount,
  rowCountOf,
} from '../../../../grid/engine/src/rows/dataMode'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { isSkeletonShown } from '../../../../grid/engine/src/rows/skeletonOptions'
import { StatusBarCount } from '../../../status-indicators/src/controls/StatusBarCount'
import { Skeleton } from '../../../../ui/skeleton/src'
import { infiniteScrollLabels } from './labels'
import { rowsOf } from '../../../../grid/engine/src/rows/rowEngine/rows'

import type { StatusIndicator } from '../../../../grid/engine/src/panels/statusIndicators'
export const loadedIndicator: StatusIndicator = {
  id: 'loaded',
  slices: [],
  read(table, labels) {
    const strings = infiniteScrollLabels(labels)
    const total = knownCount(rowCountOf(table))
    const loaded = rowsOf(table, 'core').rows.length
    return {
      icon: { key: 'exportRowsAll', fallback: Rows3 },
      label: strings.loadedRowsLabel,
      value:
        total !== undefined && loaded < total
          ? strings.rowsInTableOf(loaded, total)
          : loaded,
    }
  },
}

export const LoadedRowsCount = ({ table }: StatusBarComponentProps) => {
  const labels = useLocalization()
  if (isSkeletonShown(table)) {
    return (
      <span data-testid="loaded-rows-count">
        <Skeleton width={80} height="var(--qrl-comp-skeleton-text-height)" />
      </span>
    )
  }
  const rowCount = knownCount(rowCountOf(table))
  const loaded = rowsOf(table, 'core').rows.length
  return (
    <StatusBarCount
      data-testid="loaded-rows-count"
      full={
        rowCount === undefined
          ? infiniteScrollLabels(labels).loadedRows(loaded)
          : infiniteScrollLabels(labels).loadedRowsOf(loaded, rowCount)
      }
      short={
        rowCount === undefined
          ? infiniteScrollLabels(labels).loadedRowsShort(loaded)
          : infiniteScrollLabels(labels).loadedRowsOfShort(loaded, rowCount)
      }
    />
  )
}
