import { useState, type ComponentType } from 'react'
import type {
  CalendarRoleProps,
  TimeFieldRoleProps,
} from '../../../grid/engine/src/values/fieldRoles'
import { usePreloaded } from '../../../runtime/react/src/preloadable'
import { useOptionPortal } from '../../options/src/useOptionPortal'
import { CalendarView, TimeView } from './views'

export const preloadCalendarView = () => CalendarView.reload()

// Only the editor waits for the clock. In filters each visible clock loads on mount.
export function useDateControls(
  calendar: ComponentType<CalendarRoleProps> | undefined,
  time: ComponentType<TimeFieldRoleProps> | undefined,
  testId: string,
  showCalendar: boolean,
  waitForTime = false,
): {
  Calendar: ComponentType<CalendarRoleProps> | typeof CalendarView.Component
  calendarProps: { testId?: string }
  nested: boolean
  ready: boolean
} {
  const calendarReady = usePreloaded(CalendarView, showCalendar && !calendar)
  const timeReady = usePreloaded(TimeView, waitForTime && !time)
  return {
    Calendar: calendar ?? CalendarView.Component,
    calendarProps: calendar ? {} : { testId },
    nested: waitForTime && !!time,
    ready:
      (!showCalendar || !!calendar || calendarReady) &&
      (!waitForTime || !!time || timeReady),
  }
}

type ClockProps = Omit<TimeFieldRoleProps, 'portalContainer' | 'onOpenChange'>

export function Clock({
  control,
  testId,
  ...props
}: ClockProps & {
  control: ComponentType<TimeFieldRoleProps> | undefined
  testId: string
}) {
  if (control) return <ProductClock control={control} {...props} />
  const { onValueChange, ...field } = props
  return (
    <TimeView.Component {...field} testId={testId} onChange={onValueChange} />
  )
}

const valid = (time: string) =>
  time === '' || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)

function ProductClock({
  control: Control,
  ...props
}: ClockProps & {
  control: ComponentType<TimeFieldRoleProps>
}) {
  const { host, portal } = useOptionPortal()
  const [open, setOpen] = useState(false)
  return (
    <div
      onKeyDown={event => {
        if (open && event.key === 'Escape') event.stopPropagation()
      }}
    >
      {portal}
      {host && (
        <Control
          {...props}
          portalContainer={host}
          onOpenChange={setOpen}
          onValueChange={time => {
            if (valid(time)) props.onValueChange(time)
          }}
          onEnter={time => {
            if (!open && valid(time)) props.onEnter(time)
          }}
        />
      )}
    </div>
  )
}
