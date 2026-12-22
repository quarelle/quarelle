import '../../theme/src/theme.css'
import { focusInvalid } from '../../form/src/validation'
import { useFieldMessage } from '../../field/src/layout/useFieldMessage'
import {
  forwardRef,
  useRef,
  useImperativeHandle,
  useId,
  useMemo,
  type Ref,
  type KeyboardEvent,
} from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useNumericEdit } from './useNumericEdit'
import {
  numericLimits,
  parseSafeNumber,
  shiftPercent,
  plain,
  type NumericLimits,
  type NumericLocale,
} from './numericLimits'
import { currencySettings } from './currency'
import { useNumericMask } from './useNumericMask'
import { Minus, Plus } from 'lucide-react'
import {
  Field,
  FieldError,
  type FieldProps,
} from '../../field/src/control/Field'
import {
  useUiLocale,
  isRussian,
  type UiMessages,
} from '../../locale/src/UiLocaleProvider'
import { useClippedValue } from '../../field/src/editing/useClippedValue'
import { Tooltip } from '../../tooltip/src'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../icon-button/src/IconButtonContext'
import { IconButton as BuiltinIconButton } from '../../icon-button/src'
import styles from './NumericField.module.css'

// ADR 0279. Text and mask state stay private to the input.
export type { NumericLocale }
/** @inline */
type Native = Omit<
  FieldProps,
  | 'render'
  | 'value'
  | 'defaultValue'
  | 'type'
  | 'step'
  | 'min'
  | 'max'
  | 'inputMode'
  | 'onChange'
  | 'onInput'
  | 'children'
  | 'pattern'
  | 'maxLength'
  | 'minLength'
>
/** @inline */
type NumericProps<T> = Native &
  Partial<NumericLimits<T>> & {
    /** Display digit groups while editing. */
    useGrouping?: boolean
    /** Minimum displayed fraction digits after commit. */
    minFractionDigits?: number
    /** Visible label associated with the text input. */
    label?: string
    /** Number format, independent of the language of validation messages. */
    locale?: NumericLocale
    /** Display decrement and increment buttons. Arrow keys remain available. */
    showStepper?: boolean
    /** Controlled value. Use null to clear the field. */
    value?: T | null
    /** Initial uncontrolled value. */
    defaultValue?: T | null
    /** Reports valid edits, clearing and restoration on Escape. */
    onValueChange?: (value: T | null) => void
    /** Reports a changed value once on Enter in the input or when focus leaves the group. */
    onValueCommitted?: (value: T | null) => void
  }

/** @inline */
type UnitFormat =
  | { style: 'unit'; unit: string; label?: never }
  | { style: 'unit'; label: string; unit?: never }

/** Props for editing a safe JavaScript number.
 * @interface
 */
export type NumberFieldProps = NumericProps<number> & {
  /** Display a percentage ratio or append a localized unit or custom label. */
  format?: { style: 'percent' } | UnitFormat
}
/** Props for editing a decimal string with a dot and no group separators.
 * @interface
 */
export type DecimalFieldProps = NumericProps<string> & {
  /** Display a ratio, currency amount or measurement without rounding. */
  format?:
    | UnitFormat
    | { style: 'percent' }
    | {
        style: 'currency'
        /** Three-letter ISO 4217 currency code. */ currency: string
        currencyDisplay?: 'symbol' | 'code'
      }
}

const unsupported = /[^0-9+.,-]/
const complete = /^[+-]?\d+([.,]\d+)?$/
const wrongSeparator = (mark: string) => (mark === ',' ? '.' : ',')

function inputError(
  text: string,
  mark: string,
  ru: boolean,
  messages: UiMessages,
) {
  if (/^[+-]?$/.test(text))
    return (
      messages.digitsAfterSign ??
      (ru ? 'Введите цифры после знака.' : 'Enter digits after the sign.')
    )
  if (text.includes(wrongSeparator(mark)))
    return (
      messages.decimalSeparator?.({ separator: mark }) ??
      (ru
        ? 'Дробный разделитель — «' + mark + '».'
        : 'Use “' + mark + '” as the decimal separator.')
    )
  if (/^[+-]?\d+[.,]$/.test(text))
    return (
      messages.digitsAfterSeparator ??
      (ru
        ? 'Введите цифры после разделителя.'
        : 'Enter digits after the decimal separator.')
    )
  if (complete.test(text))
    return (
      messages.numberOutOfRange ??
      (ru
        ? 'Число выходит за допустимый диапазон.'
        : 'The number is out of range.')
    )
  return (
    messages.numberExample?.({ separator: mark }) ??
    (ru
      ? 'Введите число в формате 1' + mark + '25.'
      : 'Enter a number in the format 1' + mark + '25.')
  )
}

