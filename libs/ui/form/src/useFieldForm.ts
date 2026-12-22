import { useRef, type RefObject } from 'react'
import { useLatest } from '../../../runtime/react/src/useLatest'
import { registerEdit } from './validation'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'

type ControlRef = RefObject<HTMLInputElement | HTMLTextAreaElement | null>

// A portaled popup may close on pointerdown, before the mousedown that
// transfers focus to a reset button.
export function resetButton(input: ControlRef, target: EventTarget | null) {
  const action =
    target instanceof Element ? target.closest('button,input') : null
  return (action instanceof HTMLButtonElement ||
    action instanceof HTMLInputElement) &&
    action.type === 'reset' &&
    action.form &&
    action.form === input.current?.form
    ? action
    : null
}

// Blur precedes the reset event. A pressed button may not receive focus or
// match :active. Tabbing to that same button is still a normal commit.
export function useResetPress(input: ControlRef, editing: boolean) {
  const pressed = useRef<Element | null>(null)
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    if (!editing || !node) return
    const doc = node.ownerDocument
    function down(event: MouseEvent) {
      pressed.current =
        event.button === 0 ? resetButton(input, event.target) : null
    }
    function clear() {
      pressed.current = null
    }
    doc.addEventListener('mousedown', down, true)
    doc.addEventListener('mouseup', clear, true)
    return () => {
      clear()
      doc.removeEventListener('mousedown', down, true)
      doc.removeEventListener('mouseup', clear, true)
    }
  }, [input, editing])
  return (next: EventTarget | null) =>
    !!pressed.current && (!next || next === pressed.current)
}

export function useFormReset(
  input: ControlRef,
  reset: () => void,
  formId?: string,
  resetValue?: string,
) {
  const restore = useLatest(reset)
  const baseline = useLatest(resetValue)
  const resetting = useRef<Event | null>(null)
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    const form = node?.form
    if (!form || !node) return
    let unregister: (() => void) | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    function onReset(event: Event) {
      // React mirrors the current value after input. Restore the native
      // baseline before the browser applies an uncancelled reset.
      const control = input.current
      if (!control) return
      if (baseline.current !== undefined)
        control.defaultValue = baseline.current
      clearTimeout(timer)
      unregister?.()
      resetting.current = event
      // The form owner can cancel reset later during event propagation.
      const finish = () => {
        clearTimeout(timer)
        unregister?.()
        resetting.current = null
        if (!event.defaultPrevented) {
          // A native reset bypasses React's value setter. Synchronize it as
          // well so retyping the previous value still dispatches onChange.
          if (
            baseline.current !== undefined &&
            control.value === baseline.current
          )
            control.value = baseline.current
          restore.current()
        }
      }
      // Form may validate before the deferred React update. Only native
      // reset controls use this slot. Segmented editors register their own.
      if (baseline.current !== undefined)
        unregister = registerEdit(control, finish)
      timer = setTimeout(finish)
    }
    form.addEventListener('reset', onReset)
    return () => {
      clearTimeout(timer)
      unregister?.()
      resetting.current = null
      form.removeEventListener('reset', onReset)
    }
  }, [input, formId, restore, baseline])
  return () => resetting.current?.defaultPrevented === false
}
