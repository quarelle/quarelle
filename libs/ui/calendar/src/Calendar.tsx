import * as copy from '../../locale/src/messages'
import '../../theme/src/theme.css'
import { useForwardedNode } from '../../../runtime/react/src/assignRef'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import { ThemePortal } from '../../theme/src/portalContainer'
/**
 * Календарь дат (ADR 0183, PK7; ADR 0047, ADR 0175): `@daypicker/react` в поясе и на языке
 * таблицы, стрелки из `icons`, подписи листания — пропом от владельца словаря. Его берут фильтр
 * даты и редактор даты; оба грузят его своим ленивым модулем.
 */
import {
  createContext,
  useContext,
  type RefObject,
  useMemo,
  type ChangeEvent,
  type ComponentProps,
  useRef,
  useState,
} from 'react'

import { Select } from '@base-ui/react/select'
import {
  type DateRange,
  DayPicker,
  type DayButtonProps,
  type DropdownProps,
  useDayPicker,
} from '@daypicker/react'
import { ChevronDown } from 'lucide-react'

import { Tooltip } from '../../tooltip/src'
import { useUiIcons } from '../../icons/src/uiIcons'
import { PopupItem, PopupItemMark } from '../../popup/src/items/PopupItem'
import { PopupSurface } from '../../popup/src/surface/PopupSurface'
import { useNestedPopupRef } from '../../popup/src/surface/nestedPopup'
import { centerSelected } from '../../popup/src/scroll/centerSelected'
import { useScrollFade } from '../../popup/src/scroll/useScrollFade'
import { SelectTrigger } from '../../select-trigger/src/SelectTrigger'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'

import {
  dayOfDate,
  dateOfDay,
  validDay,
  firstDisabledDay,
} from './calendarDates'
import { calendarLocale } from './calendarLocale'
import type { CalendarProps } from './calendarTypes'
import clsx from 'clsx'
import scrollStyles from '../../popup/src/scroll/scrollFade.module.css'
import styles from './Calendar.module.css'

type ChevronProps = ComponentProps<
  NonNullable<ComponentProps<typeof DayPicker>['components']>['Chevron'] &
    object
>

const CalendarChevron = ({ orientation }: ChevronProps) => {
  const { previousMonth: Previous, nextMonth: Next } = useUiIcons()
  if (orientation === 'left') return <Previous width={16} height={16} />
  if (orientation === 'right') return <Next width={16} height={16} />
  return <ChevronDown width={14} height={14} aria-hidden />
}

