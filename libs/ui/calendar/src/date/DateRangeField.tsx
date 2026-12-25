import { uiText } from '../../../locale/src/UiLocaleProvider'
import * as copy from '../../../locale/src/messages'
import '../../../theme/src/theme.css'
import { firstDisabledDay } from '../calendarDates'
import { useSegmentValidation } from '../segments/useSegmentValidation'
import { useMemo, useRef } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useSegmentEdit } from '../segments/useSegmentEdit'
import { PublicCalendar } from '../Calendar'
import type { CalendarRange } from '../calendarTypes'
import {
  DateSegments,
  readDate,
  DateShell,
  useDateControl,
  type DateFieldProps,
} from './DateField'
import { formatTime, type Time } from '../timeValue'
import styles from './DateField.module.css'
import { dateOfParts, type Parts } from '../dateSegments'
/** One inclusive local date interval with a shared commit boundary. */
export type DateRangeFieldProps = Omit<
  DateFieldProps,
  'value' | 'onValueChange' | 'onValueCommitted'
> & {
  /** Inclusive from and to in YYYY-MM-DD. Empty endpoints are null. Form rejects malformed values and preserves valid segments. */
  value: CalendarRange
  /** A valid period or clear. */
  onValueChange: (value: CalendarRange) => void
  /** Reports a committed change. */
  onValueCommitted?: (value: CalendarRange) => void
  /**
   * Allow either endpoint to be empty.
   *
   * @defaultValue `false`
   */
  allowOpenRange?: boolean
  /** Reject a complete range. */
  isRangeDisabled?: (range: { from: string; to: string }) => boolean
}
/** Local date-time endpoints in YYYY-MM-DDTHH:mm. Null denotes an open end. */
export type DateTimeRange = { from: string | null; to: string | null }
/** A local date-time interval with a single commit boundary. */
export type DateTimeRangeFieldProps = Omit<
  DateRangeFieldProps,
  'value' | 'onValueChange' | 'onValueCommitted'
> & {
  /** Inclusive from and to in YYYY-MM-DDTHH:mm. Empty endpoints are null. Form rejects malformed values and preserves valid segments. */
  value: DateTimeRange
  /** A valid period or clear. */
  onValueChange: (value: DateTimeRange) => void
  /** Reports a committed change. */
  onValueCommitted?: (value: DateTimeRange) => void
  /**
   * Minute step for arrows and lists from 1 to 60.
   *
   * @defaultValue `1`
   */
  step?: number
  /** Checks the day, HH:mm and context. position identifies from or to and range contains completed endpoints. */
  isTimeDisabled?: (
    day: string,
    time: string,
    context: { position: 'from' | 'to'; range: DateTimeRange },
  ) => boolean
}

const edges = ['from', 'to'] as const
type Edge = (typeof edges)[number]
type Draft = {
  invalid: Record<Edge, boolean>
  from: Parts
  to: Parts
  clocks: Record<Edge, Time>
}
type Edit = {
  draft: Draft
  base: CalendarRange
  reported: CalendarRange
  request?: string
  confirm: boolean
  partial: boolean
}
const same = (a: CalendarRange, b: CalendarRange) =>
  a.from === b.from && a.to === b.to
function partsOf(v: CalendarRange, timed: boolean): Draft {
  const from = readDate(v.from, timed)
  const to = readDate(v.to, timed)
  return {
    from: from.parts,
    to: to.parts,
    clocks: { from: from.time, to: to.time },
    invalid: { from: !from.valid, to: !to.valid },
  }
}
function endpoint(day: string | null | undefined, time: Time, timed: boolean) {
  if (!timed) return day
  if (day === null && time.hours === null && time.minutes === null) return null
  const clock = formatTime(time)
  return day && clock ? day + 'T' + clock : undefined
}
const empty = { from: null, to: null }

function blockedEdge(
  { from, to }: CalendarRange,
  isDateDisabled: DateRangeFieldProps['isDateDisabled'],
): Edge | undefined {
  if (!isDateDisabled) return
  if (!from) return to && isDateDisabled(to) ? 'to' : undefined
  if (!to) return isDateDisabled(from) ? 'from' : undefined
  const blocked = firstDisabledDay(from, to, isDateDisabled)
  if (blocked) return blocked === to && from !== to ? 'to' : 'from'
}

// A month or availability change invalidates the last inclusive scan.
// Reuse it across focus, controlled acceptance and confirmation.
function useBlockedEdge(
  { from, to }: CalendarRange,
  month: string | undefined,
  isDateDisabled: DateRangeFieldProps['isDateDisabled'],
) {
  const availability = useMemo(
    () => ({ month, isDateDisabled }),
    [month, isDateDisabled],
  )
  return useMemo(
    () => blockedEdge({ from, to }, availability.isDateDisabled),
    [from, to, availability],
  )
}
/** Enter both ends of a date range in one field or pick them on a calendar. */
export function DateRangeField(props: DateRangeFieldProps) {
  return renderRangeField(props)
}

