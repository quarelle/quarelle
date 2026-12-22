/**
 * Панель фильтра вариантов (ADR 0048, §3, §5): условие, поиск по подписям,
 * «Выбрать все» / «Снять», чек-лист со счётчиками. Галочка и условие применяются
 * сразу, поиск — через `debounceMs`. У справочника с `loadOptions` варианты
 * загружаются по поиску; прошлый запрос отменяется. Модуль ленивый.
 */
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import {
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  optionLabelOf,
  type OptionValue,
} from '../../../../grid/engine/src/columns/columnOptions'
import { optionsLabels } from '../../../options/src/labels'
import { EmptyState, LoadErrorState } from '../../../../ui/stub/src'
import {
  ListBoxView,
  ListBoxSkeleton,
} from '../../../../ui/list-box/src/ListBox'
import { SearchField } from '../../../../ui/field/src/search/SearchField'
import { PopupSearchResults } from '../../../../ui/popup/src/results/PopupSearchResults'
import { PopupPanel } from '../../../../ui/popup/src/panel/PopupPanel'
import { useLoadedOptions } from '../../../options/src/useLoadedOptions'
import { setColumnFilterByUser } from '../../../filtering/src/filtering'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { useDebouncedCallback } from '../../../../runtime/react/src/useDebouncedCallback'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import { operatorLabel } from './describeFilter'
import type { FilterPanelProps } from './FilterPanel.types'
import { OperatorSelect } from './OperatorSelect'
import { columnFilterDefOf } from '../../column-filtering-model/src/conditions'
import {
  filterOptionsOf,
  optionCountsOf,
} from '../../column-filtering-model/src/options'
import type {
  OptionFilter,
  OptionFilterOperator,
  ColumnFilterValue,
} from '../../column-filtering-model/src/types'

import popupStyles from '../../../../ui/popup/src/surface/Popup.module.css'
import styles from './OptionFilterPanel.module.css'
import { FilterFailure } from './FilterFailure'
import { FilterApply } from './FilterApply'
import { useFilterDraft } from './filterDraft'
import { columnFilteringLabels } from './labels'

const OPERATORS: OptionFilterOperator[] = [
  'anyOf',
  'noneOf',
  'empty',
  'notEmpty',
]
const MULTI_OPERATORS: OptionFilterOperator[] = [
  'anyOf',
  'allOf',
  'noneOf',
  'empty',
  'notEmpty',
]

const needsValues = (operator: OptionFilterOperator) =>
  operator !== 'empty' && operator !== 'notEmpty'

interface Draft {
  operator: OptionFilterOperator
  selected: OptionValue[]
}

const draftOf = (current: OptionFilter | undefined): Draft => ({
  operator: current?.operator ?? 'anyOf',
  selected: current && 'value' in current ? [...current.value] : [],
})

const filterOf = (draft: Draft): OptionFilter | undefined => {
  if (!needsValues(draft.operator)) {
    return { operator: draft.operator } as OptionFilter
  }
  return draft.selected.length > 0
    ? ({ operator: draft.operator, value: draft.selected } as OptionFilter)
    : undefined
}

const normalize = (text: string) => text.trim().toLowerCase()

