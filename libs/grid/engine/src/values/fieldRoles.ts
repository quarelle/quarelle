import type { Ref, RefObject } from 'react'

export type SelectChoice<T extends string | number> = {
  /** Current key, with the original type preserved. */
  value: T
  /** Ordered choices with localized labels. */
  options: readonly { value: T; label: string }[]
  /** Submit a key from options without coercion. */
  onValueChange: (value: T) => void
}

export type SelectRoleProps = (SelectChoice<number> | SelectChoice<string>) & {
  /** Accessible name of the trigger. */
  label: string
  /** Fill the available width in filter panels. */
  fullWidth: boolean
  /** Mount the dropdown here to keep it inside the parent panel's focus boundary. */
  portalContainer: HTMLElement
  /** Notify the grid when the dropdown opens or closes, including on Escape. */
  onOpenChange: (open: boolean) => void
  /** Focus the interactive trigger. */
  ref?: Ref<{ focus(): void }>
}

export type CalendarRoleProps = {
  /** Attach to the focusable day on mount. */
  initialFocusRef: RefObject<HTMLElement | null>
  locale: string
  timeZone?: string
  labels: {
    month: string
    year: string
    monthNavigation: string
    today: string
    selectedDay: string
    previousMonth: string
    nextMonth: string
  }
} & (
  | {
      mode: 'single'
      /** Local YYYY-MM-DD or no selection. */
      day: string | null
      required: boolean
      /** Only an optional selection can be cleared with null. */
      onDay: (day: string | null) => void
    }
  | {
      mode: 'range'
      from: string | null
      to: string | null
      /** Report the clicked YYYY-MM-DD. The filter computes the new endpoints. */
      onDay: (day: string) => void
    }
)

export type TimeFieldRoleProps = {
  label: string
  locale: string
  labels: {
    hours: string
    minutes: string
    dayPeriod: string
    chooseTime: string
  }
  /** HH:mm or an empty string. Keep partial input local. */
  value: string
  onValueChange: (time: string) => void
  /** Confirm the latest time from the input, never from a nested option. */
  onEnter: (time: string) => void
  /** Mount any nested popup here and restore focus to the input on close. */
  portalContainer: HTMLElement
  onOpenChange: (open: boolean) => void
}