export type RangeClockSlot = (options: {
  picker: boolean
  position: Edge
  ui: ReturnType<typeof useDateControl>
  props: DateTimeRangeFieldProps
  draft: Time
  commit: (next: Time, partial?: boolean) => void
  onEnter: () => void
  count: number
  label: string
  day: string | null
  range: DateTimeRange
  waiting: boolean
}) => React.ReactElement

export function renderRangeField(
  props: DateTimeRangeFieldProps,
  Clock?: RangeClockSlot,
) {
  return <RangeInput {...props} Clock={Clock} />
}

function RangeInput(
  props: DateTimeRangeFieldProps & { Clock?: RangeClockSlot },
) {
  const { Clock, isTimeDisabled } = props
  const timed = !!Clock
  const {
    value,
    loading,
    month,
    onMonthChange,
    disabled,
    readOnly,
    pending,
    onValueChange,
    onValueCommitted,
  } = props
  const locked = !!(disabled || readOnly || pending)
  const ui = useDateControl(locked, props.locale)
  const { names: labels, locale, messages } = ui
  const ru = labels.russian
  const source = partsOf(value, timed)
  const [edit, setEdit] = useSegmentEdit<CalendarRange, Edit>(
    value,
    locked,
    source.invalid.from || source.invalid.to
      ? null
      : { draft: source, partial: false, request: undefined },
    same,
  )
  const finished = useRef<Edit | null>(null)
  const typing = useRef<Edge | undefined>(undefined)
  const draft = edit?.draft ?? source
  const request = edit?.request
  const first = dateOfParts(draft.from)
  const last = dateOfParts(draft.to)
  const selection = { from: first ?? null, to: last ?? null }
  const from = endpoint(first, draft.clocks.from, timed)
  const to = endpoint(last, draft.clocks.to, timed)
  const result =
    from === undefined || to === undefined ? undefined : { from, to }
  const waiting = !!(
    (selection.from || selection.to) &&
    (loading || (request && month && request !== month))
  )
  const range = { from: from ?? null, to: to ?? null }
  let issue: string | undefined =
    draft.invalid.from || draft.invalid.to ? labels.invalid : undefined

  if (!result) {
    if (
      [draft.from, draft.to].some(
        p =>
          p.day &&
          p.month &&
          p.year.length === 4 &&
          dateOfParts(p) === undefined,
      )
    )
      issue = labels.invalid
  }
  const reversed = !!(
    first &&
    last &&
    (first > last || (first === last && from && to && from > to))
  )
  if (reversed) issue = messages.rangeOrder ?? uiText(copy.rangeOrder, ru)
  const timeEdge =
    !reversed && !waiting && timed && isTimeDisabled
      ? edges.find(position => {
          const day = selection[position]
          const clock = formatTime(draft.clocks[position])
          return !!(
            day &&
            clock &&
            isTimeDisabled(day, clock, { position, range })
          )
        })
      : undefined
  if (timeEdge) issue = labels.timeError
  let invalidEdge: Edge | undefined = reversed ? 'to' : timeEdge
  const checkDays = !issue && !waiting && !!result
  const rejected =
    checkDays && from && to && props.isRangeDisabled?.({ from, to })
  const blocked = useBlockedEdge(
    selection,
    month,
    checkDays && !rejected ? props.isDateDisabled : undefined,
  )
  if (checkDays) {
    invalidEdge = rejected ? 'from' : blocked
    if (invalidEdge)
      issue = messages.rangeUnavailable ?? uiText(copy.rangeUnavailable, ru)
  }
  const valid =
    result && !issue && (!!from === !!to || props.allowOpenRange)
      ? result
      : undefined

  const problem =
    issue ||
    (!valid
      ? (messages.required ?? uiText(copy.required_DateRangeField, ru))
      : undefined)
  const count = timed
    ? new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
        .hour12
      ? 6
      : 5
    : 3
  if (edit?.confirm && !waiting && (problem || props.error))
    setEdit({ ...edit, confirm: false })
  let errorOffset = timeEdge ? 3 : 0
  if (reversed && first === last) {
    const a = draft.clocks.from.hours
    const b = draft.clocks.to.hours
    errorOffset =
      a === b
        ? 4
        : count === 6 && a !== null && b !== null && a % 12 === b % 12
          ? 5
          : 3
  }
  const validation = useSegmentValidation({
    editing: !!edit,
    reset: () => {
      typing.current = undefined
      ui.setOpen(false)
      setEdit(null)
    },
    root: ui.control,
    locked,
    message: props.error || problem,
    waiting: edit && waiting ? labels.checking : undefined,
    finish: edit ? finish : undefined,
    index: invalidEdge
      ? (invalidEdge === 'to' ? count : 0) + errorOffset
      : undefined,
  })
  function change(next: Draft, endpoint?: Edge, partial = false) {
    typing.current = partial ? endpoint : undefined
    const target = endpoint && dateOfParts(next[endpoint])?.slice(0, 7)
    const request =
      target && onMonthChange && target !== month ? target : undefined
    setEdit({
      draft: endpoint
        ? { ...next, invalid: { ...next.invalid, [endpoint]: false } }
        : next,
      base: edit?.base ?? value,
      reported: value,
      request,
      confirm: false,
      partial,
    })
    if (!partial && request && (edit?.partial || request !== edit?.request))
      onMonthChange?.(request)
  }
  function finish(cancel = false) {
    if (!edit || finished.current === edit || locked || validation.resetting())
      return
    if (!cancel && (problem || props.error)) {
      validation.reveal()
      return
    }
    if (!cancel && edit.partial && edit.request) onMonthChange?.(edit.request)
    if (!cancel && waiting && valid) {
      setEdit({ ...edit, partial: false, confirm: true })
      return
    }
    typing.current = undefined
    if (!cancel && valid && !same(valid, value)) {
      finished.current = edit
      setEdit({ ...edit, reported: valid, partial: false, confirm: true })
      onValueChange(valid)
      return
    }
    finished.current = edit
    setEdit(null)
    if (cancel) {
      if (!same(edit.base, value)) onValueChange(edit.base)
    } else if (valid && !same(value, edit.base)) onValueCommitted?.(value)
  }
  useIsomorphicLayoutEffect(() => {
    if (
      !edit ||
      locked ||
      waiting ||
      !valid ||
      validation.resetting() ||
      finished.current === edit
    )
      return
    if (edit.confirm && !props.error) finish()
    else if (!edit.partial && !same(valid, edit.reported)) {
      finished.current = edit
      setEdit({ ...edit, reported: valid })
      onValueChange(valid)
    }
  })
  const shared = {
    locale,
    disabled,
    readOnly: readOnly || pending,
    ui,
    onEnter: finish,
  }
  const names = {
    from: messages.rangeStart ?? uiText(copy.rangeStart, ru),
    to: messages.rangeEnd ?? uiText(copy.rangeEnd, ru),
  }
  function clockChange(edge: Edge, time: Time, partial = false) {
    change(
      { ...draft, clocks: { ...draft.clocks, [edge]: time } },
      edge,
      partial,
    )
  }
  const calendar = (
    <PublicCalendar
      mode="range"
      // DayPicker treats the first known day as its anchor, even when the
      // application supplied only the end. Clock values stay with their roles.
      value={!first && last ? { from: last, to: null } : selection}
      locale={locale}
      timeZone={props.timeZone}
      month={month}
      onMonthChange={onMonthChange}
      loading={loading}
      isDateDisabled={props.isDateDisabled}
      getDateTooltip={props.getDateTooltip}
      onValueChange={next => {
        if (locked || loading) return
        change({ ...partsOf(next, false), clocks: draft.clocks })
        if (!timed && next.from && next.to) {
          ui.setOpen(false)
          ui.focus(3)
        }
      }}
    />
  )
  const dates = edges.map((edge, index) => (
    <DateSegments
      key={edge}
      {...shared}
      prefix={names[edge] + ','}
      offset={index * count}
      parts={draft[edge]}
      change={(parts, partial) =>
        change({ ...draft, [edge]: parts }, edge, partial)
      }
    />
  ))
  function clock(position: Edge, picker: boolean) {
    return Clock ? (
      <Clock
        key={position}
        picker={picker}
        position={position}
        ui={ui}
        props={props}
        count={count}
        draft={draft.clocks[position]}
        commit={(time, partial) => clockChange(position, time, partial)}
        onEnter={() => finish()}
        label={names[position]}
        day={selection[position]}
        range={range}
        waiting={waiting}
      />
    ) : null
  }
  const shell = (
    <DateShell
      props={props}
      ui={ui}
      editing={!!edit}
      validationInput={validation.input}
      skipBlur={validation.skipBlur}
      waiting={!!edit && waiting}
      issue={
        validation.checked || (edit && !edit.partial && issue)
          ? problem
          : undefined
      }
      pickerLabel={messages.chooseRange ?? uiText(copy.chooseRange, ru)}
      clearLabel={messages.clearRange ?? uiText(copy.clearRange, ru)}
      hasValue={edges.some(
        edge =>
          endpoint(dateOfParts(draft[edge]), draft.clocks[edge], timed) !==
          null,
      )}
      clear={() => change(partsOf(empty, timed))}
      finish={finish}
      onInternalBlur={() => {
        if (edit?.partial && typing.current) change(draft, typing.current)
      }}
      picker={
        timed ? (
          <div className={styles.picker}>
            {calendar}
            <span className={styles.divider} aria-hidden="true" />
            <div className={styles.clocks}>
              {edges.map(position => clock(position, true))}
            </div>
          </div>
        ) : (
          calendar
        )
      }
    >
      {timed ? (
        <span className={styles.dates}>
          {edges.map((edge, index) => {
            return (
              <span
                key={edge}
                className={styles.endpoint}
                role="group"
                aria-label={names[edge]}
              >
                {dates[index]}

                <span className={styles.time}>{clock(edge, false)}</span>
              </span>
            )
          })}
        </span>
      ) : (
        <>
          {dates[0]}
          <span aria-hidden="true">{' — '}</span>
          {dates[1]}
        </>
      )}
    </DateShell>
  )
  return timed ? <div className={styles.range}>{shell}</div> : shell
}
