import { useState, type RefObject } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'

function isClipped(node: HTMLInputElement) {
  return node.clientWidth > 0 && node.scrollWidth > node.clientWidth
}

export function useClippedValue(
  input: RefObject<HTMLInputElement | null>,
  text: string,
) {
  const [clipped, setClipped] = useState(false)
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    if (node) setClipped(isClipped(node))
  }, [input, text])
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    if (!node) return
    const observer = new ResizeObserver(() => setClipped(isClipped(node)))
    observer.observe(node)
    return () => observer.disconnect()
  }, [input])
  return clipped
}
