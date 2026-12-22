import { useRef, useState, type RefObject } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import {
  useFormReset,
  useResetPress,
  resetButton,
} from '../../../form/src/useFieldForm'
import { focusInvalid, registerEdit } from '../../../form/src/validation'

export function useSegmentValidation({
  root,
  locked,
  message,
  waiting,
  finish,
  reset,
  editing,
  index,
  enabled = true,
}: {
  root: RefObject<HTMLDivElement | null>
  locked?: boolean
  message?: string
  waiting?: string
  reset?: () => void
  editing?: boolean
  finish?: () => void
  index?: number
  enabled?: boolean
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [checked, setChecked] = useState(false)
  const pressed = useResetPress(ref, !!editing)
  const resetting = useFormReset(ref, () => {
    if (!reset) return
    setChecked(false)
    reset()
  })
  if (checked && !message) setChecked(false)
  useIsomorphicLayoutEffect(() => {
    const input = ref.current
    if (!input) return
    input.disabled = !!locked || !input.form?.hasAttribute('data-qrl-form')
    input.setCustomValidity(message || waiting || '')
    if (!input.disabled && finish) return registerEdit(input, finish)
  })
  return {
    resetting,
    skipBlur: (target: EventTarget | null, outside = false) =>
      resetting() || pressed(target) || (outside && !!resetButton(ref, target)),
    reveal: () => setChecked(!!message),
    checked,
    input: enabled && (
      <input
        hidden
        tabIndex={-1}
        ref={ref}
        onInvalid={event => {
          event.preventDefault()
          setChecked(!!message)
          const segments =
            root.current?.querySelectorAll<HTMLElement>('[data-segment]')
          const invalid =
            segments &&
            Array.from(segments).find(segment => {
              const value = segment.getAttribute('aria-valuenow')
              return (
                value === null ||
                +value < Number(segment.getAttribute('aria-valuemin')) ||
                +value > Number(segment.getAttribute('aria-valuemax'))
              )
            })
          focusInvalid(
            event.currentTarget,
            index === undefined
              ? (invalid ?? segments?.[0])
              : segments?.[index],
          )
        }}
      />
    ),
  }
}
