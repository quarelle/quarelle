import { useEffect, useMemo, useState } from 'react'
import {
  lookupOptions,
  optionLabelOf,
  type ColumnOption,
  type OptionValue,
} from '../../../../grid/engine/src/columns/columnOptions'
import {
  canPick,
  lookupLoader,
} from '../../../../grid/engine/src/values/lookup'
import {
  objectKeyOf,
  objectLabelOf,
} from '../../../../grid/engine/src/values/dataTypeFormat'
import { readPluginHooks } from '../../../../grid/engine/src/extensions/definePlugin'
import type { RowSource } from '../../../../grid/engine/src/rows/rowSource'
import { useLoadedOptions } from '../../../options/src/useLoadedOptions'
import { useDebouncedCallback } from '../../../../runtime/react/src/useDebouncedCallback'
import type { CellEditingHooks, CellEditorProps } from './types'

type Cell = CellEditorProps['cell']

/** Записи колонки `object` в загруженных строках — по ключу, подпись по `getLabel` (ED17). */
const recordsInData = (cell: Cell): ColumnOption[] => {
  const type = cell.column.getDataType()
  const byKey = new Map<unknown, ColumnOption>()
  for (const row of rowSourceOf(cell).loadedRows()) {
    const raw = row.getValue(cell.column.id)
    for (const value of Array.isArray(raw) ? raw : [raw]) {
      if (value == null || value === '') continue
      const key = keyOf(cell, value) as OptionValue
      if (!byKey.has(key))
        byKey.set(
          key,
          type?.base === 'object'
            ? {
                value: key,
                label: objectLabelOf(type.definition, value),
                record: value,
              }
            : {
                value: key,
                label: optionLabelOf(cell.table, cell.column, value),
              },
        )
    }
  }
  return [...byKey.values()]
}

/**
 * Варианты колонки: ответ справочника, иначе `options`, у `object` без них — записи из
 * данных; без справочника — отфильтрованные поиском. Запрос справочника идёт после паузы
 * ввода `searchDebounceMs` (ED18).
 */
function useEditorOptions(cell: Cell) {
  const [query, setQuery] = useState('')
  const delay = readPluginHooks<Partial<CellEditingHooks>>(
    cell.table as never,
    'cellEditing',
  ).searchDebounceMs
  const def = cell.column.columnDef
  const row = cell.row.original
  const load = useMemo(() => lookupLoader(def, row), [def, row])
  const [requested, setRequested] = useState(query)
  const request = useDebouncedCallback(setRequested, delay ?? 0)
  useEffect(() => {
    if (load && delay) request.schedule(query)
  }, [delay, query, request, load])
  const loaded = useLoadedOptions(
    cell.table,
    cell.column.id,
    load,
    delay ? requested : query,
  )
  const remote = loaded?.options
  const own = lookupOptions(def)
  const object = cell.column.getDataType()?.base === 'object'
  const all = useMemo(
    () => (load ? [] : (own ?? recordsInData(cell))),
    [load, own, cell],
  )
  const options = useMemo(() => {
    if (remote) return remote
    const needle = query.trim().toLowerCase()
    return needle === ''
      ? all
      : all.filter(option => option.label.toLowerCase().includes(needle))
  }, [remote, all, query])
  const available = useMemo(
    () =>
      options.map(option =>
        canPick(def, option, row, object)
          ? option
          : { ...option, disabled: true },
      ),
    [options, def, row, object],
  )
  return {
    query,
    setQuery,
    options: available,
    waitingForQuery: Boolean(load && delay && requested !== query),
    status: loaded?.status ?? 'ready',
    error: loaded?.status === 'error' ? loaded.reason : undefined,
    retry: loaded?.retry,
    object,
  }
}

/** Ключ значения ячейки — у записи `object` по `getKey`, иначе само значение. */
const keyOf = (cell: Cell, value: unknown) =>
  cell.column.getDataType()?.base === 'object'
    ? objectKeyOf(cell.table as never, cell.column as never, value)
    : value

const rowSourceOf = (cell: Cell) =>
  (
    cell.table as unknown as {
      getRowSource: () => RowSource<{ getValue: (id: string) => unknown }>
    }
  ).getRowSource()

export function lookupValue(cell: Cell, value: unknown) {
  const type = cell.column.getDataType()
  return {
    value: keyOf(cell, value) as OptionValue,
    label:
      type?.base === 'object'
        ? objectLabelOf(type.definition, value)
        : optionLabelOf(cell.table, cell.column, value),
  }
}

export type EditorOptions = ReturnType<typeof useEditorOptions>

/** A single choice commits immediately. Leaving without a choice cancels the edit. */
export function useSingleLookupEditor({
  cell,
  value,
  commit,
  cancel,
}: CellEditorProps) {
  const source = useEditorOptions(cell)
  const selectedKey = keyOf(cell, value)
  const selected =
    source.options.find(item => Object.is(item.value, selectedKey)) ?? null
  function select(key: OptionValue) {
    const item = source.options.find(option => Object.is(option.value, key))
    if (item && !item.disabled) commit(source.object ? item.record : item.value)
  }
  return {
    ...source,
    selectedKey,
    selected,
    select,
    clear: () => commit(null),
    cancel,
    leave: cancel,
  }
}

/** The edit session keeps a copy for remounts. The cell subscribes only to view and error. */
export function useMultipleLookupEditor({
  cell,
  value,
  commit,
  cancel,
  setDraft,
}: CellEditorProps) {
  const source = useEditorOptions(cell)
  // A search alone must not replace an untouched null with an empty array.
  const [changed, setLocalDraft] = useState<unknown[] | null>(null)
  const draft: unknown[] = changed ?? (Array.isArray(value) ? value : [])
  const selected = draft.map(item => keyOf(cell, item) as OptionValue)
  function changeSelection(keys: OptionValue[]) {
    // Existing records keep their identity even when a new page omits or refreshes them.
    const byKey = new Map<OptionValue, unknown>()
    for (const option of source.options) {
      if (!option.disabled)
        byKey.set(option.value, source.object ? option.record : option.value)
    }
    draft.forEach((item, index) => byKey.set(selected[index]!, item))
    if (keys.some(key => !byKey.has(key))) return
    const next = source.object ? keys.map(key => byKey.get(key)) : keys
    setLocalDraft(next)
    setDraft(next)
  }
  const confirm = () => commit(changed ?? value)
  return {
    ...source,
    selected,
    draft,
    changeSelection,
    confirm,
    leave: confirm,
    cancel,
    clear: () => commit([]),
  }
}