function MonthName({ name, month }: { name: string; month: number }) {
  const { dayPickerProps } = useDayPicker()
  const slot = useRef<HTMLSpanElement>(null)
  const full = useRef<HTMLSpanElement>(null)
  const [short, setShort] = useState(false)
  useIsomorphicLayoutEffect(() => {
    const box = slot.current!
    const sample = full.current!
    const measure = () =>
      setShort(
        sample.getBoundingClientRect().width >
          box.getBoundingClientRect().width,
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(sample)
    return () => observer.disconnect()
  }, [name])
  return (
    <span ref={slot} className={styles.monthName}>
      <span
        ref={full}
        className={styles.measure}
        aria-hidden
        data-name={name}
      />
      {short
        ? new Intl.DateTimeFormat(dayPickerProps.lang, {
            calendar: 'gregory',
            month: 'short',
          }).format(new Date(2000, month, 1))
        : name}
    </span>
  )
}

const MonthDropdown = (props: DropdownProps) => (
  <CalendarDropdown {...props} isMonth />
)

/**
 * Список месяца или года — список кита (ADR 0183, PK19): кнопка `SelectTrigger` и поповер
 * `PopupSurface` с пунктами `PopupItem`, как выбор условия фильтра. DayPicker ждёт событие
 * изменения нативного списка — отдаём его с выбранным значением.
 */
const CalendarDropdown = ({
  isMonth,
  options = [],
  value,
  onChange,
  disabled,
  'aria-label': label,
}: DropdownProps & { isMonth?: boolean }) => {
  const registerPopup = useNestedPopupRef()
  const current = Number(value)
  const name = options.find(option => option.value === current)?.label
  const listRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useScrollFade(listRef)
  return (
    <Select.Root
      value={current}
      disabled={disabled}
      onOpenChange={open => {
        // Base UI в кадре открытия ставит выбранный год к краю списка — под затемнение;
        // следующим кадром, когда список уже раскрыт, ставим его в середину.
        if (open)
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              centerSelected(listRef.current, '[aria-selected="true"]'),
            ),
          )
      }}
      onValueChange={next => {
        if (next === null) return
        onChange?.({
          target: { value: String(next) },
        } as ChangeEvent<HTMLSelectElement>)
      }}
    >
      <Select.Trigger
        aria-label={label}
        render={<SelectTrigger className={styles.dropdownTrigger} />}
      >
        <Select.Value>
          {isMonth && name ? <MonthName name={name} month={current} /> : name}
        </Select.Value>
      </Select.Trigger>
      <ThemePortal primitive={Select.Portal}>
        <PopupSurface
          positioner={
            <Select.Positioner
              side="bottom"
              align="start"
              alignItemWithTrigger={false}
            />
          }
          popup={<Select.Popup ref={registerPopup} />}
        >
          <Select.List
            data-popup-scroller=""
            ref={scrollerRef}
            className={clsx(scrollStyles.scrollFade, styles.dropdownList)}
          >
            {options.map(option => (
              <PopupItem
                key={option.value}
                render={
                  <Select.Item
                    value={option.value}
                    disabled={option.disabled}
                  />
                }
                label={
                  <Select.ItemText render={<span />}>
                    {option.label}
                  </Select.ItemText>
                }
                end={
                  <PopupItemMark
                    render={<Select.ItemIndicator />}
                    status="checked"
                  />
                }
              />
            ))}
          </Select.List>
        </PopupSurface>
      </ThemePortal>
    </Select.Root>
  )
}

const CLASS_NAMES = {
  root: styles.calendar,
  months: styles.months,
  month: styles.month,
  nav: styles.nav,
  button_previous: styles.navButton,
  button_next: styles.navButton,
  month_caption: styles.caption,
  caption_label: styles.captionLabel,
  dropdowns: styles.dropdowns,
  chevron: styles.chevron,
  month_grid: styles.grid,
  weekdays: styles.weekdays,
  weekday: styles.weekday,
  week: styles.week,
  day: styles.day,
  day_button: styles.dayButton,
  today: styles.today,
  selected: styles.selected,
  range_start: styles.rangeStart,
  range_middle: styles.rangeMiddle,
  range_end: styles.rangeEnd,
  outside: styles.outside,
  disabled: styles.disabled,
  hidden: styles.hidden,
  focused: styles.focused,
}

/** Команды и состояния календаря. */
export interface CalendarLabels {
  month: string
  year: string
  monthNavigation: string
  today: string
  selectedDay: string
  previousMonth: string
  nextMonth: string
}

interface CalendarBase {
  initialFocusRef?: RefObject<HTMLElement | null>
  restoredFocus?: Date
  onDayBlur?: () => void
  labels: CalendarLabels
  timeZone?: string
  locale: string
  testId?: string
}

type CalendarViewProps = CalendarBase &
  (
    | {
        mode: 'single'
        /** Выбранный день не снимается повторным нажатием. */
        required?: boolean
        /** День — `'YYYY-MM-DD'`. */
        day: string | null
        onDay: (day: string | null) => void
      }
    | {
        mode: 'range'
        from: string | null
        to: string | null
        onDay: (day: string) => void
      }
  )

type CalendarSelection =
  | CalendarViewProps
  | (CalendarBase & {
      mode: 'range'
      from: string | null
      to: string | null
      onRange: (from: string | null, to: string | null) => void
    })

const DateTooltipContext =
  createContext<CalendarProps['getDateTooltip']>(undefined)

