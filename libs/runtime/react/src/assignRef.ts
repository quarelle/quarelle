import { REACT_MAJOR } from './reactVersion'
import { type Ref, type RefObject, useCallback } from 'react'

/** Передаёт узел в ref любого вида: callback-ref или объект. */
export const assignRef = <T>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/** В React 18 отсоединение всегда приходит как null, в 19 ref может вернуть очистку. */
export function useForwardedNode<T>(
  ownRef: RefObject<T | null>,
  ref: Ref<T> | undefined,
) {
  return useCallback(
    (node: T | null) => {
      ownRef.current = node
      if (typeof ref !== 'function') {
        assignRef(ref, node)
        return
      }
      const cleanup = ref(node)
      if (typeof cleanup === 'function' && REACT_MAJOR >= 19) {
        return () => {
          ownRef.current = null
          cleanup()
        }
      }
    },
    [ownRef, ref],
  )
}
