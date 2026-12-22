import '../../../theme/src/theme.css'
import { useSegmentValidation } from '../segments/useSegmentValidation'
import {
  UiLocaleProvider,
  useUiLocale,
  type UiMessages,
} from '../../../locale/src/UiLocaleProvider'
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from 'react'
import { Popover } from '@base-ui/react/popover'
import { CalendarDays } from 'lucide-react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import clsx from 'clsx'
import {
  FieldLayout,
  type FieldInfo,
} from '../../../field/src/layout/FieldLayout'
import { IconButton as BuiltinIconButton } from '../../../icon-button/src'
import { useRoleComponent } from '../../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../../icon-button/src/IconButtonContext'
import { useUiIcons } from '../../../icons/src/uiIcons'
import { useClearFocus } from '../../../field/src/editing/useClearFocus'
import { PopupSurface } from '../../../popup/src/surface/PopupSurface'
import { ThemePortal } from '../../../theme/src/portalContainer'
import { readTime, formatTime, type Time } from '../timeValue'
import { useSegmentEdit } from '../segments/useSegmentEdit'
import { validDay } from '../calendarDates'
import { PublicCalendar } from '../Calendar'
import type { CalendarProps } from '../calendarTypes'
import {
  stepPart,
  dateOfParts,
  dateParts,
  dateOrder,
  limits,
  type Part,
  type Parts,
} from '../dateSegments'
import field from '../../../field/src/control/Field.module.css'
import styles from '../segments/Segments.module.css'
import local from './DateField.module.css'

/** One civil date, with a shared edit session for segments and calendar. */
export type DateFieldProps = Omit<FieldInfo, 'required'> &
  Pick<
    CalendarProps,
    | 'locale'
    | 'timeZone'
    | 'month'
    | 'onMonthChange'
    | 'loading'
    | 'isDateDisabled'
    | 'getDateTooltip'
  > & {
    /** Gregorian date in YYYY-MM-DD format or null when empty. */
    value: string | null
    /** Reports a complete available date or a clear. */
    onValueChange: (value: string | null) => void
    /** Reports an accepted change on Enter or leaving the whole field. */
    onValueCommitted?: (value: string | null) => void
    /** Prevent editing while allowing keyboard focus. */
    readOnly?: boolean
    /** Prevent editing and skip keyboard focus. */
    disabled?: boolean
    /** Block changes while saving the current value. */
    pending?: boolean
  }

/** One local calendar date and time, without an implicit UTC conversion. */
export type DateTimeFieldProps = Omit<DateFieldProps, 'value'> & {
  /** Local YYYY-MM-DDTHH:mm value or null. */
  value: string | null
  /** Minute increment for arrow keys and the picker, from 1 to 60. */
  step?: number
  /** Exclude a local YYYY-MM-DD and HH:mm combination. */
  isTimeDisabled?: (day: string, time: string) => boolean
}

type Edit = {
  partial: boolean
  time: Time
  base: string | null
  reported: string | null
  parts: Parts
  requested?: string
  confirm: boolean
}
const ru = {
  russian: true,
  day: 'День',
  month: 'Месяц',
  year: 'Год',
  open: 'Выбрать дату',
  both: 'Выбрать дату и время',
  clearBoth: 'Очистить дату и время',
  timeError: 'Это время недоступно.',
  clear: 'Очистить дату',
  invalid: 'Введите существующую дату с 1900 по 2100 год.',
  unavailable: 'Эта дата недоступна.',
}
const en = {
  russian: false,
  day: 'Day',
  month: 'Month',
  year: 'Year',
  open: 'Choose date',
  both: 'Choose date and time',
  clearBoth: 'Clear date and time',
  timeError: 'This time is unavailable.',
  clear: 'Clear date',
  invalid: 'Enter a valid date from 1900 to 2100.',
  unavailable: 'This date is unavailable.',
}

/** Type or pick a single calendar date without converting it to an instant. */
export function DateField(props: DateFieldProps) {
  return renderDateField(props)
}

export function renderDateField(props: DateTimeFieldProps, Clock?: ClockSlot) {
  return <DateInput {...props} Clock={Clock} />
}

export type ClockSlot = (options: {
  picker: boolean
  ui: ReturnType<typeof useDateControl>
  props: DateTimeFieldProps
  draft: Time
  commit: (next: Time, partial?: boolean) => void
  onEnter: () => void
  blocked: boolean
  unavailable?: (time: string) => boolean
}) => React.ReactElement