function CalendarDayButton(props: DayButtonProps) {
  const hint =
    useContext(DateTooltipContext)?.(dayOfDate(props.day.date)!) || undefined
  return (
    <Tooltip interactive={false} title={hint}>
      <span className={styles.dayAnchor}>
        <GridDayButton {...props} aria-description={hint} />
      </span>
    </Tooltip>
  )
}

/** Choose a local day or a range without a time of day. */
export const PublicCalendar = (props: CalendarProps) => {
  const root = useRef<HTMLDivElement>(null)
  const {
    ru: russian,
    dateLocale: format,
    timeZone: inheritedZone,
    messages,
  } = useUiLocale(root)
  const timeZone = props.timeZone ?? inheritedZone
  const locale =
    props.locale ?? format ?? new Intl.DateTimeFormat().resolvedOptions().locale
  const requested =
    props.month && validDay(props.month + '-01') ? props.month : undefined
  const [lastMonth, setLastMonth] = useState(requested)
  if (requested && requested !== lastMonth) setLastMonth(requested)

  const [restoredFocus, setRestoredFocus] = useState<Date>()
  useIsomorphicLayoutEffect(() => {
    const box = root.current
    if (!box || props.loading) return
    const focused = box.ownerDocument.activeElement
    if (
      !focused ||
      !box.contains(focused) ||
      !focused.matches('[data-day] button[aria-disabled=true]')
    )
      return
    const days = Array.from(
      box.querySelectorAll<HTMLButtonElement>('[data-day] button'),
    )
    const index = days.findIndex(day => day === focused)
    for (let distance = 1; distance < days.length; distance++) {
      for (const day of [days[index + distance], days[index - distance]]) {
        if (
          day &&
          !day.disabled &&
          day.getAttribute('aria-disabled') !== 'true'
        ) {
          day.focus()
          // DayPicker otherwise uses the previously blurred day for Tab.
          const date = day.closest('[data-day]')?.getAttribute('data-day')
          if (date) setRestoredFocus(dateOfDay(date, timeZone))
          return
        }
      }
    }
    box.querySelector<HTMLElement>('[role=combobox]')?.focus()
  }, [props.loading, timeZone])

  const labels = {
    month: messages.month ?? uiText(copy.month, russian),
    year: messages.year ?? uiText(copy.year, russian),
    monthNavigation:
      messages.monthNavigation ?? uiText(copy.monthNavigation, russian),
    today: messages.today ?? uiText(copy.today, russian),
    selectedDay: messages.selectedDay ?? uiText(copy.selectedDay, russian),
    previousMonth:
      messages.previousMonth ?? uiText(copy.previousMonth, russian),
    nextMonth: messages.nextMonth ?? uiText(copy.nextMonth, russian),
  }
  const base = {
    labels,
    locale,
    timeZone,
    restoredFocus,
    onDayBlur: restoredFocus ? () => setRestoredFocus(undefined) : undefined,
  }
  const selection: CalendarSelection =
    props.mode === 'single'
      ? {
          ...base,
          mode: 'single',
          day: validDay(props.value),
          onDay: props.onValueChange,
          required: props.required,
        }
      : {
          ...base,
          mode: 'range',
          from: validDay(props.value.from),
          to: validDay(props.value.to),
          onRange: (from, to) => props.onValueChange({ from, to }),
        }
  return (
    <div
      data-qrl-ui=""
      ref={root}
      lang={locale}
      className={styles.container}
      aria-busy={props.loading || undefined}
    >
      <DateTooltipContext.Provider
        value={props.loading ? undefined : props.getDateTooltip}
      >
        {useCalendarView(selection, {
          ...props,
          month: props.month === undefined ? undefined : lastMonth,
          onMonthChange: month => {
            if (props.month === undefined) setLastMonth(month)
            props.onMonthChange?.(month)
          },
        })}
      </DateTooltipContext.Provider>
    </div>
  )
}

const InitialDay = createContext<CalendarBase['initialFocusRef']>(undefined)

