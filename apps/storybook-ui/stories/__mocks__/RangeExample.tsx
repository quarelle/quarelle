import {
  type CalendarRange,
  DateRangeField,
  DateTimeRangeField,
} from '@quarelle/ui'
import { useEffect, useState } from 'react'
import { useFieldPlayground } from './useFieldPlayground'
import {
  useStoryGridLocale,
  useStoryLocale,
} from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import styles from './TextFieldExamples.module.css'
export const initial = { from: '2026-03-12', to: '2026-03-16' }
const display = ({ from, to }: CalendarRange) =>
  [from ?? '…', to ?? '…'].join(' — ')
export const timedInitial = { from: '2026-03-12T14:30', to: '2026-03-16T18:00' }
export interface Args {
  allowOpenRange: boolean
  value: CalendarRange
  language?: string
  readOnly: boolean
  disabled: boolean
  pending: boolean
}
export function RangeExample({
  timed = false,
  step = 15,
  hints,
  value = timed ? timedInitial : initial,
  allowOpenRange,
  language,
  readOnly,
  disabled,
  pending,
  events,
  remote,
  invalid,
  longLabel,
  width = timed ? 460 : 320,
  commit,
}: Partial<Args> & {
  timed?: boolean
  step?: number
  hints?: boolean
  events?: boolean
  remote?: boolean
  invalid?: boolean
  longLabel?: boolean
  width?: number
  commit?: (v: CalendarRange) => void
}) {
  const Field = timed ? DateTimeRangeField : DateRangeField
  const ru = useStoryLocale() === 'ru'
  const locale = useStoryGridLocale()
  const local = useFieldPlayground(value)
  const [saved, setSaved] = useState(value)
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState('2026-03')
  const loading = month !== loaded
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month, loading])
  return (
    <div className={styles.stack} style={{ width }}>
      <Field
        {...local}
        {...(timed ? { step } : {})}
        {...(timed && invalid
          ? {
              isTimeDisabled: (
                _day: string,
                time: string,
                { position }: { position: 'from' | 'to' },
              ) => position === 'to' && time.startsWith('17:'),
            }
          : {})}
        allowOpenRange={allowOpenRange}
        getDateTooltip={
          hints
            ? day =>
                day.endsWith('-13')
                  ? ru
                    ? 'Зал занят'
                    : 'Room booked'
                  : ru
                    ? 'Зал свободен'
                    : 'Room available'
            : undefined
        }
        isDateDisabled={
          hints || remote ? day => day.endsWith('-13') : undefined
        }
        isRangeDisabled={
          invalid
            ? ({ from, to }) =>
                from !== to && from.slice(0, 7) !== to.slice(0, 7)
            : undefined
        }
        locale={language ?? locale}
        label={
          longLabel
            ? ru
              ? 'Период бронирования переговорной комнаты для встречи'
              : 'Meeting room reservation period for the client meeting'
            : ru
              ? 'Период бронирования'
              : 'Booking period'
        }
        readOnly={readOnly}
        disabled={disabled}
        pending={pending}
        description={
          invalid
            ? ru
              ? timed
                ? 'Бронирование в пределах месяца. Окончание с 17:00 до 17:59 недоступно.'
                : 'Выберите даты в одном месяце.'
              : timed
                ? 'Book within one month. End times from 17:00 to 17:59 are unavailable.'
                : 'Choose dates within the same month.'
            : undefined
        }
        error={
          invalid &&
          local.value.from &&
          local.value.to &&
          local.value.from.slice(0, 7) !== local.value.to.slice(0, 7)
            ? ru
              ? 'Даты относятся к разным месяцам.'
              : 'Dates span different months.'
            : undefined
        }
        {...(remote
          ? {
              month,
              onMonthChange: setMonth,
              loading,
            }
          : {})}
        onValueCommitted={next => {
          setSaved(next)
          commit?.(next)
        }}
      />
      {loading && (
        <span role="status" className={styles.caption}>
          {ru ? 'Проверяем доступность' : 'Checking availability'} · {month}
        </span>
      )}
      {(events || remote) && (
        <div className={styles.caption}>
          <div>
            <code>value</code> · {display(local.value)}
          </div>
          <div>
            {ru ? 'Подтверждено' : 'Committed'} · {display(saved)}
          </div>
        </div>
      )}
    </div>
  )
}
export function Booking({ timed = false }: { timed?: boolean }) {
  const Field = timed ? DateTimeRangeField : DateRangeField
  const ru = useStoryLocale() === 'ru'
  const locale = useStoryGridLocale()
  const [range, setRange] = useState<CalendarRange>(
    timed ? timedInitial : initial,
  )
  const [request, setRequest] = useState<CalendarRange | null>(null)
  const [rejected, setRejected] = useState<CalendarRange | null>(null)
  useEffect(() => {
    if (!request) return
    const timer = setTimeout(() => {
      setRejected(
        request.from &&
          request.to &&
          request.from.slice(0, 10) <= '2026-03-17' &&
          request.to.slice(0, 10) >= '2026-03-17'
          ? request
          : null,
      )
      setRequest(null)
    }, 1500)
    return () => clearTimeout(timer)
  }, [request])
  return (
    <Field
      label={ru ? 'Период бронирования' : 'Booking period'}
      locale={locale}
      description={
        ru
          ? 'Измените дату окончания на 17 марта и нажмите Enter.'
          : 'Set the end date to March 17 and press Enter.'
      }
      value={range}
      onValueChange={setRange}
      onValueCommitted={setRequest}
      pending={!!request}
      error={
        !request &&
        rejected &&
        rejected.from === range.from &&
        rejected.to === range.to
          ? ru
            ? 'На 17 марта зал уже забронирован.'
            : 'The room is already booked for March 17.'
          : undefined
      }
    />
  )
}
