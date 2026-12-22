/** Сортировка lookup по подписи, массивы поэлементно, пустые последними (ADR 0402). */
import { uniqueLookupItems } from '../../../options/src/lookupSet'
import { objectLabelOf } from '../../../../grid/engine/src/values/dataTypeFormat'
import type { ResolvedDataType } from '../../../../grid/engine/src/values/dataTypes'
import { constructSortFn } from '@tanstack/react-table'

import {
  type ColumnOptionsDef,
  optionLabelOf,
  hasColumnOptions,
  isEmptyOptionValue,
} from '../../../../grid/engine/src/columns/columnOptions'

export interface SortColumn {
  id: string
  getDataType?: () => ResolvedDataType | undefined
  table: object
  columnDef: ColumnOptionsDef & { sortFn?: unknown; invertSorting?: boolean }
  getIsSorted: () => false | 'asc' | 'desc'
}

const collator = new Intl.Collator()
const RANK_LIMIT = 64

interface TextRank {
  text: string
  rank: number
}

/** Ключи держат ссылку на ранг: вставка сдвигает числа, сохраняя порядок ключей. */
const createTextRanks = () => {
  const byText = new Map<string, TextRank>()
  const ordered: TextRank[] = []
  return (text: string): TextRank | string => {
    const cached = byText.get(text)
    if (cached) return cached
    if (byText.size === RANK_LIMIT) return text

    const index = ordered.findIndex(
      key => collator.compare(key.text, text) >= 0,
    )
    const rank = index < 0 ? ordered.length : index
    const next = ordered[rank]
    if (next && collator.compare(next.text, text) === 0) {
      byText.set(text, next)
      return next
    }

    const key = { text, rank }
    ordered.splice(rank, 0, key)
    for (let i = rank + 1; i < ordered.length; i++) ordered[i]!.rank = i
    byText.set(text, key)
    return key
  }
}

const compareText = (a: TextRank | string, b: TextRank | string) =>
  typeof a === 'object' && typeof b === 'object'
    ? a.rank - b.rank
    : collator.compare(
        typeof a === 'string' ? a : a.text,
        typeof b === 'string' ? b : b.text,
      )

type SortKey = string | TextRank
function keyOf(
  column: SortColumn,
  value: unknown,
  rank: ReturnType<typeof createTextRanks>,
): SortKey {
  const type = column.getDataType?.()
  return rank(
    type?.base === 'object'
      ? objectLabelOf(type.definition, value)
      : optionLabelOf(column.table, column, value),
  )
}

/** Ключ значения: пустое — отметка, массив — ключи элементов. */
type ValueKey = typeof EMPTY | SortKey | SortKey[]

const EMPTY = Symbol('empty')

/** Одиночный ключ — список из одного: смесь значения и массива сравнивается поэлементно. */
const compareValueKeys = (a: SortKey | SortKey[], b: SortKey | SortKey[]) => {
  if (!Array.isArray(a) && !Array.isArray(b)) return compareText(a, b)
  const itemsA = Array.isArray(a) ? a : [a]
  const itemsB = Array.isArray(b) ? b : [b]
  const length = Math.min(itemsA.length, itemsB.length)
  for (let i = 0; i < length; i++) {
    const order = compareText(itemsA[i], itemsB[i])
    if (order !== 0) return order
  }
  return itemsA.length - itemsB.length
}

/**
 * Функция сортировки колонки по контракту `constructSortFn`: ключ считается один раз
 * на значение (`resolveDataValue`), пустые — после непустых в обе стороны.
 */
export const optionLabelSortFn = (column: SortColumn) => {
  const rank = createTextRanks()
  return constructSortFn({
    resolveDataValue: (value: unknown): ValueKey => {
      if (isEmptyOptionValue(value)) return EMPTY
      if (!Array.isArray(value)) return keyOf(column, value, rank)
      if (!column.columnDef.lookup?.multiple)
        return value.map(item => keyOf(column, item, rank))
      return Array.from(uniqueLookupItems(column, value).values(), item =>
        keyOf(column, item, rank),
      ).sort(compareText)
    },
    sort: (a: unknown, b: unknown) => {
      const emptyA = a === EMPTY
      const emptyB = b === EMPTY
      if (emptyA || emptyB) {
        // Модель обращает результат по убыванию и при invertSorting — заранее
        // обращаем, чтобы пустые остались внизу.
        const flipped =
          (column.getIsSorted() === 'desc') !== !!column.columnDef.invertSorting
        const order = Number(emptyA) - Number(emptyB)
        return flipped ? -order : order
      }
      return compareValueKeys(
        a as SortKey | SortKey[],
        b as SortKey | SortKey[],
      )
    },
  } as never)
}

/** Gives a column with options and no sort function of its own sorting by label. */
export const optionLabelSortFeature = {
  initColumnInstanceData: (column: SortColumn) => {
    const { columnDef } = column
    if (columnDef.sortFn === 'auto' && hasColumnOptions(columnDef)) {
      columnDef.sortFn = optionLabelSortFn(column)
    }
  },
}