export function readDate(value: string | null, timed: boolean) {
  const [day = '', clock = ''] = value?.split('T') ?? []
  const parts = dateParts(day)
  const time = readTime(timed ? clock : '')
  const valid =
    value === null ||
    (!!validDay(day) &&
      (timed
        ? !!formatTime(time) && value === day + 'T' + formatTime(time)
        : value === day))
  if (!valid) {
    for (const key of ['year', 'month', 'day'] as const) {
      const [min, max] = limits(key, parts)
      const text = parts[key]
      if (
        !/^\d+$/.test(text) ||
        text.length !== (key === 'year' ? 4 : 2) ||
        +text < min ||
        +text > max
      )
        parts[key] = ''
    }
  }
  return { parts, time, valid }
}

function DateInput(props: DateTimeFieldProps & { Clock?: ClockSlot }) {
  const { Clock, isTimeDisabled } = props
  const timed = !!Clock
  const {
    value,
    month,
    onMonthChange,
    isDateDisabled,
    loading,
    pending,
    disabled,
    readOnly,
    onValueChange,
    onValueCommitted,
  } = props
  const locked = !!(disabled || readOnly || pending)
  const ui = useDateControl(locked, props.locale)
  const { locale, names, messages } = ui
  const { focus, setOpen } = ui
  // Auto-advance blurs the previous segment before React renders the second digit.
  const incompleteDigit = useRef(false)
  const finished = useRef<Edit | null>(null)
  const source = readDate(value, timed)
  const [edit, setEdit] = useSegmentEdit<string | null, Edit>(
    value,
    locked,
    source.valid
      ? {
          parts: source.parts,
          time: source.time,
          partial: false,
          requested: undefined,
        }
      : null,
  )
  const parts = edit?.parts ?? source.parts
  const time = edit?.time ?? source.time
  const hasTime = time.hours !== null || time.minutes !== null
  const pickerLabel = timed ? names.both : names.open

  function check(input: Parts, clock: Time) {
    const day = dateOfParts(input)
    const target = day?.slice(0, 7)
    const request =
      target && target !== (month ?? value?.slice(0, 7)) && onMonthChange
        ? target
        : undefined
    const waiting = !!day && !!(loading || (request && month))
    const text = timed ? formatTime(clock) : ''
    let result: string | null | undefined = day
    if (timed) {
      if (day && text) result = day + 'T' + text
      else if (day !== null || clock.hours !== null || clock.minutes !== null)
        result = undefined
    }
    const unavailable = !!day && !waiting && isDateDisabled?.(day)
    const timeBlocked =
      !!day && !!text && !waiting && !unavailable && isTimeDisabled?.(day, text)
    let issue: string | undefined
    if (unavailable) issue = names.unavailable
    else if (timeBlocked) issue = names.timeError
    else if (
      day === undefined &&
      input.day &&
      input.month &&
      input.year.length === 4
    )
      issue = names.invalid
    return { day, result, request, waiting, issue, unavailable }
  }
  const { day, result: date, waiting, issue, unavailable } = check(parts, time)
  const excluded = !!issue
  const problem =
    (!edit && !source.valid
      ? timed && day
        ? (messages.required ??
          (names.russian
            ? 'Введите дату и время в правильном формате.'
            : 'Enter a valid date and time.'))
        : names.invalid
      : undefined) ||
    issue ||
    (date === undefined
      ? (messages.required ??
        (names.russian
          ? 'Заполните все части поля.'
          : 'Complete all parts of the field.'))
      : undefined)
  if (edit?.confirm && !waiting && (problem || props.error))
    setEdit({ ...edit, confirm: false })
  const validation = useSegmentValidation({
    root: ui.control,
    editing: !!edit,
    reset: () => {
      incompleteDigit.current = false
      setOpen(false)
      setEdit(null)
    },
    locked,
    message: props.error || problem,
    waiting: edit && waiting ? names.checking : undefined,
    finish: edit ? finish : undefined,
    index: issue === names.timeError ? 3 : undefined,
  })
  function change(next: Parts, nextTime = time, partial = false) {
    incompleteDigit.current = partial
    const { result, request, waiting, issue } = check(next, nextTime)
    const reported =
      !partial && result !== undefined && !waiting && !issue ? result : value
    setEdit({
      partial,
      time: nextTime,
      base: edit ? edit.base : value,
      reported,
      parts: next,
      requested: partial ? undefined : request,
      confirm: false,
    })
    if (!partial && request && request !== edit?.requested)
      onMonthChange?.(request)
    if (reported !== value) onValueChange(reported)
  }

  function finish(cancel = false) {
    incompleteDigit.current = false
    if (!edit || locked || finished.current === edit || validation.resetting())
      return
    if (!cancel && (date === undefined || excluded || props.error)) {
      validation.reveal()
      return
    }
    if (!cancel && waiting) {
      if (!edit.confirm) setEdit({ ...edit, partial: false, confirm: true })
      const target = date?.slice(0, 7)
      if (target && month !== target && edit.requested !== target)
        onMonthChange?.(target)
      return
    }
    if (!cancel && date !== undefined && date !== value) {
      finished.current = edit
      setEdit({ ...edit, reported: date, partial: false, confirm: true })
      onValueChange(date)
      return
    }
    finished.current = edit
    setEdit(null)
    if (cancel) {
      if (value !== edit.base) onValueChange(edit.base)
    } else if (date !== undefined) {
      if (date !== edit.base) onValueCommitted?.(date)
    }
  }

  // A deferred confirmation must first round-trip through the controlled value.
  useIsomorphicLayoutEffect(() => {
    if (
      !edit ||
      waiting ||
      locked ||
      problem ||
      props.error ||
      date === undefined ||
      validation.resetting() ||
      finished.current === edit
    )
      return
    if (edit.confirm) finish()
    else if (!edit.partial && date !== edit.reported) {
      finished.current = edit
      setEdit({ ...edit, reported: date })
      onValueChange(date)
    }
  })
  const clock: Omit<Parameters<ClockSlot>[0], 'picker'> = {
    ui,
    props,
    draft: time,
    commit: (next, partial) => change(parts, next, partial),
    onEnter: () => finish(),
    blocked: !!(loading || waiting || unavailable),
    unavailable:
      day && !waiting && !unavailable && isTimeDisabled
        ? text => isTimeDisabled(day, text)
        : undefined,
  }
  return (
    <DateShell
      skipBlur={validation.skipBlur}
      props={props}
      ui={ui}
      editing={!!edit}
      validationInput={validation.input}
      waiting={!!edit && waiting}
      issue={
        validation.checked || (edit && !edit.partial && issue)
          ? problem
          : undefined
      }
      pickerLabel={pickerLabel}
      clearLabel={timed ? names.clearBoth : names.clear}
      hasValue={day !== null || (timed && hasTime)}
      clear={() => change(dateParts(null), readTime(''))}
      finish={finish}
      onInternalBlur={() => {
        if (edit?.partial && incompleteDigit.current) change(parts)
      }}
      picker={
        <div className={timed ? local.picker : undefined}>
          <PublicCalendar
            mode="single"
            required
            value={day ?? null}
            locale={locale}
            timeZone={props.timeZone}
            month={month}
            onMonthChange={onMonthChange}
            loading={loading}
            isDateDisabled={isDateDisabled}
            getDateTooltip={props.getDateTooltip}
            onValueChange={next => {
              if (locked || loading) return
              change(dateParts(next))
              if (!timed) {
                setOpen(false)
                focus(0)
              }
            }}
          />
          {timed && <span aria-hidden="true" className={local.divider} />}
          {Clock && <Clock {...clock} picker />}
        </div>
      }
    >
      <DateSegments
        parts={parts}
        locale={locale}
        disabled={disabled}
        readOnly={readOnly || pending}
        ui={ui}
        onEnter={finish}
        change={(next, partial) => change(next, time, partial)}
      />
      {Clock && <Clock {...clock} picker={false} />}
    </DateShell>
  )
}

