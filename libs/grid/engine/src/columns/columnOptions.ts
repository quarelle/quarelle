/**
 * Column value options (ADR 0048, §1): the column's lookup defines the source.
 * A value's label is looked up in order: `options` → `getOptionLabel` → the cache of options
 * loaded by a lookup filter → the value itself as a string. Shared by cell rendering, quick
 * search, export and the filter, so plugins don't import each other.
 */

export type OptionValue = string | number | boolean

export interface ColumnOption<
  K extends OptionValue = OptionValue,
  T = unknown,
> {
  value: K
  /** Unavailable for new edits. Filters may still find existing values. */
  disabled?: boolean
  label: string
  /** Server mode: the row count shown next to an option in the filter. */
  count?: number
  /**
   * Record of an option of an `object` column: `value` is its key, the editor saves the record
   * (ADR 0175, ED8).
   */
  record?: T
}

/** Internal loader with the lookup context bound and records normalized (ADR 0463). */
export type NormalizedOptionsLoader = (
  search: string,
  context: { signal: AbortSignal },
) => Promise<ColumnOption[]>

/** Server lookups are scoped to a row only when editing. */
export type LookupContext<Row> =
  | { kind: 'filter'; signal: AbortSignal }
  | { kind: 'edit'; row: Row; signal: AbortSignal }

/**
 * Static or remote options for a column. Object columns accept original records.
 * With `multiple`, editing, sorting and grouping treat the array as a set of keys.
 * Text export retains the original order and duplicates.
 */
export type ColumnLookup<
  Row = any,
  Option = ColumnOption,
  K extends OptionValue = OptionValue,
> = {
  multiple?: boolean
  getOptionLabel?: (key: K) => string | undefined
} & (
  | {
      options?: readonly Option[]
      isOptionAvailable?: (option: Option, row: Row) => boolean
      loadOptions?: never
    }
  | {
      loadOptions: (
        query: string,
        context: LookupContext<Row>,
      ) => Promise<readonly Option[]>
      options?: never
      isOptionAvailable?: never
    }
)

/** @inline */
type ItemOf<Value> = Value extends readonly (infer Item)[]
  ? NonNullable<Item>
  : NonNullable<Value>

// TanStack also exposes heterogeneous columns with an erased (unknown) value.
/** @inline */
type LookupFor<Row, Value, Item = ItemOf<Value>> = unknown extends Value
  ? ColumnLookup<Row, any, any>
  : ColumnLookup<
      Row,
      [Item] extends [OptionValue] ? ColumnOption<Item & OptionValue> : Item,
      [Item] extends [OptionValue] ? Item & OptionValue : OptionValue
    > &
      (NonNullable<Value> extends readonly unknown[]
        ? { multiple: true }
        : { multiple?: false })

export interface ColumnOptionsDef<TData = any, TValue = unknown> {
  /** Associate labels and selectable options with the original data type. */
  lookup?: LookupFor<TData, TValue>
}

interface OptionsColumn {
  id: string
  columnDef: ColumnOptionsDef
}

// Object columns store raw records. Their resolved options belong to the column instance.
const resolvedOptions = new WeakMap<ColumnOptionsDef, readonly ColumnOption[]>()
export function setRecordOptions(
  def: ColumnOptionsDef,
  options: readonly ColumnOption[],
) {
  resolvedOptions.set(def, options)
}
export const lookupOptions = (
  def: ColumnOptionsDef,
): readonly ColumnOption[] | undefined =>
  resolvedOptions.get(def) ?? def.lookup?.options

const labelMaps = new WeakMap<readonly ColumnOption[], Map<unknown, string>>()

const labelMapOf = (options: readonly ColumnOption[]) => {
  let map = labelMaps.get(options)
  if (!map) {
    map = new Map(options.map(option => [option.value, option.label]))
    labelMaps.set(options, map)
  }
  return map
}

/**
 * Подписи, загруженные фильтром справочника: на таблицу и колонку. Ключ — `store`: панель
 * получает таблицу из контекста колонки, а сводка тулбара — другой её объект.
 */
type LoadedLabels = {
  source: ColumnOptionsDef['lookup']
  labels: Map<unknown, string>
}
const loadedLabels = new WeakMap<object, Map<string, LoadedLabels>>()

const storeOf = (table: object) => (table as { store: object }).store

/** Запомнить подписи вариантов, загруженных `loadOptions` (ADR 0048, §5). */
export const rememberOptionLabels = (
  table: object,
  columnId: string,
  options: readonly ColumnOption[],
) => {
  const store = storeOf(table)
  const source = (
    table as { getColumn?: (id: string) => OptionsColumn | undefined }
  ).getColumn?.(columnId)?.columnDef.lookup
  let byColumn = loadedLabels.get(store)
  if (!byColumn) loadedLabels.set(store, (byColumn = new Map()))
  let entry = byColumn.get(columnId)
  if (!entry || entry.source !== source)
    byColumn.set(columnId, (entry = { source, labels: new Map() }))
  for (const option of options) entry.labels.set(option.value, option.label)
}

export const hasColumnOptions = (columnDef: ColumnOptionsDef) =>
  !!columnDef.lookup

export const isEmptyOptionValue = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0)

/** Подпись одного значения вне `options`: `getOptionLabel`, затем кэш `loadOptions`. */
export const extraOptionLabel = (
  table: object,
  column: OptionsColumn,
  value: unknown,
): string | undefined => {
  const label = column.columnDef.lookup?.getOptionLabel?.(value as OptionValue)
  if (label !== undefined) return label
  const entry = loadedLabels.get(storeOf(table))?.get(column.id)
  return entry && entry.source === column.columnDef.lookup
    ? entry.labels.get(value)
    : undefined
}

/** Подпись одного значения; `undefined` — подписи нет. */
export const knownOptionLabel = (
  table: object,
  column: OptionsColumn,
  value: unknown,
): string | undefined => {
  const options = lookupOptions(column.columnDef)
  return (
    (options ? labelMapOf(options).get(value) : undefined) ??
    extraOptionLabel(table, column, value)
  )
}

/** Подпись одного значения; без подписи — значение строкой. */
export const optionLabelOf = (
  table: object,
  column: OptionsColumn,
  value: unknown,
): string => knownOptionLabel(table, column, value) ?? String(value)

/**
 * Текст значения колонки с вариантами: подпись, у массива — подписи через «, »;
 * пустое — `''`. `undefined` — у колонки нет вариантов.
 */
export const optionTextOf = (
  table: object,
  column: OptionsColumn,
  value: unknown,
): string | undefined => {
  if (!hasColumnOptions(column.columnDef)) return undefined
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) {
    return value.map(item => optionLabelOf(table, column, item)).join(', ')
  }
  return value === '' ? '' : optionLabelOf(table, column, value)
}
