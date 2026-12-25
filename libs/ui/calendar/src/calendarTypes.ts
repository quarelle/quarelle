/** Inclusive local dates. A missing endpoint is represented by null. */
export interface CalendarRange {
  /** First day, YYYY-MM-DD. */
  from: string | null
  /** Last day, YYYY-MM-DD. */
  to: string | null
}
/** Controlled selection of a day or an inclusive range of local dates. */
export type CalendarProps = {
  /**
   * Regional format for dates or times. Independent of the interface language.
   *
   * @defaultValue Provider dateLocale, then locale, then system format
   */
  locale?: string
  /**
   * IANA time zone for calendar dates.
   *
   * @defaultValue Provider time zone or system zone
   */
  timeZone?: string
  /** Controlled month (YYYY-MM). Omit to navigate freely, starting at the selection or the current month. */
  month?: string
  /** Requests a month when navigating or entering a date. */
  onMonthChange?: (month: string) => void
  /** Excludes a date from selection and entry. Pass a new function or use a loading cycle when availability changes. */
  isDateDisabled?: (day: string) => boolean
  /** Hint for a YYYY-MM-DD date. An empty string, null or undefined hides it. */
  getDateTooltip?: (day: string) => string | null | undefined
  /**
   * Blocks selection while availability loads. Month navigation remains available.
   *
   * @defaultValue `false`
   */
  loading?: boolean
} & (
  | {
      /** A single day or a range. */
      mode: 'single'
      /** Date or an object with from and to endpoints. Use null for a missing date. */
      value: string | null
      /** Receives the next value for the selected mode. */
      onValueChange: (day: string | null) => void
      /**
       * Prevent clearing the selection in single mode.
       *
       * @defaultValue `false`
       */
      required?: boolean
    }
  | {
      /** A single day or a range. */
      mode: 'range'
      /** Date or an object with from and to endpoints. Use null for a missing date. */
      value: CalendarRange
      /** Receives the next value for the selected mode. */
      onValueChange: (range: CalendarRange) => void
      required?: never
    }
)
