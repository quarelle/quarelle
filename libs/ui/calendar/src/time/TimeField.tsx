import * as copy from '../../../locale/src/messages'
import columnsStyles from './TimeColumns.module.css'
import '../../../theme/src/theme.css'
import { useSegmentEdit } from '../segments/useSegmentEdit'
import { formatTime, parseTime, pad, readTime, type Time } from '../timeValue'
export { formatTime, parseTime, type Time } from '../timeValue'
import { useSegmentValidation } from '../segments/useSegmentValidation'
import { uiText, useUiLocale } from '../../../locale/src/UiLocaleProvider'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import {
  FieldLayout,
  type FieldInfo,
} from '../../../field/src/layout/FieldLayout'
import { ThemePortal } from '../../../theme/src/portalContainer'
/**
 * Поле времени кита (ADR 0183, PK20): часы и минуты сегментами в рамке поля, формат 12 или 24
 * часа и подпись половины суток — из языка таблицы. Сегмент — `spinbutton`: стрелки меняют
 * значение (минуты — с шагом `step`), цифры вводятся с клавиатуры, `Backspace` очищает. Кнопка
 * часов справа открывает поповер кита с колонками часов, минут и половины суток. Значение —
 * `'HH:mm'` или пустая строка.
 */
import { useRoleComponent } from '../../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../../icon-button/src/IconButtonContext'
import type { KeyboardEvent, MouseEvent } from 'react'
import { useId, useMemo, useRef, useState } from 'react'

import { Popover } from '@base-ui/react/popover'
import clsx from 'clsx'

import { IconButton as BuiltinIconButton } from '../../../icon-button/src'
import { useUiIcons } from '../../../icons/src/uiIcons'
import { PopupItem, PopupItemMark } from '../../../popup/src/items/PopupItem'
import { PopupSurface } from '../../../popup/src/surface/PopupSurface'
import { centerSelected } from '../../../popup/src/scroll/centerSelected'
import { useScrollFade } from '../../../popup/src/scroll/useScrollFade'

import scrollStyles from '../../../popup/src/scroll/scrollFade.module.css'
import fieldStyles from '../../../field/src/control/Field.module.css'
import styles from '../segments/Segments.module.css'
/** Accessible names for the time segments and picker. */
export interface TimeFieldLabels {
  /** Hour segment and picker column. */
  hours: string
  /** Minute segment and picker column. */
  minutes: string
  /** AM/PM segment and picker column. */
  dayPeriod: string
  /** Picker button and dialog. */
  chooseTime: string
}
/** A controlled local time, independent of a date or time zone. */
export type TimeFieldProps = Omit<FieldInfo, 'required'> & {
  /** Time in HH:mm format or an empty string. On submit, `Form` reports a format error. Invalid segments stay blank and valid ones remain visible. */
  value: string
  /** Reports a complete time or an empty string after both segments are cleared. */
  onValueChange: (value: string) => void
  /** Reports committed changes. */
  onValueCommitted?: (value: string) => void
  /**
   * Regional format for dates or times. Independent of the interface language.
   *
   * @defaultValue Provider dateLocale, then locale, then system format
   */
  locale?: string
  /**
   * Minute step for the picker and arrows, an integer from 1 to 60.
   *
   * @defaultValue `1`
   */
  step?: number
  /**
   * Overrides for hours, minutes, dayPeriod and chooseTime.
   *
   * @defaultValue Localized time labels
   */
  labels?: Partial<TimeFieldLabels>
  /**
   * Read only, still focusable.
   *
   * @defaultValue `false`
   */
  readOnly?: boolean
  /**
   * Disable editing and focus.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
}

interface SegmentFieldProps {
  /** `'HH:mm'` или пустая строка. */
  value: string
  onChange: (value: string) => void
  /** Имя поля целиком. */
  label: string
  labels: TimeFieldLabels
  /** Язык таблицы: формат часов и подпись половины суток. */
  locale?: string
  /** Шаг минут у стрелок и в списке. */
  step?: number
  /** Only the input segments confirm a grid edit. */
  onEnter?: (value: string) => void
  testId?: string
}

type Segment = 'hours' | 'minutes' | 'period'
/** Формат часов и подписи половины суток языка. */
const clockOf = (locale?: string) => {
  const resolved = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
  }).resolvedOptions()
  const cycle = resolved.hourCycle
  const twelve = cycle === 'h11' || cycle === 'h12'
  const periodOf = (hour: number) =>
    new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true })
      .formatToParts(new Date(2000, 0, 1, hour))
      .find(part => part.type === 'dayPeriod')?.value ??
    (hour < 12 ? 'AM' : 'PM')
  return {
    twelve,
    am: periodOf(1),
    pm: periodOf(13),
  }
}