function dateLabels(russian: boolean, m: UiMessages) {
  const text = russian ? ru : en
  return {
    russian,
    checking: russian
      ? 'Проверяем доступность даты.'
      : 'Checking date availability.',
    day: m.day ?? text.day,
    month: m.month ?? text.month,
    year: m.year ?? text.year,
    open: m.chooseDate ?? text.open,
    both: m.chooseDateTime ?? text.both,
    clearBoth: m.clearDateTime ?? text.clearBoth,
    timeError: m.timeUnavailable ?? text.timeError,
    clear: m.clearDate ?? text.clear,
    invalid: m.invalidDate ?? text.invalid,
    unavailable: m.dateUnavailable ?? text.unavailable,
  }
}

export function useDateControl(locked: boolean, format?: string) {
  const typedRef = useRef('')
  const labelId = useId()
  const control = useRef<HTMLDivElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const {
    lang,
    locale,
    ru: russian,
    messages,
  } = useUiLocale(control, undefined, format)
  const names = dateLabels(russian, messages)
  const [open, setOpen] = useState(false)
  const focus = (index: number) =>
    control.current
      ?.querySelectorAll<HTMLElement>('[data-segment]')
      [index]?.focus()

  if (locked && open) setOpen(false)
  return {
    lang,
    locale,
    names,
    messages,
    typedRef,
    labelId,
    control,
    popup,
    open,
    setOpen,
    focus,
  }
}

