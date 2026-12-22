import type { ReactElement } from 'react'
import { PublicCalendar as CalendarView } from './Calendar'
import type { CalendarProps } from './calendarTypes'

export type { CalendarProps, CalendarRange } from './calendarTypes'

/** Choose a local day or a range without a time of day. */
export const PublicCalendar: (props: CalendarProps) => ReactElement =
  CalendarView