const wrap = (value: number, size: number) => ((value % size) + size) % size
/** Колонка списка открывается на выбранном: он посередине, а не за краем. */
const centerPressed = (column: HTMLDivElement | null) => {
  if (!column) return
  let attempts = 0
  const center = () => {
    if (!column.isConnected || ++attempts > 8) return
    centerSelected(column, '[aria-pressed="true"]:enabled')
    const selected = column.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!selected) return
    const outer = column.getBoundingClientRect()
    const inner = selected.getBoundingClientRect()
    const offset = Math.abs(
      inner.top + inner.height / 2 - (outer.top + outer.height / 2),
    )
    if (offset > inner.height / 2) requestAnimationFrame(center)
  }
  requestAnimationFrame(center)
}

interface ClockInput {
  draft: Time
  clock: ReturnType<typeof clockOf>
  labels: TimeFieldLabels
  step: number
  commit: (next: Time, partial?: boolean) => void
}

function useTimeSegments({
  draft,
  clock,
  labels,
  step,
  disabled,
  readOnly,
  typedRef,
  current,
  commit,
  onEnter,
  onPrevious,
  onNext,
}: ClockInput & {
  disabled?: boolean
  readOnly?: boolean
  typedRef: { current: string }
  current: () => Time
  onEnter?: () => void
  onPrevious?: () => void
  onNext?: () => void
}) {
  const locked = disabled || readOnly
  const minuteCount = Math.ceil(60 / step)
  const refs = {
    hours: useRef<HTMLSpanElement>(null),
    minutes: useRef<HTMLSpanElement>(null),
    period: useRef<HTMLSpanElement>(null),
  }
  const order: Segment[] = clock.twelve
    ? ['hours', 'minutes', 'period']
    : ['hours', 'minutes']

  const isPm = () => {
    const { hours } = current()
    return hours !== null && hours >= 12
  }

  const focus = (segment: Segment | undefined) => {
    typedRef.current = ''
    if (segment) refs[segment].current?.focus()
  }
  const move = (segment: Segment, by: 1 | -1) =>
    focus(order[order.indexOf(segment) + by])

  const setHours = (hours: number | null) => commit({ ...current(), hours })
  const setMinutes = (minutes: number | null) =>
    commit({ ...current(), minutes })

  /** Часы на циферблате: 1–12 у 12-часового формата. */
  const shownHours = (hours: number) =>
    clock.twelve ? (hours % 12 === 0 ? 12 : hours % 12) : hours
  const pm = draft.hours !== null && draft.hours >= 12

  const typeDigit = (segment: Segment, digit: number) => {
    const text = typedRef.current + String(digit)
    if (segment === 'hours') {
      const max = clock.twelve ? 12 : 23
      const number = Number(text)
      const hours12 = (n: number) => (n % 12) + (isPm() ? 12 : 0)
      const hours = clock.twelve ? hours12(number === 0 ? 12 : number) : number
      if (number > max) return
      commit({ ...current(), hours }, text.length === 1 && number * 10 <= max)
      // Вторую цифру уже не вписать — к минутам.
      if (text.length === 2 || number * 10 > max) move(segment, 1)
      else typedRef.current = text
    } else if (segment === 'minutes') {
      const number = Number(text)
      if (number > 59) return
      commit(
        { ...current(), minutes: number },
        text.length === 1 && number * 10 <= 59,
      )
      if (text.length === 2 || number * 10 > 59) {
        if (clock.twelve) move(segment, 1)
        else typedRef.current = ''
      } else typedRef.current = text
    }
  }

  /**
   * Нажатие по рамке поля мимо сегментов и кнопки — фокус на сегмент, как у поля ввода: у
   * незаполненного поля — на первый пустой, иначе — на ближайший к точке нажатия.
   */
  const focusFromField = (event: MouseEvent<HTMLElement>) => {
    if (disabled) return
    const target = event.target as HTMLElement
    if (target.closest('[data-segment], button')) return
    event.preventDefault()
    const now = current()
    const empty = order.find(name =>
      name === 'minutes' ? now.minutes === null : now.hours === null,
    )
    const nearest = order
      .map(name => {
        const rect = refs[name].current?.getBoundingClientRect()
        const middle = rect ? rect.left + rect.width / 2 : Infinity
        return { name, distance: Math.abs(event.clientX - middle) }
      })
      .sort((a, b) => a.distance - b.distance)[0]?.name
    focus(empty ?? nearest)
  }

  const keyDown = (segment: Segment) => (event: KeyboardEvent<HTMLElement>) => {
    const key = event.key
    if (locked && key !== 'ArrowLeft' && key !== 'ArrowRight') return
    if (onEnter && key === 'Enter') {
      typedRef.current = ''
      event.preventDefault()
      onEnter()
      return
    }
    const now = current()
    const step1 = key === 'ArrowUp' ? 1 : key === 'ArrowDown' ? -1 : 0
    if (step1 !== 0) {
      event.preventDefault()
      typedRef.current = ''
      if (segment === 'hours')
        setHours(now.hours === null ? 0 : wrap(now.hours + step1, 24))
      else if (segment === 'minutes') {
        if (now.minutes === null) setMinutes(0)
        else {
          const index =
            step1 > 0
              ? Math.floor(now.minutes / step) + 1
              : Math.ceil(now.minutes / step) - 1
          setMinutes(wrap(index, minuteCount) * step)
        }
      } else if (now.hours !== null) setHours(wrap(now.hours + 12, 24))
      return
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault()
      if (segment === 'hours' && key === 'ArrowLeft' && onPrevious) onPrevious()
      else if (
        key === 'ArrowRight' &&
        segment === order[order.length - 1] &&
        onNext
      )
        onNext()
      else move(segment, key === 'ArrowRight' ? 1 : -1)
      return
    }
    if (key === 'Backspace' || key === 'Delete') {
      event.preventDefault()
      typedRef.current = ''
      if (segment === 'hours') setHours(null)
      else if (segment === 'minutes') setMinutes(null)
      return
    }
    if (/^\d$/.test(key) && segment !== 'period') {
      event.preventDefault()
      typeDigit(segment, Number(key))
      return
    }
    if (segment === 'period' && now.hours !== null) {
      const lower = key.toLowerCase()
      if (lower === clock.am[0]?.toLowerCase() && isPm()) {
        event.preventDefault()
        setHours(now.hours - 12)
      } else if (lower === clock.pm[0]?.toLowerCase() && !isPm()) {
        event.preventDefault()
        setHours(now.hours + 12)
      }
    }
  }

  const segment = (
    name: Segment,
    text: string,
    now: number | undefined,
    min: number,
    max: number,
    name18n: string,
  ) => (
    <span
      ref={refs[name]}
      role="spinbutton"
      tabIndex={disabled ? undefined : 0}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      aria-label={name18n}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={now === undefined ? undefined : text}
      data-segment={name}
      data-empty={now === undefined || undefined}
      className={styles.segment}
      onFocus={
        onPrevious
          ? e =>
              e.currentTarget.scrollIntoView({
                block: 'nearest',
                inline: 'nearest',
              })
          : undefined
      }
      onKeyDown={keyDown(name)}
      onBlur={() => (typedRef.current = '')}
    >
      {text}
    </span>
  )

  return {
    minutesTarget: () => refs.minutes.current,
    focusFromField,
    inputs: (
      <>
        {' '}
        {segment(
          'hours',
          draft.hours === null ? '--' : pad(shownHours(draft.hours)),
          draft.hours === null ? undefined : shownHours(draft.hours),
          clock.twelve ? 1 : 0,
          clock.twelve ? 12 : 23,
          labels.hours,
        )}
        <span aria-hidden>:</span>
        {segment(
          'minutes',
          draft.minutes === null ? '--' : pad(draft.minutes),
          draft.minutes ?? undefined,
          0,
          59,
          labels.minutes,
        )}
        {clock.twelve &&
          segment(
            'period',
            draft.hours === null ? '--' : pm ? clock.pm : clock.am,
            draft.hours === null ? undefined : pm ? 1 : 0,
            0,
            1,
            labels.dayPeriod,
          )}
      </>
    ),
  }
}