export function DateSegments({
  parts,
  locale,
  disabled,
  readOnly,
  ui,
  onEnter,
  change,
  prefix,
  offset = 0,
}: {
  parts: Parts
  locale?: string
  disabled?: boolean
  readOnly?: boolean
  ui: ReturnType<typeof useDateControl>
  onEnter: () => void
  change: (parts: Parts, partial: boolean) => void
  prefix?: string
  offset?: number
}) {
  const names = ui.names
  const locked = disabled || readOnly
  const { focus, typedRef } = ui

  const format = useMemo(() => dateOrder(locale), [locale])
  const order = format.flatMap(p =>
    p.type === 'literal' ? [] : [p.type as Part],
  )

  function keyDown(event: KeyboardEvent, key: Part) {
    const index = offset + order.indexOf(key)
    const k = event.key
    if (event.ctrlKey || event.metaKey || event.altKey) return

    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      event.preventDefault()
      focus(index + (k === 'ArrowLeft' ? -1 : 1))
      return
    }
    if (locked) return
    if (k === 'Enter') {
      event.preventDefault()
      typedRef.current = ''
      onEnter()
      return
    }

    let text: string
    let advance = false
    if (/^\d$/.test(k)) {
      const buffer = typedRef.current + k
      const length = key === 'year' ? 4 : 2
      text = buffer.length > length ? k : buffer
      advance =
        text.length === length ||
        (length === 2 && Number(text) * 10 > (key === 'month' ? 12 : 31))
      typedRef.current = advance ? '' : text
    } else {
      typedRef.current = ''
      if (k === 'Backspace' || k === 'Delete') text = ''
      else if (
        k === 'ArrowUp' ||
        k === 'ArrowDown' ||
        k === 'Home' ||
        k === 'End'
      ) {
        text = String(stepPart(key, parts, k))
      } else return
    }
    event.preventDefault()
    change({ ...parts, [key]: text }, !!typedRef.current)
    if (advance) focus(index + 1)
  }

  return (
    <>
      {format.map((token, i) => {
        if (token.type === 'literal')
          return (
            <span key={i} aria-hidden>
              {token.value}
            </span>
          )
        const key = token.type as Part
        const raw = parts[key]
        const [min, max] = limits(key, parts)
        const width = key === 'year' ? 4 : 2
        return (
          <span
            key={key}
            role="spinbutton"
            data-segment={key}
            data-empty={!raw || undefined}
            tabIndex={disabled ? -1 : 0}
            className={styles.segment}
            aria-label={prefix ? prefix + ' ' + names[key] : names[key]}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={raw ? Number(raw) : undefined}
            aria-readonly={readOnly || undefined}
            onFocus={event =>
              event.currentTarget.scrollIntoView({
                block: 'nearest',
                inline: 'nearest',
              })
            }
            onKeyDown={e => keyDown(e, key)}

            onBlur={() => {
              typedRef.current = ''
            }}
          >
            {raw ? raw.padStart(width, '0') : '–'.repeat(width)}
          </span>
        )
      })}
    </>
  )
}

