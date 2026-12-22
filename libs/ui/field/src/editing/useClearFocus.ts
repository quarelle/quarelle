import { useRef, type FocusEvent } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'

/** Hand focus back to the input only when saving removes the active clear button. */
export function useClearFocus(saving: boolean, focusInput: () => void) {
  const focused = useRef<HTMLButtonElement | null>(null)
  useIsomorphicLayoutEffect(() => {
    const button = focused.current
    if (!button || button.isConnected) return
    focused.current = null
    const doc = button.ownerDocument
    if (saving && doc.activeElement === doc.body) focusInput()
  }, [saving, focusInput])
  return {
    onFocus(event: FocusEvent<HTMLButtonElement>) {
      focused.current = event.currentTarget
    },
    onBlur() {
      focused.current = null
    },
  }
}