function useTimeLabels(
  format?: string,
  ref?: React.RefObject<HTMLDivElement | null>,
) {
  const { lang, dateLocale, ru, messages: m } = useUiLocale(ref)
  const locale = format ?? dateLocale
  return {
    lang,
    locale,
    incomplete: m.required ?? uiText(copy.required_TimeField, ru),
    labels: {
      hours: m.hours ?? uiText(copy.hours, ru),
      minutes: m.minutes ?? uiText(copy.minutes, ru),
      dayPeriod: m.dayPeriod ?? uiText(copy.dayPeriod, ru),
      chooseTime: m.chooseTime ?? uiText(copy.chooseTime, ru),
    },
  }
}

export function TimeSegments({
  typedRef,
  draft,
  commit,
  locale,
  step,
  disabled,
  readOnly,
  onEnter,
  onPrevious,
  onNext,
}: Pick<ClockInput, 'draft' | 'commit' | 'step'> &
  Pick<TimeFieldProps, 'locale' | 'disabled' | 'readOnly'> & {
    typedRef: { current: string }
    onEnter: () => void
    onPrevious: () => void
    onNext?: () => void
  }) {
  const clock = useMemo(() => clockOf(locale), [locale])
  return useTimeSegments({
    draft,
    commit,
    clock,
    step,
    disabled,
    readOnly,
    labels: useTimeLabels(locale).labels,
    typedRef,
    current: () => draft,
    onEnter,
    onPrevious,
    onNext,
  }).inputs
}

