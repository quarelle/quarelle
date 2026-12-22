import { useFormReset, useResetPress } from '../../../form/src/useFieldForm'
import { useRef, useState, type RefObject, type ComponentProps } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useUiLocale } from '../../../locale/src/UiLocaleProvider'
import type { FieldLayout } from '../layout/FieldLayout'
import type { TextFieldProps } from './textProps'

type TextNode = HTMLInputElement | HTMLTextAreaElement
type Kind = NonNullable<TextFieldProps['type']> | 'textarea'
type Options = Omit<TextFieldProps, 'type' | 'start' | 'end' | 'clearable'>

// Normalize external strings as the corresponding native control does.
export function inputValue(raw: string, type: Kind) {
  if (type === 'textarea') return raw.replace(/\r\n?/g, '\n')
  const line = raw.replace(/[\r\n]/g, '')
  return type === 'email' || type === 'url'
    ? line.replace(/^[ \t\f]+|[ \t\f]+$/g, '')
    : line
}

export function useTextDraft(
  value: string,
  type: Kind,
  onReplace?: () => void,
) {
  const [draft, setDraft] = useState<{ initial: string } | null>(null)
  const previous = useRef({ value, type, draft })
  useIsomorphicLayoutEffect(() => {
    const last = previous.current
    previous.current = { value, type, draft }
    // A synchronous parent transformation accompanies a new edit marker.
    if (last.type !== type || (last.value !== value && last.draft === draft)) {
      setDraft(null)
      onReplace?.()
    }
  }, [value, type, draft, onReplace])
  return {
    draft,
    beginEdit: () => setDraft({ initial: draft?.initial ?? value }),
    setDraft,
  }
}

export function useTextControl(
  input: RefObject<TextNode | null>,
  type: Kind,
  {
    showCount,
    value: controlled,
    defaultValue = '',
    onValueChange,
    onValueCommitted,
    label,
    description,
    error,
    required,
    id,
    'aria-describedby': external,
    ...inputProps
  }: Options,
) {
  const { lang, ru, messages } = useUiLocale(input, inputProps.lang)

  const [local, setLocal] = useState(defaultValue)
  const value = inputValue(controlled ?? local, type)
  const [editing, setEditing] = useState(false)
  const [attempted, setAttempted] = useState<'format' | 'other' | null>(null)
  const { draft, beginEdit, setDraft } = useTextDraft(value, type, () =>
    setAttempted(null),
  )

  const pressingReset = useResetPress(input, !!draft || editing)
  useFormReset(
    input,
    () => {
      setLocal(defaultValue)
      setDraft(null)
      setAttempted(null)
      setEditing(false)
    },
    undefined,
    inputValue(controlled ?? defaultValue, type),
  )

  const { minLength, maxLength, readOnly, disabled } = inputProps
  const locked = readOnly || disabled
  const over = maxLength != null && value.length > maxLength
  const short =
    minLength != null && value.length > 0 && value.length < minLength
  const lengthError = over
    ? (messages.maxLength?.({ limit: maxLength! }) ??
      (ru
        ? 'Максимальная длина — ' + maxLength + '.'
        : 'Maximum length is ' + maxLength + '.'))
    : short
      ? (messages.minLength?.({ limit: minLength! }) ??
        (ru
          ? 'Минимальная длина — ' + minLength + '.'
          : 'Minimum length is ' + minLength + '.'))
      : ''
  const customError = lengthError || error || ''
  const formatMessage =
    type === 'email'
      ? (messages.invalidEmail ??
        (ru
          ? 'Введите адрес почты, например name@example.com.'
          : 'Enter an email address, such as name@example.com.'))
      : (messages.invalidUrl ??
        (ru
          ? 'Введите полный адрес, например https://example.com.'
          : 'Enter a full URL, such as https://example.com.'))
  function validationMessage() {
    if (locked || !attempted) return (over && lengthError) || error
    if (required && !value)
      return (
        messages.required ?? (ru ? 'Заполните поле.' : 'Fill in this field.')
      )
    if (lengthError) return lengthError
    if (attempted === 'format') return formatMessage
    return error
  }

  useIsomorphicLayoutEffect(() => {
    input.current?.setCustomValidity(customError)
  }, [input, customError])

  function change(next: string) {
    if (controlled === undefined) setLocal(next)
    onValueChange?.(next)
  }
  function editValue(next: string, mismatch = false) {
    if (locked) return
    setEditing(true)
    beginEdit()
    if (attempted) {
      const invalid = next ? next.length < (minLength ?? 0) : required
      setAttempted(mismatch ? 'format' : invalid ? 'other' : null)
    }
    change(next)
  }
  function commit(nextFocus: EventTarget | null = null) {
    const field = input.current
    if (locked || !field) return
    // Do not move a pressed form button by inserting an error before click.
    const action =
      (nextFocus instanceof HTMLButtonElement ||
        nextFocus instanceof HTMLInputElement) &&
      nextFocus.matches(':active') &&
      field.form &&
      nextFocus.form === field.form
        ? nextFocus
        : null
    if (pressingReset(nextFocus) || action?.type === 'reset') return
    if (!field.validity.valid) {
      if (
        action?.type === 'submit' &&
        ((!action.formNoValidate && !field.form?.noValidate) ||
          field.form?.hasAttribute('data-qrl-form'))
      )
        return
      setAttempted(field.validity.typeMismatch ? 'format' : 'other')
      return
    }
    setAttempted(null)
    if (!draft) return
    setDraft(null)
    if (value !== draft.initial) onValueCommitted?.(value)
  }

  const layout: Omit<ComponentProps<typeof FieldLayout>, 'children'> = {
    id,
    label,
    description,
    error: validationMessage(),
    required,
    'aria-describedby': external,
    counter: showCount
      ? maxLength == null
        ? String(value.length)
        : value.length + ' / ' + maxLength
      : undefined,
    onBlur: event => {
      if (!event.currentTarget.contains(event.relatedTarget))
        commit(event.relatedTarget)
    },
    onKeyDown: event => {
      if (locked || event.defaultPrevented || event.nativeEvent.isComposing)
        return
      if (
        type !== 'textarea' &&
        event.key === 'Enter' &&
        event.target === input.current
      )
        commit()
      if (event.key === 'Escape' && (draft || attempted)) {
        event.preventDefault()
        event.stopPropagation()
        setAttempted(null)
        setDraft(null)
        if (draft && draft.initial !== value) change(draft.initial)
      }
    },
  }
  const control = {
    ...inputProps,
    lang,
    value,
    onChange: (event: React.ChangeEvent<TextNode>) =>
      editValue(
        event.currentTarget.value,
        event.currentTarget.validity.typeMismatch,
      ),
    onInvalid: (event: React.InvalidEvent<TextNode>) =>
      setAttempted(
        event.currentTarget.validity.typeMismatch ? 'format' : 'other',
      ),
  }
  return {
    layout,
    control,
    ru,
    messages,
    locked,
    editValue,
    editing,
    setEditing,
  }
}
