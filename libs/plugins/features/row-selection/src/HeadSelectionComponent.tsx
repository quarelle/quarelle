/* eslint-disable react-hooks/static-components -- ADR 0243: резолвер возвращает тип компонента из карты, объявленной приложением. */
/**
 * «Выбрать все» в шапке колонки выбора: строки охвата `selectAll` (ADR 0179); где строк нет у
 * грида — срез «всё, кроме» (§3–§4). Реактивность на срезе `rowSelection` (`useSlice`);
 * бизнес-колбэки — из пропса `hooks`.
 */
import { SelectionRequest } from '../../../selection-request/src/SelectionRequest'
import type { RowSelectionState } from '@tanstack/react-table'

import {
  reportAction,
  sourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
import {
  pluginStateKey,
  type PluginHeaderProps,
} from '../../../../grid/engine/src/extensions/definePlugin'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { usePredicateVersion } from '../../../../grid/engine/src/renderVersion'
import { partialRowsReason } from '../../../../grid/engine/src/rows/dataMode'
import {
  useKeyedSlice,
  useTableState,
} from '../../../../grid/engine/src/state/reactivity'
import {
  isWholeSelection,
  rowSelectionValueOf,
  setAllRowsSelected,
  tableAllSelection,
} from '../../../../grid/engine/src/rows/rowSelectionAll'
import type { ServerActionStatus } from '../../../../grid/engine/src/actions/serverActions'
import { commonOptionsOf } from '../../../../grid/engine/src/assembly/commonFeature'
import { usePluginView } from '../../../../grid/engine/src/extensions/pluginViews'
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import { Checkbox as DefaultCheckbox } from '../../../../ui/checkbox/src/Checkbox'
import {
  scopeRowsOf,
  scopeStateOf,
  selectAllScopeOf,
  setScopeSelected,
} from './selectAllScope'
import {
  selectsServerPage,
  serverPageSelectionOf,
  toggleServerPage,
} from './serverPageSelection'
import type { RowSelectionHooks } from './types'
import { rowSelectionLabels } from './labels'

export const HeadSelectionComponent = ({
  table,
  hooks,
}: PluginHeaderProps<Partial<RowSelectionHooks>>) => {
  const globalCheckbox = useUiComponent('Checkbox', DefaultCheckbox)
  const localCheckbox = usePluginView<typeof globalCheckbox>(
    commonOptionsOf(table).pluginViews,
    'rowSelection/HeaderCheckbox',
  )
  const Checkbox = localCheckbox ?? globalCheckbox
  const labels = useLocalization()
  const selectAllLabel = rowSelectionLabels(labels).selectAll

  const selection =
    useKeyedSlice<RowSelectionState>(table, 'rowSelection') ?? {}
  // Строки охвата меняются с фильтрами, поиском, страницей и порядком строк.
  useTableState(table, state => {
    const { columnFilters, globalFilter, pagination, sorting } =
      state as unknown as Record<string, unknown>
    return [columnFilters, globalFilter, pagination, sorting]
  })

  // Правило `canSelectRow` меняет состав строк охвата.
  usePredicateVersion()

  const { onSelectAllRows } = hooks
  const partial = partialRowsReason(table)
  // Страница серверной модели: строки приходят по нажатию (ADR 0188).
  const serverPage = selectsServerPage(table)
  const pageWaits = useTableState(table, state => {
    const { serverAction } = state as unknown as {
      serverAction?: ServerActionStatus
    }
    return serverAction?.loadingRows?.kind === 'selectPage'
  })
  // Строки страницы приходят блоками: состояние флажка меняется с ними.
  useTableState(table, state =>
    serverPage
      ? (state as unknown as Record<string, unknown>)[
          pluginStateKey('serverRowModel')
        ]
      : undefined,
  )
  if (serverPage) {
    const { all, some, disabled } = serverPageSelectionOf(table)
    return (
      <SelectionRequest pending={pageWaits}>
        <Checkbox
          className="row-select-checkbox"
          checked={all}
          indeterminate={some && !all}
          disabled={disabled || pageWaits}
          onCheckedChange={(_, event) => {
            if (!pageWaits) toggleServerPage(table, hooks, sourceOf(event))
          }}
          label={selectAllLabel}
          tooltip={selectAllLabel}
        />
      </SelectionRequest>
    )
  }
  // Серверная модель строк без пагинации — весь итог при любом охвате (ADR 0179, §4).
  const scope = partial === 'serverRowModel' ? 'all' : selectAllScopeOf(table)

  // Строк нет у грида: «Выбрать всё» — весь итог без загрузки, снятые флажки — исключения
  // (ADR 0138, §9; ADR 0179, §3); узлы групп и веток оно сбрасывает (ADR 0148, §2; ADR 0162).
  if (partial && scope !== 'currentPage') {
    const all = tableAllSelection(table)
    const allSelected = isWholeSelection(all)
    const handleSelectAll = (event: unknown) => {
      reportAction(table, {
        plugin: 'rowSelection',
        action: 'toggleAllRows',
        detail: { selected: !allSelected, scope },
        source: sourceOf(event),
      })
      setAllRowsSelected(table, !allSelected)
      onSelectAllRows?.(!allSelected, scope)
    }
    return (
      <Checkbox
        className="row-select-checkbox"
        checked={allSelected}
        indeterminate={
          all
            ? !allSelected
            : Object.values(rowSelectionValueOf(table)).some(Boolean)
        }
        onCheckedChange={(_, event) => handleSelectAll(event)}
        label={selectAllLabel}
        tooltip={selectAllLabel}
      />
    )
  }

  const { all, some, empty } = scopeStateOf(table, scope, selection)
  const selected = all
  const indeterminate = some && !all
  const disabled = empty

  const handleSelectAll = (event: unknown) => {
    reportAction(table, {
      plugin: 'rowSelection',
      action: scope === 'currentPage' ? 'toggleAllPageRows' : 'toggleAllRows',
      detail: { selected: !all, scope },
      source: sourceOf(event),
    })
    setScopeSelected(table, scopeRowsOf(table, scope), !all)
    onSelectAllRows?.(!all, scope)
  }

  return (
    <Checkbox
      className="row-select-checkbox"
      checked={selected}
      indeterminate={indeterminate}
      onCheckedChange={(_, event) => handleSelectAll(event)}
      disabled={disabled}
      label={selectAllLabel}
      tooltip={selectAllLabel}
    />
  )
}
