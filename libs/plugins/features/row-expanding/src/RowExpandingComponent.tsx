/**
 * Ячейка колонки раскрытия. Реактивность на срезе `expanded` (`useSlice`), на
 * ожидании и на неудаче своей строки; отказ — вспышкой строки и в реестре, без отметки на
 * переключателе (ADR 0177, OB13); бизнес-колбэк — из пропса `hooks` (инъекция
 * definePlugin).
 */
import { useEffect } from 'react'

import { registerPending } from '../../../../grid/engine/src/actions/cancellation'
import {
  reportAction,
  sourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
import {
  type PluginCellProps,
  savedSliceOf,
} from '../../../../grid/engine/src/extensions/definePlugin'
import { isRowExpandedIn } from '../../../../grid/engine/src/expandAll'
import type { FailedAttempt } from '../../../action-feedback/src/failedAttempts'
import {
  useSlice,
  useSliceProjection,
  useTableState,
} from '../../../../grid/engine/src/state/reactivity'
import { usePredicateResult } from '../../../../grid/engine/src/renderVersion'
import { rowSourceOf } from '../../../../grid/engine/src/rows/rowSource'
import { ExpandButton } from './ExpandButton'
import { readLoadedChildren } from './lazyChildrenFeature'
import {
  cancelBranchLoad,
  isLazyRow,
  loadExpandedRow,
  toggleRowExpanded,
} from './toggleRowExpanded'
import type { RowExpandingHooks } from './types'

export const RowExpandingComponent = ({
  row,
  table,
  hooks,
}: PluginCellProps<Partial<RowExpandingHooks>>) => {
  useSlice(table, 'expanded')
  // Переключатель — по ответу раскрываемости (ADR 0193).
  const canExpand = usePredicateResult(() => row.getCanExpand())
  const pending = useSliceProjection(
    table,
    'rowExpandPending',
    (value: Record<string, number> | undefined) => !!value?.[row.id],
  )
  const failed = useSliceProjection(
    table,
    'rowExpandFailed',
    (value: Record<string, FailedAttempt> | undefined) => value?.[row.id],
  )
  // Ветка серверной модели ждёт первого ответа (ADR 0155, §3): дуга, как у ленивых.
  const branchLoading = useTableState(
    table as never,
    () => !!rowSourceOf(table).branchLoading?.(row.id),
  ) as boolean
  useEffect(
    () =>
      branchLoading
        ? registerPending(table, {
            kind: 'children',
            id: row.id,
            cancel: source => cancelBranchLoad(row, source),
          })
        : undefined,
    [branchLoading, table, row],
  )
  // Загрузка детей — дуга на переключателе (ADR 0155, §3); ожидание промиса
  // раскрытия без загрузки — волна строки (ADR 0177, §1).
  const loadsChildren =
    !!hooks.loadChildren && isLazyRow(row, hooks.hasChildren)
  const waiting = (pending && loadsChildren) || branchLoading

  // Строка раскрыта в срезе (ADR 0054, §5): ленивая грузит детей, когда её ячейка появилась
  // в окне, — и при прокрутке. Ответ ждёт в очереди, ушла из окна до запроса — запроса нет.
  const inSlice = isRowExpandedIn(savedSliceOf(table, 'expanded'), row.id)
  useEffect(() => {
    if (!inSlice || failed || !hooks.loadChildren || !row.getCanExpand()) return
    if (!isLazyRow(row, hooks.hasChildren) || row.getIsExpanded()) return
    if (row.id in readLoadedChildren(table)) return
    // Согласование ответов могло снять строку со среза после рендера.
    if (!isRowExpandedIn(savedSliceOf(table, 'expanded'), row.id)) return
    return (
      table as unknown as {
        queueLazyLoad: (
          id: string,
          start: (done: () => void) => void,
        ) => () => void
      }
    ).queueLazyLoad(row.id, done => loadExpandedRow(row, hooks, done))
  }, [inSlice, failed, hooks, row, table])

  if (!canExpand) {
    return null
  }

  const onExpand = (event: unknown) => {
    reportAction(table, {
      plugin: 'rowExpanding',
      action: 'toggleRow',
      detail: { rowId: row.id, expanded: !row.getIsExpanded() },
      source: sourceOf(event),
    })
    toggleRowExpanded(row, hooks)
  }

  return (
    <ExpandButton
      expanded={row.getIsExpanded()}
      pending={waiting}
      onClick={onExpand}
    />
  )
}
