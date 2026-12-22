/** Inclusive local dates. A missing endpoint is represented by null. */
export interface CalendarRange {
  /** First day, YYYY-MM-DD. */
  from: string | null
  /** Last day, YYYY-MM-DD. */
  to: string | null
}

/** Controlled selection of a day or an inclusive range of local dates. */
export type CalendarProps = {
  /** BCP 47 locale for Gregorian dates and the first day of the week. */
  locale?: string
  /** IANA time zone for calendar days. Defaults to the local time zone. */
  timeZone?: string
  /** Visible YYYY-MM from 1900 to 2100. Invalid months retain the last valid view. */
  month?: string
  /** Requested visible month, independent of selection. */
  onMonthChange?: (month: string) => void
  /** Synchronous availability check for YYYY-MM-DD, including off-screen days in a range. */
  isDateDisabled?: (day: string) => boolean
  /** Optional hint for a day (YYYY-MM-DD), including disabled days. Hidden during loading. */
  getDateTooltip?: (day: string) => string | null | undefined
  /** Block selection while availability loads. Navigation remains available. */
  loading?: boolean
} & (
  | {
      mode: 'single'
      value: string | null
      onValueChange: (day: string | null) => void
      /** Prevent clearing the selected day by selecting it again. */
      required?: boolean
    }
  | {
      mode: 'range'
      value: CalendarRange
      onValueChange: (range: CalendarRange) => void
      required?: never
    }
)