export function TimeColumns({
  draft,
  commit,
  locale,
  step,
  labels: custom,
  onPick,
  blocked,
  unavailable,
}: Pick<ClockInput, 'draft' | 'commit' | 'step'> & {
  locale?: string
  labels?: TimeFieldLabels
  onPick?: (keyboard: boolean) => void
  blocked?: boolean
  unavailable?: (time: string) => boolean
}) {
  const clock = useMemo(() => clockOf(locale), [locale])
  const builtIn = useTimeLabels(locale)
  const labels = custom ?? builtIn.labels
  const pm = draft.hours !== null && draft.hours >= 12
  const setHours = (hours: number) => commit({ ...draft, hours })
  const setMinutes = (minutes: number) => commit({ ...draft, minutes })
  const hoursColumn = useScrollFade(centerPressed)
  const minutesColumn = useScrollFade(centerPressed)
  const periodColumn = useScrollFade(centerPressed)

  const hourOptions = clock.twelve
    ? [12, ...Array.from({ length: 11 }, (_, i) => i + 1)]
    : Array.from({ length: 24 }, (_, i) => i)
  const minuteOptions = Array.from(
    { length: Math.ceil(60 / step) },
    (_, i) => i * step,
  )

  const minuteBlocked = (hours: number, minutes: number) =>
    !!unavailable?.(formatTime({ hours, minutes }))
  const hourBlocked = (hours: number) =>
    !!blocked ||
    (!!unavailable &&
      minuteOptions.every(minutes => minuteBlocked(hours, minutes)))
  return (
    <div className={columnsStyles.columns} data-time-columns="">
      <div
        ref={hoursColumn}
        className={clsx(scrollStyles.scrollFade, columnsStyles.column)}
        aria-label={labels.hours}
      >
        {hourOptions.map(hour => {
          const hours = clock.twelve ? (hour % 12) + (pm ? 12 : 0) : hour
          const selected = draft.hours === hours
          return (
            <PopupItem
              key={hour}
              render={<button type="button" disabled={hourBlocked(hours)} />}
              className={columnsStyles.option}
              aria-pressed={selected}
              label={pad(hour)}
              end={selected ? <PopupItemMark status="checked" /> : null}
              onClick={() => setHours(hours)}
            />
          )
        })}
      </div>
      <div
        ref={minutesColumn}
        className={clsx(scrollStyles.scrollFade, columnsStyles.column)}
        aria-label={labels.minutes}
      >
        {minuteOptions.map(minutes => {
          const selected = draft.minutes === minutes
          return (
            <PopupItem
              key={minutes}
              render={
                <button
                  type="button"
                  disabled={
                    blocked ||
                    (draft.hours !== null &&
                      minuteBlocked(draft.hours, minutes))
                  }
                />
              }
              className={columnsStyles.option}
              aria-pressed={selected}
              label={pad(minutes)}
              end={selected ? <PopupItemMark status="checked" /> : null}
              onClick={event => {
                setMinutes(minutes)
                onPick?.(event.detail === 0)
              }}
            />
          )
        })}
      </div>
      {clock.twelve && (
        <div
          ref={periodColumn}
          className={clsx(scrollStyles.scrollFade, columnsStyles.column)}
          aria-label={labels.dayPeriod}
        >
          {[clock.am, clock.pm].map((period, index) => {
            const selected = draft.hours !== null && pm === (index === 1)
            return (
              <PopupItem
                key={period}
                render={
                  <button
                    type="button"
                    disabled={hourOptions.every(h =>
                      hourBlocked((h % 12) + 12 * index),
                    )}
                  />
                }
                className={columnsStyles.option}
                aria-pressed={selected}
                label={period}
                end={selected ? <PopupItemMark status="checked" /> : null}
                onClick={() =>
                  setHours(((draft.hours ?? 0) % 12) + (index === 1 ? 12 : 0))
                }
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export const minuteStep = (increment = 1) =>
  Number.isInteger(increment) && increment >= 1 && increment <= 60
    ? increment
    : 1

// The date editor owns incomplete hours/minutes and the entire commit boundary.
type EmbeddedClock = Pick<ClockInput, 'draft' | 'commit'> & {
  typedRef: { current: string }
  onEnter: () => void
  unavailable?: (time: string) => boolean
}
export const TimeField = (
  props:
    | SegmentFieldProps
    | TimeFieldProps
    | (Pick<
        TimeFieldProps,
        'locale' | 'step' | 'label' | 'disabled' | 'labels'
      > & {
        embedded: EmbeddedClock
      }),
) => {
  const embedded = 'embedded' in props ? props.embedded : undefined
  const value = 'value' in props ? props.value : ''
  const { label, step: increment = 1 } = props
  const root = useRef<HTMLDivElement>(null)
  const {
    lang,
    locale,
    incomplete,
    labels: builtIn,
  } = useTimeLabels(props.locale, root)
  const labelId = useId()
  const field: Omit<TimeFieldProps, 'value' | 'onValueChange'> | undefined =
    'onChange' in props ? undefined : props
  const onChange =
    'onChange' in props
      ? props.onChange
      : 'onValueChange' in props
        ? props.onValueChange
        : undefined
  const clock = useMemo(() => clockOf(locale), [locale])
  const labels = {
    ...builtIn,
    ...('labels' in props ? props.labels : undefined),
  }
  const step = minuteStep(increment)
  const locked = field?.disabled || field?.readOnly
  const controlled = !!field && !embedded
  const source = readTime(value)
  const valid = value === formatTime(source)
  const [edit, setEdit] = useSegmentEdit<
    string,
    { base: string; reported: string; draft: Time }
  >(value, !!locked, valid ? { draft: source } : null)
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const { chooseTime: ClockIcon } = useUiIcons()
  // The displayed segments can be incomplete while the parent keeps the last value.
  const [localDraft, setDraft] = useState<Time>(() => parseTime(value))
  const draft =
    embedded?.draft ?? (controlled ? (edit?.draft ?? source) : localDraft)
  const [seen, setSeen] = useState(value)
  if (!controlled && value !== seen) {
    setSeen(value)
    if (value !== formatTime(draft)) setDraft(parseTime(value))
  }
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const returnToMinutes = useRef(false)
  const localDigits = useRef('')
  // Записанное, но ещё не отрисованное время: нажатия подряд без отрисовки между ними (быстрый
  // набор) читают его, а не время отрисовки — иначе следующее нажатие затёрло бы предыдущее.
  const pending = useRef<Time | null>(null)
  useIsomorphicLayoutEffect(() => {
    pending.current = null
    if (controlled && !edit) localDigits.current = ''
  })
  const current = () => pending.current ?? draft
  const finish = (cancel = false) => {
    localDigits.current = ''
    if (
      !edit ||
      !field ||
      locked ||
      edit.reported !== value ||
      validation.resetting()
    )
      return
    const { hours, minutes } = current()
    if (!cancel && (field.error || (hours === null) !== (minutes === null))) {
      validation.reveal()
      return
    }
    setEdit(null)
    if (cancel) {
      pending.current = readTime(edit.base)
      if (edit.reported !== edit.base) onChange?.(edit.base)
    } else if (edit.reported !== edit.base)
      field.onValueCommitted?.(edit.reported)
  }
  const problem =
    (draft.hours === null) !== (draft.minutes === null) ||
    (controlled && !edit && !valid)
      ? incomplete
      : undefined
  const validation = useSegmentValidation({
    root,
    locked,
    enabled: controlled,
    editing: !!edit,
    reset: () => {
      localDigits.current = ''
      pending.current = null
      setEdit(null)
      setOpen(false)
    },
    message: field?.error || problem,
    finish,
  })
  const commit = (next: Time, partial = false) => {
    if (locked) return
    const before = field ? value : formatTime(current())
    pending.current = next
    if (embedded) {
      embedded.commit(next, partial)
      return
    }
    if (!field) setDraft(next)
    const incomplete = (next.hours === null) !== (next.minutes === null)
    const text = field && incomplete ? value : formatTime(next)
    if (field)
      setEdit({ base: edit?.base ?? value, reported: text, draft: next })
    if (text !== before) onChange?.(text)
  }
  const { focusFromField, inputs, minutesTarget } = useTimeSegments({
    draft,
    clock,
    labels,
    step,
    disabled: field?.disabled,
    readOnly: field?.readOnly,
    typedRef: embedded?.typedRef ?? localDigits,
    current,
    commit,
    onEnter:
      'onChange' in props
        ? () => {
            if (!open) props.onEnter?.(formatTime(current()))
          }
        : (embedded?.onEnter ?? finish),
  })
  function renderTime(control?: {
    id: string
    invalid: boolean
    'aria-describedby'?: string
  }) {
    return (
      <div
        role="group"
        ref={root}
        lang={lang}
        aria-describedby={control?.['aria-describedby']}
        id={control?.id}
        aria-disabled={field?.disabled || undefined}
        data-readonly={field?.readOnly || undefined}
        aria-invalid={control?.invalid || undefined}
        onKeyDownCapture={
          field
            ? event => {
                if (event.key === 'Escape' && !open && edit) {
                  event.preventDefault()
                  event.stopPropagation()
                  finish(true)
                }
              }
            : undefined
        }
        onBlur={
          field
            ? event => {
                const target = event.relatedTarget
                if (embedded && listRef.current?.contains(target)) {
                  // Moving between items of the portalled clock stays inside the date edit.
                  event.stopPropagation()
                  return
                }
                if (
                  event.currentTarget.contains(target) ||
                  listRef.current?.contains(target) ||
                  validation.skipBlur(target)
                )
                  return
                finish()
              }
            : undefined
        }
        aria-labelledby={field ? labelId : undefined}
        aria-label={field ? undefined : label}
        data-testid={'testId' in props ? props.testId : undefined}
        data-value={formatTime(draft)}
        className={clsx(fieldStyles.field, styles.field)}
        onMouseDown={focusFromField}
      >
        {validation.input}
        <span className={styles.segments}>{inputs} </span>
        <Popover.Root
          open={!locked && open}
          onOpenChange={next => {
            if (next) returnToMinutes.current = false
            setOpen(next)
          }}
          modal={false}
        >
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
          <IconButton
            disabled={locked}
            shape="square"
            size="compact"
            label={labels.chooseTime}
            className={styles.open}
            render={<Popover.Trigger />}
          >
            <ClockIcon />
          </IconButton>
          <ThemePortal primitive={Popover.Portal}>
            <PopupSurface
              positioner={<Popover.Positioner side="bottom" align="end" />}
              popup={
                <Popover.Popup
                  ref={listRef}
                  finalFocus={() =>
                    returnToMinutes.current ? (minutesTarget() ?? true) : true
                  }
                  lang={lang}
                  aria-label={labels.chooseTime}
                  // Фокус — на выбранном часе: колонка не прокручивается обратно к первому.
                  initialFocus={() =>
                    listRef.current?.querySelector<HTMLElement>(
                      '[aria-pressed="true"]',
                    ) ?? true
                  }
                />
              }
            >
              <TimeColumns
                draft={draft}
                commit={commit}
                step={step}
                labels={labels}
                locale={locale}
                unavailable={embedded?.unavailable}
                onPick={keyboard => {
                  returnToMinutes.current = keyboard && 'onChange' in props
                  setOpen(false)
                }}
              />
            </PopupSurface>
          </ThemePortal>
        </Popover.Root>
      </div>
    )
  }
  return field ? (
    <FieldLayout
      groupLabelId={labelId}
      label={label}
      description={field.description}
      id={field.id}
      error={field.error || (validation.checked ? problem : undefined)}
      aria-describedby={field['aria-describedby']}
    >
      {renderTime}
    </FieldLayout>
  ) : (
    renderTime()
  )
}
/** Enter a local time with the keyboard or select it from the picker. */
export const PublicTimeField: (props: TimeFieldProps) => React.ReactElement =
  TimeField
