import { useState } from 'react'

// Compare the proposal with the application's value on the very next render.
// After reconciliation, later value changes are independent replacements.
export function useSegmentEdit<V, E extends { base: V; reported: V }>(
  value: V,
  locked: boolean,
  accepted: Partial<E> | null,
  same: (a: V, b: V) => boolean = Object.is,
) {
  const [seen, setSeen] = useState(value)
  const [edit, setEdit] = useState<E | null>(null)
  if (!same(seen, value)) setSeen(value)
  if (edit) {
    if (locked || (same(edit.reported, seen) && !same(value, seen)))
      setEdit(null)
    else if (!same(edit.reported, value)) {
      if (!accepted || (same(value, seen) && same(value, edit.base)))
        setEdit(null)
      else setEdit({ ...edit, ...accepted, reported: value })
    }
  }
  return [edit, setEdit] as const
}