// DayPicker owns the roving tab stop. Expose that button to the host without
// coupling the editor to the calendar's markup or overriding arrow navigation.
function GridDayButton({ day: _day, modifiers, ...props }: DayButtonProps) {
  const target = useContext(InitialDay)
  const button = useRef<HTMLButtonElement>(null)
  const ref = useForwardedNode(
    button,
    props.tabIndex === 0 ? target : undefined,
  )
  // A deferred effect of the legacy React 18 root would take focus back from the field.
  useIsomorphicLayoutEffect(() => {
    if (modifiers.focused) button.current?.focus()
  }, [modifiers.focused])
  return <button {...props} ref={ref} />
}

export const Calendar = (props: CalendarViewProps) => (
  <InitialDay.Provider value={props.initialFocusRef}>
    {useCalendarView(props)}
  </InitialDay.Provider>
)

function useCalendarView(props: CalendarSelection, options?: CalendarProps) {
  const { timeZone, labels } = props
  const dates = useMemo(
    () => calendarLocale(props.locale, timeZone),
    [props.locale, timeZone],
  )
  const unavailable = options?.isDateDisabled
  const month = options?.month
  const changeMonth = options?.onMonthChange
  const common = {
    captionLayout: 'dropdown' as const,
    month: month ? dateOfDay(month + '-01', timeZone) : undefined,
    onMonthChange: changeMonth
      ? (date: Date) => changeMonth(dayOfDate(date)!.slice(0, 7))
      : undefined,
    disabled: options?.loading
      ? true
      : unavailable
        ? (date: Date) => unavailable(dayOfDate(date)!)
        : undefined,
    startMonth: dateOfDay('1900-01-01', timeZone),
    endMonth: dateOfDay('2100-12-31', timeZone),
    lang: dates.lang,
    modifiers: props.restoredFocus
      ? { focused: props.restoredFocus }
      : undefined,
    onDayBlur: props.onDayBlur,
    timeZone,
    formatters: dates.formatters,
    weekStartsOn: dates.weekStartsOn,
    classNames: CLASS_NAMES,
    components: {
      Chevron: CalendarChevron,
      Dropdown: CalendarDropdown,
      MonthsDropdown: MonthDropdown,
      DayButton: GridDayButton,
      ...(options?.getDateTooltip ? { DayButton: CalendarDayButton } : {}),
    },
    labels: {
      labelGrid: dates.caption,
      labelWeekday: dates.weekday,
      labelGridcell: dates.full,
      labelMonthDropdown: () => labels.month,
      labelYearDropdown: () => labels.year,
      labelNav: () => labels.monthNavigation,
      labelPrevious: () => labels.previousMonth,
      labelNext: () => labels.nextMonth,
      // Start with the visible number even when the locale puts the weekday first.
      labelDayButton: (
        day: Date,
        state: { today?: boolean; selected?: boolean },
      ) =>
        [
          dates.formatters.formatDay(day),
          dates.full(day),
          state.today && labels.today,
          state.selected && labels.selectedDay,
        ]
          .filter(Boolean)
          .join(', '),
    },
    'data-testid': props.testId,
  }
  if (props.mode === 'range')
    return (
      <DayPicker
        {...common}
        mode="range"
        resetOnSelect={!!options && !props.from}
        defaultMonth={dateOfDay(props.from ?? props.to, timeZone)}
        selected={{
          from: dateOfDay(props.from, timeZone),
          to: dateOfDay(props.to, timeZone),
        }}
        onSelect={(range: DateRange | undefined, trigger: Date) => {
          if (options?.loading) return
          if ('onDay' in props) {
            props.onDay(dayOfDate(trigger)!)
            return
          }
          const from = dayOfDate(range?.from)
          const to = dayOfDate(range?.to)
          if (
            from &&
            to &&
            unavailable &&
            firstDisabledDay(from, to, unavailable)
          ) {
            props.onRange(dayOfDate(trigger), null)
          } else props.onRange(from, to)
        }}
      />
    )
  return (
    <DayPicker
      {...common}
      mode="single"
      required={props.required}
      defaultMonth={dateOfDay(props.day, timeZone)}
      selected={dateOfDay(props.day, timeZone)}
      onSelect={(date: Date | undefined) =>
        !options?.loading && props.onDay(dayOfDate(date))
      }
    />
  )
}
