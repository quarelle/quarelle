import { useState } from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { isOverflowing, watchOverflow } from './overflow'

/** Removing tabindex from focused text can move focus to the document. */
export function useClippedText<T extends HTMLElement>() {
  const [node, ref] = useState<T | null>(null)
  const [clipped, setClipped] = useState(false)
  useIsomorphicLayoutEffect(() => {
    setClipped(isOverflowing(node))
    if (node) return watchOverflow(node, setClipped)
  }, [node])
  return { ref, clipped, tabIndex: clipped ? 0 : -1 }
}
