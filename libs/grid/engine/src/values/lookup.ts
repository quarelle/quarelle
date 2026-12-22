import { setRecordOptions } from '../columns/columnOptions'
import type {
  ColumnOption,
  ColumnOptionsDef,
  NormalizedOptionsLoader,
  OptionValue,
} from '../columns/columnOptions'
import { objectLabelOf, objectKeyOf } from './dataTypeFormat'
import type { ResolvedDataType } from './dataTypes'

type Column = {
  id: string
  table: object
  columnDef: ColumnOptionsDef
  getDataType: () => ResolvedDataType | undefined
}

// The definition resolved by the table belongs to this column instance.
export function initLookup(column: Column) {
  const def = column.columnDef
  const lookup = def.lookup
  if (!lookup) return
  const type = column.getDataType()
  const normalize = (items: readonly unknown[]): ColumnOption[] =>
    type?.base === 'object'
      ? items.map(record => ({
          record,
          value: objectKeyOf(
            column.table as never,
            column,
            record,
          ) as OptionValue,
          label: objectLabelOf(type.definition, record),
        }))
      : Array.from(items as readonly ColumnOption[])
  if (type?.base === 'object' && lookup.options)
    setRecordOptions(def, normalize(lookup.options))
  const load = lookup.loadOptions
  if (!load) return
  loaders.set(def, {
    filter: async (query, { signal }) =>
      normalize(await load(query, { kind: 'filter', signal })),
    edit:
      row =>
      async (query, { signal }) =>
        normalize(await load(query, { kind: 'edit', row, signal })),
  })
}

const loaders = new WeakMap<
  ColumnOptionsDef,
  {
    filter: NormalizedOptionsLoader
    edit: (row: unknown) => NormalizedOptionsLoader
  }
>()
export const filterLoader = (def: ColumnOptionsDef) => loaders.get(def)?.filter
export function lookupLoader(def: ColumnOptionsDef, row: unknown) {
  return loaders.get(def)?.edit(row)
}
export function canPick(
  def: ColumnOptionsDef,
  option: ColumnOption,
  row: unknown,
  object: boolean,
) {
  return (
    !option.disabled &&
    (def.lookup?.isOptionAvailable?.(object ? option.record : option, row) ??
      true)
  )
}