export const OptionFilterPanel = ({
  table,
  column,
  debounceMs,
  controls,
  type,
}: FilterPanelProps & { type: 'select' | 'multiselect' | 'lookup' }) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const listId = useId()
  const operatorRef = useRef<{ focus(): void }>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const t = table as object
  const def = columnFilterDefOf(column as never)
  const loadOptions = typeof def === 'object' ? def.loadOptions : undefined
  const header =
    typeof (column.columnDef as { header?: unknown }).header === 'string'
      ? ((column.columnDef as { header?: string }).header as string)
      : column.id

  const filterDraft = useFilterDraft({
    table,
    columnId: column.id,
    current: column.getFilterValue(),
    draftOf: current => draftOf(current as OptionFilter | undefined),
    filterOf: next => filterOf(next) as ColumnFilterValue | undefined,
  })
  const { draft, setDraft, server } = filterDraft
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')

  const applySearch = useDebouncedCallback(
    (next: string) => setQuery(next),
    debounceMs,
  )
  const loaded = useLoadedOptions(t, column.id, loadOptions, query)

  const update = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    // На сервере условие уходит кнопкой «Применить» (ADR 0154).
    if (!server) setColumnFilterByUser(table, column.id, filterOf(next))
  }

  const columnRef = column as unknown as Parameters<typeof filterOptionsOf>[1]
  const counts = loaded ? undefined : optionCountsOf(table, columnRef)
  const options = useMemo(() => {
    if (loaded) {
      // Отмеченные — вверху, даже вне ответа поиска.
      const found = new Set(loaded.options.map(option => option.value))
      const selected = draft.selected
        .filter(value => !found.has(value))
        .map(value => ({
          value,
          label: optionLabelOf(t, columnRef, value),
        }))
      return [...selected, ...loaded.options]
    }
    const needle = normalize(query)
    const all = filterOptionsOf(table, columnRef)
    return needle === ''
      ? all
      : all.filter(option => option.label.toLowerCase().includes(needle))
  }, [loaded, draft.selected, query, table, t, columnRef])

  // Unavailable choices remain searchable in filters.
  const listOptions = useMemo(
    () => options.map(({ value, label }) => ({ value, label })),
    [options],
  )
  const isSelected = (value: OptionValue) => draft.selected.includes(value)
  const visibleValues = options.map(option => option.value)
  const selectAll = () =>
    update({
      selected: [
        ...draft.selected,
        ...visibleValues.filter(value => !isSelected(value)),
      ],
    })
  const clearVisible = () =>
    update({
      selected: draft.selected.filter(value => !visibleValues.includes(value)),
    })
  const reset = () => {
    applySearch.cancel()
    setColumnFilterByUser(table, column.id, undefined)
    setDraft(draftOf(undefined))
    filterDraft.forget()
  }

  // Модуль ленивый: к открытию поповера панели ещё нет, фокус ставится после загрузки.
  useEffect(() => {
    const root = rootRef.current
    if (!root || root.contains(document.activeElement)) return
    ;(
      root.querySelector<HTMLElement>(
        '[data-testid="filter-options-search"]',
      ) ?? operatorRef.current
    )?.focus()
  }, [])

  const operators = type === 'multiselect' ? MULTI_OPERATORS : OPERATORS
  const statusLabels = {
    loading: columnFilteringLabels(labels).filterLoadingOptions,
    empty: columnFilteringLabels(labels).filterNoOptions,
    error: columnFilteringLabels(labels).filterOptionsError,
    retry: columnFilteringLabels(labels).filterRetry,
  }
  const hasList = loaded?.status !== 'error' && options.length > 0
  const busy = loaded?.status === 'loading'

  return (
    <PopupPanel
      ref={rootRef}
      className={styles.panel}
      data-testid="filter-panel"
      data-filter-type={type}
      footer={
        <>
          <FilterFailure table={table} columnId={column.id} />
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
          <Button variant="ghost" onClick={reset} data-testid="filter-reset">
            {columnFilteringLabels(labels).filterReset}
          </Button>
          {server && <FilterApply {...filterDraft} />}
        </>
      }
    >
      <div className={popupStyles.fieldStack}>
        <OperatorSelect
          triggerRef={operatorRef}
          value={draft.operator}
          operators={operators}
          labelOf={operator => operatorLabel(operator, labels)}
          onChange={operator => update({ operator })}
        />
        {needsValues(draft.operator) && (
          <>
            <SearchField
              gridField
              clear={{
                label: optionsLabels(labels).clearSearch,
                onClick: () => {
                  setSearch('')
                  applySearch.cancel()
                  setQuery('')
                },
              }}
              inputRef={
                controls.initialFocusRef as RefObject<HTMLInputElement | null>
              }
              type="text"
              value={search}
              placeholder={columnFilteringLabels(labels).filterSearchOptions}
              aria-label={columnFilteringLabels(labels).filterSearchOptions}
              aria-controls={hasList ? listId : undefined}
              onChange={event => {
                setSearch(event.target.value)
                applySearch.schedule(event.target.value)
              }}
              data-testid="filter-options-search"
            />
            <div className={styles.bulk}>
              {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
              <Button
                variant="ghost"
                disabled={options.length === 0}
                onClick={selectAll}
                data-testid="filter-select-all"
              >
                {columnFilteringLabels(labels).filterSelectAll}
              </Button>
              {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
              <Button
                variant="ghost"
                disabled={!options.some(option => isSelected(option.value))}
                onClick={clearVisible}
                data-testid="filter-clear-selection"
              >
                {columnFilteringLabels(labels).filterClearSelection}
              </Button>
            </div>
            <PopupSearchResults>
              {loaded?.status === 'error' ? (
                <LoadErrorState
                  size="compact"
                  title={statusLabels.error}
                  description={loaded.reason}
                  onRetry={loaded.retry}
                  retryLabel={statusLabels.retry}
                  retryTestId="filter-options-retry"
                />
              ) : !options.length && busy ? (
                <ListBoxSkeleton label={statusLabels.loading} />
              ) : !options.length ? (
                <EmptyState
                  size="compact"
                  title={statusLabels.empty}
                  data-testid="options-empty"
                />
              ) : (
                <ListBoxView<OptionValue>
                  multiple
                  virtualized
                  surface="filter"
                  query={query}
                  id={listId}
                  options={listOptions}
                  getOptionContent={
                    counts
                      ? ({ option }) => ({ end: counts.get(option.value) ?? 0 })
                      : undefined
                  }
                  value={draft.selected}
                  onValueChange={selected => update({ selected })}
                  label={header}
                  busy={busy}
                  testId="filter-options"
                />
              )}
            </PopupSearchResults>
          </>
        )}
      </div>
    </PopupPanel>
  )
}