// The value, selection and mask always belong to the same native input.
const NumericControl = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {
    suffix: string
    clipped: boolean
    stepped: boolean
  }
>(({ suffix, clipped, stepped, ...props }, ref) => {
  const text = String(props.value ?? '')
  return (
    <>
      <Tooltip title={clipped ? text : ''} interactive>
        <input {...props} ref={ref} />
      </Tooltip>
      {clipped && (suffix || stepped) && (
        <span
          data-field-preview=""
          data-stepped={stepped || undefined}
          aria-hidden="true"
        >
          <span>{text.slice(0, text.length - suffix.length)}</span>
          <span>{suffix}</span>
        </span>
      )}
    </>
  )
})
NumericControl.displayName = 'NumericControl'

function NumericInput<T extends string | number>({
  value: controlled,
  defaultValue = null,
  onValueChange,
  onValueCommitted,
  label,
  locale: formatLocale,
  lang,
  id: inputId,
  currency,
  percent,
  unitFormat,
  parse,
  inputRef,
  useGrouping = true,
  minFractionDigits = 0,
  maxFractionDigits,
  min,
  max,
  step,
  showStepper = true,
  disabled,
  readOnly,
  invalid,
  end,
  name,
  onKeyDown,
  onInvalid,
  onPasteCapture,
  'aria-describedby': describedBy,
  ...native
}: NumericProps<T> & {
  unitFormat?: UnitFormat
  percent: boolean
  currency?: ReturnType<typeof currencySettings>
  step: T
  inputRef: Ref<HTMLInputElement>
  parse: (text: string) => T | undefined
}) {
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const generated = useId()
  const id = inputId ?? generated
  const limits = { min, max, step, maxFractionDigits }
  const locked = disabled || readOnly
  const input = useRef<HTMLInputElement | null>(null)
  const {
    lang: resolvedLang,
    ru,
    messages,
    locale: region,
  } = useUiLocale(input, lang, undefined, formatLocale)
  const locale =
    formatLocale ?? ((region ? isRussian(region) : ru) ? 'ru-RU' : 'en-US')
  const edit = useNumericEdit({
    controlled,
    defaultValue,
    onValueChange,
    onValueCommitted,
    limits,
    locale,
    percent,
    formId: native.form,
    input,
  })
  const { draft, latest, rejected, attempted } = edit
  const {
    ref,
    onPaste,
    format,
    mark,
    layout,
    invalidUnit,
    raw: unmask,
  } = useNumericMask(
    input,
    edit.locale,
    useGrouping,
    edit.reject,
    rejected === 'separator',
    percent,
    unitFormat?.unit,
    unitFormat?.label,
    currency,
  )
  useImperativeHandle(inputRef, () => input.current!, [input])

  const visible = (n: T) =>
    percent ? shiftPercent(plain(n), 'display') : plain(n)
  const display = (n: T) => visible(n).replace('.', mark)
  const precisionValid =
    Number.isSafeInteger(minFractionDigits) &&
    minFractionDigits >= 0 &&
    minFractionDigits <= 100 &&
    minFractionDigits <= (limits.maxFractionDigits ?? Infinity)
  const text =
    (draft?.text != null && layout ? layout.wrap(draft.text) : draft?.text) ??
    (latest === null
      ? ''
      : format(visible(latest), precisionValid ? minFractionDigits : 0))
  const clipped = useClippedValue(input, text)
  const suffix =
    layout && !layout.prefix ? text.slice(layout.strip(text).length) : ''
  const stepped = draft?.text === null
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    if (!node || !stepped || node.scrollWidth <= node.clientWidth) return
    const end = text.length - suffix.length
    node.setSelectionRange(end, end)
    node.scrollTo({ left: node.scrollWidth, behavior: 'instant' })
  }, [input, stepped, text, suffix])
  // После шага нули для отображения не меняют масштаб значения.
  const raw =
    draft?.text != null
      ? unmask(text).trim()
      : latest === null
        ? ''
        : display(latest)
  const model = numericLimits(
    percent && maxFractionDigits !== undefined
      ? { ...limits, maxFractionDigits: maxFractionDigits + 2 }
      : limits,
  )
  const configured =
    !invalidUnit &&
    currency !== null &&
    model.configured &&
    precisionValid &&
    (maxFractionDigits === undefined || Number.isSafeInteger(maxFractionDigits))
  const limit = maxFractionDigits
  const integer = limit === 0
  function readNumber(source: string, original?: T | null) {
    const entered = source.replace(mark, '.').replace(/^\+(?=\d)/, '')
    const normalized = percent
      ? original != null
        ? plain(original)
        : shiftPercent(entered, 'store')
      : entered
    const wrong = source.includes(wrongSeparator(mark))
    const issue =
      integer && /[.,]/.test(source)
        ? 'integer'
        : wrong
          ? 'syntax'
          : model.check(normalized)
    const parsed = issue ? undefined : normalized ? parse(normalized) : null
    return { normalized, wrong, issue, parsed }
  }
  const { normalized, wrong, issue, parsed } = readNumber(
    raw,
    draft?.text == null ? latest : undefined,
  )
  function message() {
    if (invalidUnit)
      return (
        messages.invalidUnit ??
        (ru ? 'Проверьте единицу измерения.' : 'Check the unit of measure.')
      )
    if (rejected === 'unit')
      return (
        messages.pasteUnit ??
        (ru
          ? 'Вставьте число без единицы или с единицей поля.'
          : 'Paste a number alone or with the field’s unit.')
      )
    if (unitFormat && rejected === 'selection')
      return (
        messages.selectMeasurement ??
        (ru
          ? 'Для вставки числа с единицей выделите всё значение.'
          : 'Select the entire value to paste a measurement.')
      )
    if (currency === null)
      return (
        messages.invalidCurrency ??
        (ru
          ? 'Проверьте код и формат валюты.'
          : 'Check the currency code and format.')
      )
    if (rejected === 'currency' && currency)
      return (
        messages.pasteCurrency?.({ currency: currency.code }) ??
        (ru
          ? 'Вставьте сумму в ' + currency.code + '.'
          : 'Paste an amount in ' + currency.code + '.')
      )
    if (!configured)
      return (
        messages.invalidNumberSettings ??
        (ru
          ? 'Проверьте настройки диапазона, шага и точности.'
          : 'Check the range, step and precision settings.')
      )
    if (native.required && attempted && parsed === null && !locked && !rejected)
      return (
        messages.numberRequired ?? (ru ? 'Введите число.' : 'Enter a number.')
      )
    if (rejected === 'separator') return inputError(',', mark, ru, messages)
    if (rejected === 'cells')
      return (
        messages.pasteNumber ??
        (ru ? 'Вставьте одно число.' : 'Paste a single number.')
      )
    if (percent && rejected === 'selection')
      return (
        messages.selectPercent ??
        (ru
          ? 'Для вставки процентов выделите всё значение.'
          : 'Select the entire value to paste a percentage.')
      )
    if (percent && rejected === 'format')
      return (
        messages.pastePercent ??
        (ru
          ? 'Вставьте число с одним знаком % в конце или без него.'
          : 'Paste a number with or without a single trailing % sign.')
      )
    if (rejected === 'selection')
      return (
        messages.selectGroupedNumber ??
        (ru
          ? 'Для вставки числа с разделителями выделите всё значение.'
          : 'Select the whole value to paste a grouped number.')
      )
    if (rejected === 'format')
      return (
        messages.invalidNumber ??
        (ru
          ? 'Проверьте цифры и разделители в числе.'
          : 'Check the digits and separators.')
      )
    if (integer && /[.,]/.test(raw))
      return (
        messages.integerRequired ??
        (ru ? 'Введите целое число.' : 'Enter a whole number.')
      )
    if (issue === 'min')
      return (
        messages.minimumNumber?.({ value: display(min!) }) ??
        (ru
          ? 'Введите число не меньше ' + display(min!) + '.'
          : 'Enter a number greater than or equal to ' + display(min!) + '.')
      )
    if (issue === 'max')
      return (
        messages.maximumNumber?.({ value: display(max!) }) ??
        (ru
          ? 'Введите число не больше ' + display(max!) + '.'
          : 'Enter a number less than or equal to ' + display(max!) + '.')
      )
    if (issue === 'precision')
      return (
        messages.decimalPlaces?.({ limit: limit!, separator: mark }) ??
        (ru
          ? (limit === 1 ? 'Один знак' : 'До ' + limit + ' знаков') +
            ' после ' +
            (mark === ',' ? 'запятой.' : 'точки.')
          : limit === 1
            ? 'Use at most one decimal place.'
            : 'Use at most ' + limit + ' decimal places.')
      )
    if (edit.stepFailed || (!issue && !wrong && parsed === undefined))
      return (
        messages.numberPrecision ??
        (ru
          ? 'Число нельзя сохранить без потери точности.'
          : 'This number cannot be saved without losing precision.')
      )
    if (parsed === undefined) return inputError(raw, mark, ru, messages)
    return ''
  }
  const error = message()
  const showError =
    !!error &&
    (!draft ||
      edit.limitsChanged ||
      attempted ||
      rejected !== null ||
      issue === 'integer' ||
      !configured)
  useIsomorphicLayoutEffect(() => {
    input.current?.setCustomValidity(error)
  }, [error, input])
  function apply(direction?: 1 | -1) {
    if (locked) return
    if (rejected || !configured || parsed === undefined) {
      edit.validate()
      return
    }
    if (!direction && parsed === null && native.required) {
      edit.validate()
      return
    }
    if (!direction) {
      edit.commit(parsed)
      return
    }
    const next = !model.atEnd(normalized, direction)
      ? parse(model.shift(normalized, direction))
      : parsed
    if (next === undefined) {
      edit.failStep()
      return
    }
    if (next === null || Object.is(next, latest)) return
    if (model.atEnd(plain(next), direction))
      input.current?.focus({ preventScroll: true })
    edit.write(null, next)
  }
  function pressStep(direction: 1 | -1, detail: number) {
    if (detail > 0) input.current?.focus({ preventScroll: true })
    apply(direction)
  }
  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (locked || event.defaultPrevented || event.nativeEvent.isComposing)
      return
    if (
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key.length === 1 &&
      unsupported.test(event.key)
    ) {
      event.preventDefault()
      return
    }
    switch (event.key) {
      case 'Enter':
        apply()
        break
      case 'ArrowUp':
        apply(1)
        break
      case 'ArrowDown':
        apply(-1)
        break
      default:
        return
    }
    event.preventDefault()
  }
  const errorBox = useFieldMessage(showError ? error : undefined)
  const errorId = id + '-error'
  return (
    <div
      data-qrl-ui=""
      className={styles.root}
      onKeyDown={event => {
        if (
          locked ||
          event.defaultPrevented ||
          event.key !== 'Escape' ||
          event.nativeEvent.isComposing ||
          (!draft && !error)
        )
          return
        event.preventDefault()
        edit.cancel()
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (event.currentTarget.contains(next) || edit.pressingReset(next))
          return
        apply()
      }}
    >
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      {name && (
        <input
          type="hidden"
          name={name}
          form={native.form}
          disabled={disabled}
          value={parsed == null ? '' : plain(parsed)}
        />
      )}
      <Field
        {...native}
        render={
          <NumericControl suffix={suffix} clipped={clipped} stepped={stepped} />
        }
        lang={resolvedLang}
        disabled={disabled}
        readOnly={readOnly}
        id={id}
        value={text}
        ref={ref}
        onPasteCapture={event => {
          onPasteCapture?.(event)
          if (!locked && !event.defaultPrevented) onPaste(event)
        }}
        onInvalid={event => {
          onInvalid?.(event)
          if (event.defaultPrevented) return
          event.preventDefault()
          edit.validate()
          focusInvalid(event.currentTarget, event.currentTarget)
        }}
        inputMode={integer ? 'numeric' : 'decimal'}
        invalid={invalid || showError}
        aria-describedby={
          [describedBy, showError && errorId].filter(Boolean).join(' ') ||
          undefined
        }
        onInput={event => {
          if (locked) return
          const incoming = unmask(event.currentTarget.value).trim()
          if (unsupported.test(incoming)) {
            event.currentTarget.value = text
            return
          }
          const next = configured ? readNumber(incoming).parsed : undefined
          edit.write(
            layout?.strip(event.currentTarget.value) ??
              event.currentTarget.value,
            next,
            showError &&
              (next === undefined || (next === null && !!native.required)),
          )
        }}
        onKeyDown={keyDown}
        end={
          showStepper ? (
            <>
              {' '}
              {end}
              {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: подмена кнопки из карты экземпляра. */}
              <IconButton
                size="compact"
                shape="square"
                label={messages.decrease ?? (ru ? 'Уменьшить' : 'Decrease')}
                disabled={
                  locked ||
                  !configured ||
                  (!wrong && model.atEnd(normalized, -1))
                }
                onMouseDown={event => event.preventDefault()}
                onClick={event => pressStep(-1, event.detail)}
              >
                <Minus />
              </IconButton>
              {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: подмена кнопки из карты экземпляра. */}
              <IconButton
                size="compact"
                shape="square"
                label={messages.increase ?? (ru ? 'Увеличить' : 'Increase')}
                disabled={
                  locked ||
                  !configured ||
                  (!wrong && model.atEnd(normalized, 1))
                }
                onMouseDown={event => event.preventDefault()}
                onClick={event => pressStep(1, event.detail)}
              >
                <Plus />
              </IconButton>
            </>
          ) : (
            end
          )
        }
      />
      <div {...errorBox}>
        {showError && (
          <FieldError id={errorId} role="alert">
            {error}
          </FieldError>
        )}
      </div>
    </div>
  )
}

