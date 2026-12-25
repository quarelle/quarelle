export type Key = string | number | boolean
/** @inline */
export type Limits = {
  /**
   * Minimum required to submit.
   *
   * @defaultValue 1 when required, otherwise 0
   */
  minSelected?: number
  /** Maximum number of selected items. */
  maxSelected?: number
  /**
   * Requires at least one selection in a multiple-choice group.
   *
   * @defaultValue `false`
   */
  required?: boolean
}

export function selectionModel<K extends Key>(
  value: readonly K[],
  { minSelected = 0, maxSelected, required }: Limits,
) {
  const min = Math.max(required ? 1 : 0, minSelected)
  if (
    !Number.isSafeInteger(minSelected) ||
    minSelected < 0 ||
    (maxSelected !== undefined &&
      (!Number.isSafeInteger(maxSelected) ||
        maxSelected < 1 ||
        maxSelected < min))
  ) {
    throw new RangeError(
      'Expected integer bounds with 0 <= minSelected <= maxSelected and maxSelected >= 1',
    )
  }
  const selected = new Set(value)
  const count = selected.size
  const full = maxSelected !== undefined && count >= maxSelected
  const error: 'minimum' | 'maximum' | null =
    count < min
      ? 'minimum'
      : maxSelected !== undefined && count > maxSelected
        ? 'maximum'
        : null
  const blocked = (key: K) => full && !selected.has(key)
  function isDisabled(item: { value: K; disabled?: boolean }) {
    return !!item.disabled || blocked(item.value)
  }
  function toggle(key: K) {
    if (blocked(key)) return
    const next = new Set(selected)
    if (!next.delete(key)) next.add(key)
    return [...next]
  }
  return {
    selected,
    count,
    min,
    full,
    error,
    blocked,
    isDisabled,
    toggle,
    has: (key: K) => selected.has(key),
  }
}

type Many<K extends Key> = Limits & {
  /** A key or null for an empty field. In multiple mode, an array of keys. */
  value: readonly K[]
  /** Receives the new key or key array as soon as the selection changes. */
  onValueChange: (value: K[]) => void
}
/** @inline */
type Single<K extends Key, Empty> = {
  minSelected?: never
  maxSelected?: never
  required?: never
  /** A key or null for an empty field. In multiple mode, an array of keys. */
  value: K | null
  /** Receives the new key or key array as soon as the selection changes. */
  onValueChange: (value: K | Empty) => void
}

export type SelectionProps<K extends Key, Empty extends null = never> =
  | (Single<K, Empty> & {
      /**
       * Allow multiple selections.
       *
       * @defaultValue `false`
       */
      multiple?: false
    })
  | (Many<K> & {
      /** Allow multiple selections. */
      multiple: true
    })
