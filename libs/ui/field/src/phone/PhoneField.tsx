import '../../../theme/src/theme.css'
import {
  resetButton,
  useFormReset,
  useResetPress,
} from '../../../form/src/useFieldForm'
import { useUiLocale } from '../../../locale/src/UiLocaleProvider'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { Field } from '../control/Field'
import { FieldLayout, type FieldInfo } from '../layout/FieldLayout'
import { IconButton } from '../../../icon-button/src'
import { useUiIcons } from '../../../icons/src/uiIcons'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { PhoneCountry } from './PhoneCountry'
import {
  draft,
  confirmed,
  displayPhone,
  normalize,
  storedPhone,
  selectCountry,
  replaceCallingCode,
  caretAfter,
  type PhoneDraft,
} from './phoneAdapter'
import styles from './PhoneField.module.css'

/** A contact number with a searchable country selector. */
export type PhoneFieldProps = FieldInfo & {
  /** Language for country names and messages. Defaults to the inherited language. */
  lang?: string
  /** Submit a single E.164 number under this name. */
  name?: string
  /** Initial ISO 3166-1 alpha-2 code for local input. */
  defaultCountry?: string
  /** Initial digits with an optional leading plus. */
  defaultValue?: string
  /** Controlled digits with an optional leading plus. Update synchronously on edit. */
  value?: string
  /** Country context for the supplied local value. */
  country?: string
  /** Exclude the field from focus and submission. */
  disabled?: boolean
  /** Allow focus and copying without editing. */
  readOnly?: boolean
  /** Show the clear action for nonempty editable values. */
  clearable?: boolean
  /** Reports the draft without separators and the current country context. */
  onValueChange?: (value: string, country?: string) => void
  /** Reports a changed E.164 number or an empty string on Enter or group exit. */
  onValueCommitted?: (value: string) => void
}
/** Telephone input with editable calling code. The ref targets the native input. */
export const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(
  function PhoneField(
    {
      lang: language,
      name,
      defaultCountry,
      defaultValue = '',
      value,
      country,
      disabled,
      readOnly,
      clearable = true,
      onValueChange,
      onValueCommitted,
      ...info
    },
    ref,
  ) {
    const input = useRef<HTMLInputElement>(null)
    useImperativeHandle(ref, () => input.current!, [])
    const { ru, messages, lang: resolvedLang } = useUiLocale(input, language)

    const lang = ru ? 'ru' : 'en'
    const popup = useRef<HTMLDivElement>(null)
    const [initial] = useState(() =>
      storedPhone(value ?? defaultValue, country ?? defaultCountry),
    )
    const [current, setCurrent] = useState(initial)
    const [base, setBase] = useState(initial)
    const [checked, setChecked] = useState(false)
    const [rejected, setRejected] = useState(false)
    const [external, setExternal] = useState({ value, country })
    // A proposed edit is visible only once the owner accepts it. Parent
    // transformations still belong to this edit, unlike external replacements.
    const [proposal, setProposal] = useState<PhoneDraft | null>(null)
    if (proposal && value !== undefined) {
      setProposal(null)
      if (value !== external.value || country !== external.country) {
        setExternal({ value, country })
        setCurrent(
          value === proposal.raw &&
            (country === undefined || country === proposal.country)
            ? proposal
            : draft(value, country ?? proposal.country),
        )
      }
    } else if (value !== external.value || country !== external.country) {
      setExternal({ value, country })
      if (
        (value !== undefined && value !== current.raw) ||
        (country !== external.country && country !== current.country)
      ) {
        const next = storedPhone(
          value ?? current.raw,
          country ?? defaultCountry,
        )
        setCurrent(next)
        setBase(next)
        setChecked(false)
        setRejected(false)
      }
    }
    const { clear: Clear } = useUiIcons()
    const locked = !!(disabled || readOnly)
    const { raw } = current
    const formatted = displayPhone(current)
    const result = confirmed(current)
    const inputProblem =
      !raw && info.required
        ? (messages.phoneRequired ??
          (ru ? 'Введите номер телефона' : 'Enter a phone number'))
        : result === undefined
          ? !current.country && !raw.startsWith('+')
            ? (messages.phoneCountryRequired ??
              (ru
                ? 'Выберите страну или введите номер с плюсом'
                : 'Choose a country or enter a number starting with +'))
            : (messages.invalidPhone ??
              (ru
                ? 'Проверьте код и длину номера'
                : 'Check the calling code and number length'))
          : undefined

    if (checked && !inputProblem) setChecked(false)
    const pasteError = rejected
      ? (messages.pastePhone ??
        (ru
          ? 'Вставьте один номер без добавочного'
          : 'Paste one number without an extension'))
      : undefined
    const problem = pasteError || info.error || inputProblem
    const error =
      pasteError || info.error || (checked ? inputProblem : undefined)
    useIsomorphicLayoutEffect(() => {
      input.current?.setCustomValidity(problem ?? '')
    }, [problem])
    const dirty =
      current.raw !== base.raw ||
      current.country !== base.country ||
      current.selected !== base.selected
    const pressingReset = useResetPress(input, dirty || checked || rejected)
    useFormReset(input, () => {
      const next = storedPhone(value ?? defaultValue, country ?? defaultCountry)
      setCurrent(next)
      setBase(next)
      setChecked(false)
      setRejected(false)
    })
    function change(next: PhoneDraft) {
      setRejected(false)
      if (current.raw === next.raw && current.country === next.country) {
        if (current.selected !== next.selected) setCurrent(next)
        return
      }
      if (value === undefined) setCurrent(next)
      else setProposal(next)
      onValueChange?.(next.raw, next.country)
    }
    function commit(target: EventTarget | null = null) {
      if (locked || pressingReset(target)) return
      setChecked(!!inputProblem)
      if (problem || result === undefined) return
      const saved = raw.startsWith('+')
        ? current
        : storedPhone(raw, current.country)
      setCurrent(saved)
      setBase(saved)
      if (confirmed(base) !== result) onValueCommitted?.(result)
    }
    function replace(text: string, offset: number, paste = false) {
      const next = normalize(text)
      if (
        next === undefined ||
        (paste && (!next || next.replace('+', '').length > 15))
      ) {
        if (paste) setRejected(true)
        return
      }
      const removedPrefix =
        raw.startsWith('+') &&
        !next.startsWith('+') &&
        raw.endsWith(next) &&
        offset === 0
      const nextDraft = draft(
        next,
        removedPrefix ? undefined : current.country,
        current.selected,
      )
      change(nextDraft)
      const pos = caretAfter(
        displayPhone(nextDraft),
        normalize(text.slice(0, offset))?.length ?? 0,
      )
      const node = input.current
      queueMicrotask(() => {
        if (node && node === document.activeElement)
          node.setSelectionRange(pos, pos)
      })
    }
    return (
      <div data-qrl-ui="" className={styles.group}>
        <FieldLayout
          {...info}
          error={error}
          onBlur={event => {
            if (
              event.currentTarget.contains(event.relatedTarget) ||
              popup.current?.contains(event.relatedTarget)
            )
              return
            if (!event.relatedTarget && popup.current) return
            commit(event.relatedTarget)
          }}
          onKeyDown={event => {
            if (
              locked ||
              event.nativeEvent.isComposing ||
              popup.current?.contains(event.target as Node)
            )
              return
            if (
              event.key === 'Escape' &&
              !event.defaultPrevented &&
              (dirty || checked || rejected)
            ) {
              event.preventDefault()
              event.stopPropagation()
              if (rejected) {
                setRejected(false)
                return
              }
              change(base)
              setChecked(false)
            }
          }}
        >
          {bindings => (
            <Field
              {...bindings}
              ref={input}
              lang={resolvedLang}
              type="tel"
              autoComplete="tel"
              disabled={disabled}
              readOnly={readOnly}
              value={formatted}
              start={
                <PhoneCountry
                  lang={lang}
                  country={current.country}
                  locked={locked}
                  popup={popup}
                  onLeave={target => {
                    if (!resetButton(input, target)) commit()
                  }}
                  onSelect={iso => {
                    change(selectCountry(raw, iso))
                    setChecked(!!raw)
                  }}
                />
              }
              end={
                clearable && raw && !locked ? (
                  <IconButton
                    type="button"
                    size="compact"
                    shape="square"
                    label={
                      messages.clearField ??
                      (ru ? 'Очистить поле' : 'Clear field')
                    }
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => {
                      input.current?.focus()
                      change(draft('', current.country))
                    }}
                  >
                    <Clear />
                  </IconButton>
                ) : null
              }
              onInvalid={() => setChecked(!!inputProblem)}
              onChange={e => {
                if (!locked)
                  replace(
                    e.target.value,
                    e.target.selectionStart ?? e.target.value.length,
                  )
              }}
              onPaste={e => {
                if (locked) return
                e.preventDefault()
                const node = e.currentTarget
                const text = e.clipboardData.getData('text/plain')
                if (text.trimStart().startsWith('+')) {
                  const end = node.selectionEnd ?? 0
                  const updated =
                    (node.selectionStart ?? 0) <= 1 && end > 1
                      ? replaceCallingCode(raw, formatted.slice(0, end), text)
                      : undefined
                  return replace(updated ?? text, text.length, true)
                }
                const left = formatted.slice(0, node.selectionStart ?? 0)
                replace(
                  left + text + formatted.slice(node.selectionEnd ?? 0),
                  left.length + text.length,
                  true,
                )
              }}
              onKeyDown={e => {
                if (locked || e.nativeEvent.isComposing) return
                if (e.key === 'Enter') {
                  commit()
                  return
                }
                if (e.key !== 'Backspace' && e.key !== 'Delete') return
                const { selectionStart: start, selectionEnd: end } =
                  e.currentTarget
                if (
                  start === null ||
                  start !== end ||
                  e.ctrlKey ||
                  e.metaKey ||
                  e.altKey
                )
                  return
                const index =
                  (normalize(formatted.slice(0, start))?.length ?? 0) -
                  (e.key === 'Backspace' ? 1 : 0)
                if (index < 0 || index >= raw.length) return
                e.preventDefault()
                replace(raw.slice(0, index) + raw.slice(index + 1), index)
              }}
            />
          )}
        </FieldLayout>
        {name && (
          <input
            type="hidden"
            name={name}
            value={result ?? ''}
            disabled={disabled || !!problem}
          />
        )}
      </div>
    )
  },
)
