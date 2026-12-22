import { useRef, type Ref } from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useForwardedNode } from '../../../runtime/react/src/assignRef'

// Native reset copies defaultChecked synchronously. React owns the current value
// but does not update that baseline when a controlled checkbox changes.
export function useCheckInput(
  resetTo: boolean,
  forwarded?: Ref<HTMLInputElement>,
) {
  const input = useRef<HTMLInputElement>(null)
  const inputRef = useForwardedNode(input, forwarded)
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    if (node && node.defaultChecked !== resetTo) node.defaultChecked = resetTo
  })
  return { input, inputRef }
}