export function DateShell({
  props,
  ui,
  editing,
  issue,
  validationInput,
  skipBlur,
  waiting,
  pickerLabel,
  clearLabel,
  hasValue,
  clear,
  finish,
  onInternalBlur,
  picker,
  children,
}: {
  props: Omit<DateFieldProps, 'value' | 'onValueChange' | 'onValueCommitted'>
  ui: ReturnType<typeof useDateControl>
  editing: boolean
  issue?: string
  skipBlur?: (target: EventTarget | null, outside?: boolean) => boolean
  validationInput: ReactNode
  waiting: boolean
  pickerLabel: string
  clearLabel: string
  hasValue: boolean
  clear: () => void
  finish: (cancel?: boolean) => void
  onInternalBlur: () => void
  picker: ReactNode
  children: ReactNode
}) {
  const { labelId, control, popup, open, setOpen, focus, typedRef } = ui
  // All segments, including the portalled clock, belong to the same edit.
  useIsomorphicLayoutEffect(() => {
    if (!editing) typedRef.current = ''
  }, [editing, typedRef])
  const { disabled, readOnly, pending } = props
  const locked = !!(disabled || readOnly || pending)

  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const { clear: Clear } = useUiIcons()
  const clearFocus = useClearFocus(!!pending && !disabled, () => focus(0))

  return (
    <UiLocaleProvider lang={ui.lang}>
      <FieldLayout
        groupLabelId={labelId}
        id={props.id}
        label={props.label}
        description={props.description}
        error={props.error || issue}
        aria-describedby={props['aria-describedby']}
      >
        {info => (
          <div
            ref={control}
            lang={ui.lang}
            id={info.id}
            role="group"
            aria-labelledby={labelId}
            aria-describedby={info['aria-describedby']}
            aria-disabled={disabled || undefined}
            aria-busy={pending || waiting || undefined}
            aria-invalid={info.invalid || undefined}
            data-readonly={readOnly || undefined}
            className={clsx(field.field, styles.field, local.control)}
            onMouseDown={event => {
              if (
                disabled ||
                !(event.target instanceof Element) ||
                !event.currentTarget.contains(event.target) ||
                event.target.closest('button,[data-segment]')
              )
                return
              event.preventDefault()
              focus(0)
            }}
            onKeyDownCapture={e => {
              // Let the innermost open picker dismiss itself and restore focus.
              if (e.key === 'Escape' && !open && editing) {
                e.preventDefault()
                e.stopPropagation()
                ui.typedRef.current = ''
                focus(0)
                finish(true)
              }
            }}
            onBlur={e => {
              const target = e.relatedTarget
              if (
                e.currentTarget.contains(target) ||
                popup.current?.contains(target)
              ) {
                onInternalBlur()
                return
              }
              if ((!target && open) || skipBlur?.(target)) return
              finish()
            }}
          >
            {validationInput}
            <span className={clsx(styles.segments, local.scroll)}>
              {children}
            </span>
            <Popover.Root
              open={open && !locked}
              onOpenChange={(next, details) => {
                if (next && locked) return
                if (!next && details.reason === 'outside-press') {
                  const target = details.event.target
                  if (
                    !skipBlur?.(target, true) &&
                    !(
                      target instanceof Node &&
                      control.current?.contains(target)
                    )
                  )
                    finish()
                }
                setOpen(next)
              }}
              modal={false}
            >
              {/* eslint-disable-next-line react-hooks/static-components -- Resolve the shared calendar trigger from the provider. */}
              <IconButton
                shape="square"
                size="compact"
                className={styles.open}
                disabled={disabled || readOnly}
                pending={pending}
                label={pickerLabel}
                render={<Popover.Trigger />}
              >
                <CalendarDays />
              </IconButton>
              <ThemePortal primitive={Popover.Portal}>
                <PopupSurface
                  positioner={
                    <Popover.Positioner
                      anchor={control}
                      side="bottom"
                      align="start"
                    />
                  }
                  popup={
                    <Popover.Popup
                      ref={popup}
                      lang={ui.lang}
                      aria-label={pickerLabel}
                      initialFocus={() =>
                        popup.current?.querySelector<HTMLElement>(
                          '[data-day] button[tabindex="0"]:enabled',
                        ) ?? true
                      }
                    />
                  }
                >
                  {picker}
                </PopupSurface>
              </ThemePortal>
            </Popover.Root>
            {!locked && hasValue && (
              // eslint-disable-next-line react-hooks/static-components -- Resolve the shared clear action from the provider.
              <IconButton
                shape="square"
                size="compact"
                className={styles.open}
                label={clearLabel}
                {...clearFocus}
                onClick={() => {
                  focus(0)
                  clear()
                }}
              >
                <Clear />
              </IconButton>
            )}
          </div>
        )}
      </FieldLayout>
    </UiLocaleProvider>
  )
}
