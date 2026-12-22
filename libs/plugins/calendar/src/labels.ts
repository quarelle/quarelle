/** Подписи `calendar` (ADR 0182, §8): ключи словаря таблицы `calendar.<ключ>`. */
import { defineLabels } from '../../../grid/engine/src/localization'

export interface CalendarLabels {
  /** Date filter (ADR 0047): conditions, presets, time field, month paging */
  month: string
  year: string
  monthNavigation: string
  today: string
  selectedDay: string
  previousMonth: string
  nextMonth: string
  /** Time field (ADR 0183, PK20): hour, minute and AM/PM segments, the list button */
  timeHours: string
  timeMinutes: string
  timeDayPeriod: string
  chooseTime: string
}

export const calendarLabels = defineLabels<CalendarLabels>()(
  'calendar',
  {
    month: 'Month',
    year: 'Year',
    monthNavigation: 'Navigation',
    today: 'Today',
    selectedDay: 'Selected',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    timeHours: 'Hours',
    timeMinutes: 'Minutes',
    timeDayPeriod: 'AM or PM',
    chooseTime: 'Choose time',
  },
  {},
)

declare module '../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    calendar: typeof calendarLabels
  }
}

/** Подписи поля времени кита (ADR 0183, PK20) из словаря таблицы. */
export const timeFieldLabels = (
  labels: Parameters<typeof calendarLabels>[0],
) => {
  const own = calendarLabels(labels)
  return {
    hours: own.timeHours,
    minutes: own.timeMinutes,
    dayPeriod: own.timeDayPeriod,
    chooseTime: own.chooseTime,
  }
}
