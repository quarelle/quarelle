import { useState, type RefObject } from 'react'
import { useFormReset, useResetPress } from '../../form/src/useFieldForm'
import type { NumericLimits, NumericLocale } from './numericLimits'

export type Rejection =
  'selection' | 'format' | 'cells' | 'separator' | 'currency' | 'unit'

interface Draft<T> {
  // null means a step. An empty string is an explicit clear.
  text: string | null
  initial: T | null
  latest: T | null
  limits: NumericLimits<T>
  locale: NumericLocale
}

interface EditOptions<T> {
  controlled: T | null | undefined
  defaultValue: T | null
  onValueChange?: (value: T | null) => void
  onValueCommitted?: (value: T | null) => void
  limits: NumericLimits<T>
  locale: NumericLocale
  percent: boolean
  formId?: string
  input: RefObject<HTMLInputElement | null>
}

function sameLimits<T>(a: NumericLimits<T>, b: NumericLimits<T>) {
  return (
    a.min === b.min &&
    a.max === b.max &&
    a.maxFractionDigits === b.maxFractionDigits &&
    a.step === b.step
  )
}

// Both editors keep the exact typed value. Only their parsers know how to turn
// text into a number or a decimal string. Undefined means an invalid draft.
export function useNumericEdit<T extends number | string>({
  controlled,
  defaultValue,
  onValueChange,
  onValueCommitted,
  limits,
  locale,
  percent,
  formId,
  input,
}: EditOptions<T>) {
  const [local, setLocal] = useState(defaultValue)
  const value = controlled === undefined ? local : controlled
  const [draft, setDraft] = useState<Draft<T> | null>(null)
  const [rejected, reject] = useState<Rejection | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [failedStep, setFailedStep] = useState<NumericLimits<T> | null>(null)
  const initial = draft ? draft.initial : value
  const latest = draft ? draft.latest : value
  const editLocale = draft?.locale ?? locale
  const pressingReset = useResetPress(input, !!draft)

  function clearEdit() {
    reject(null)
    setDraft(null)
    setAttempted(false)
    setFailedStep(null)
  }

  // An echo of our own change must not replace the original Escape target.
  const [previous, setPrevious] = useState({ value, percent })
  if (previous.percent !== percent || !Object.is(previous.value, value)) {
    setPrevious({ value, percent })
    if (
      previous.percent !== percent ||
      !draft ||
      !Object.is(draft.latest, value)
    )
      clearEdit()
  }

  useFormReset(
    input,
    () => {
      if (controlled === undefined) setLocal(defaultValue)
      clearEdit()
    },
    formId,
  )

  function publish(next: T | null) {
    if (Object.is(next, latest)) return
    if (controlled === undefined) setLocal(next)
    onValueChange?.(next)
  }

  function write(
    text: string | null,
    next: T | null | undefined,
    keepError = false,
  ) {
    reject(null)
    setDraft({
      initial,
      latest: next === undefined ? latest : next,
      text,
      limits,
      locale: editLocale,
    })
    setFailedStep(null)
    setAttempted(keepError)
    if (next !== undefined) publish(next)
  }

  function commit(next: T | null) {
    if (!draft) return
    clearEdit()
    publish(next)
    if (!Object.is(next, initial)) onValueCommitted?.(next)
  }

  function cancel() {
    clearEdit()
    publish(initial)
  }

  function failStep() {
    setFailedStep(limits)
    setAttempted(true)
  }

  return {
    draft,
    latest,
    locale: editLocale,
    rejected,
    reject,
    attempted,
    limitsChanged: !!draft && !sameLimits(draft.limits, limits),
    stepFailed: !!failedStep && sameLimits(failedStep, limits),
    pressingReset,
    write,
    commit,
    cancel,
    failStep,
    validate: () => setAttempted(true),
  }
}