/** Edit a number without silently dropping significant digits. */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(
  ({ format, ...props }, ref) => (
    <NumericInput
      {...props}
      inputRef={ref}
      unitFormat={format?.style === 'unit' ? format : undefined}
      percent={format?.style === 'percent'}
      step={props.step ?? (format?.style === 'percent' ? 0.01 : 1)}
      parse={parseSafeNumber}
    />
  ),
)
NumberField.displayName = 'NumberField'

function decimalStepSize(digits: number | undefined, money: boolean) {
  if (digits === 0) return '1'
  if (!money || digits === undefined) return digits === 1 ? '0.1' : '0.01'
  if (!Number.isInteger(digits) || digits < 0 || digits > 100) return ''
  return '0.' + '0'.repeat(digits - 1) + '1'
}

/** Edit a decimal string while preserving its scale and significant digits. */
export const DecimalField = forwardRef<HTMLInputElement, DecimalFieldProps>(
  (props, ref) => {
    const { format, ...rest } = props
    const percent = format?.style === 'percent'
    const {
      style,
      currency: code,
      currencyDisplay,
    } = (format?.style === 'currency' ? format : undefined) ?? {}
    const currency = useMemo(
      () => currencySettings(style, code, currencyDisplay),
      [style, code, currencyDisplay],
    )
    const digits =
      props.maxFractionDigits ??
      (currency
        ? Math.max(currency.digits, props.minFractionDigits ?? 0)
        : undefined)
    const minimum =
      props.minFractionDigits ??
      (currency ? Math.min(currency.digits, digits ?? currency.digits) : 0)
    const step =
      props.step ?? (percent ? '0.01' : decimalStepSize(digits, !!currency))
    return (
      <NumericInput
        {...rest}
        unitFormat={format?.style === 'unit' ? format : undefined}
        currency={currency}
        percent={percent}
        minFractionDigits={minimum}
        maxFractionDigits={digits}
        inputRef={ref}
        step={step}
        parse={text => text}
      />
    )
  },
)
DecimalField.displayName = 'DecimalField'
