import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Calendar.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const localeExample = `import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting({ locale }: { locale: string }) {
  const [day, setDay] = useState<string | null>('2026-09-15')
  return (
    <Calendar
      mode="single"
      locale={locale}
      value={day}
      onValueChange={setDay}
    />
  )
}`

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Calendar lets users choose a day or a date range in a monthly grid.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay} />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'In `single` mode the value is a `YYYY-MM-DD` date or `null`. In `range` mode the value contains two endpoints, `from` and `to`. Use dates from 1900 through 2100. Invalid dates are not highlighted. A valid endpoint stays selected even if the other is invalid.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Calendar, type CalendarRange } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [range, setRange] = useState<CalendarRange>({ from: '2026-03-09', to: '2026-03-17' })\n  return (\n    <>\n      <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay} />\n      <Calendar mode=\"range\" locale=\"en-US\" value={range} onValueChange={setRange} />\n    </>\n  )\n}"
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  range: guide.state({
    title: { ru: 'Границы диапазона', en: 'Range endpoints' },
    description:
      'In an empty calendar, the first click sets the start and the second completes the range. Select a later date to extend it, including into the next month.',
    example:
      "import { useState } from 'react'\nimport { Calendar, type CalendarRange } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [range, setRange] = useState<CalendarRange>({ from: '2026-03-09', to: '2026-03-17' })\n  return (\n    <Calendar mode=\"range\" locale=\"en-US\" value={range} onValueChange={setRange} />\n  )\n}",
  }),
  month: guide.state({
    title: { ru: 'Видимый месяц', en: 'Visible month' },
    description:
      'Control navigation independently with `month` and `onMonthChange`. Use `YYYY-MM`. An invalid month keeps the last valid view. Initially the calendar opens at the selected date or the current month. `timeZone` applies to dates and navigation limits.',
    example:
      "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      month={month} onMonthChange={setMonth}\n      timeZone=\"Pacific/Kiritimati\"\n    />\n  )\n}",
  }),
  locale: guide.state({
    title: { ru: 'Язык и начало недели', en: 'Language and start of the week' },
    description:
      'The `locale` sets month and weekday names, date formatting and the first day of the week. For example, `fr-FR` displays French dates and starts weeks on Monday. The calendar uses `Intl` with Gregorian dates. Commands are available in English and Russian. Supply other translations through `UiLocaleProvider.messages`. If the month name does not fit beside the year, the heading uses an abbreviation. Open the list to see the full names.',
    example: localeExample,
  }),
  required: guide.state({
    title: { ru: 'Обязательный выбор', en: 'Required selection' },
    description:
      'By default clicking the selected day clears it. In `single` mode use `required` to keep that date until the user picks a different one.',
    example:
      "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      required\n    />\n  )\n}",
  }),
  dateTooltips: guide.state({
    title: { ru: 'Подсказки к датам', en: 'Date tooltips' },
    description:
      'Hover over March 11, 12 and 13 to check meeting availability. Arrow keys also reveal hints on focusable dates. A disabled day can explain why it is unavailable. Hints are hidden while loading.',
    example:
      "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar\n      mode=\"single\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Available after 2 PM'\n        if (day.endsWith('-12')) return 'Available all day'\n        if (day.endsWith('-13')) return 'Fully booked'\n        return null\n      }}\n    />\n  )\n}",
  }),
  today: guide.state({
    title: {
      ru: 'Сегодня и клавиатурный фокус',
      en: 'Today and keyboard focus',
    },
    description:
      'Without a selection the calendar opens on the current month. Today is underlined. Tab to a day, use the arrows to move focus and press Enter to select it.',
    example:
      'import { useState } from \'react\'\nimport { Calendar } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>(null)\n  return (\n    <Calendar mode="single" locale="en-US" value={day} onValueChange={setDay} />\n  )\n}',
  }),
  unavailable: guide.state({
    title: { ru: 'Недоступные даты', en: 'Unavailable dates' },
    description:
      'Use `isDateDisabled` to exclude dates. For a range, load availability for all dates between the endpoints, including other months. Use a fast synchronous lookup. If a range crosses an unavailable date, the last click starts a new range.',
    example:
      "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      isDateDisabled={date => ['06','13','20','27'].includes(date.slice(-2))}\n    />\n  )\n}",
  }),
  loading: guide.state({
    title: { ru: 'Загрузка доступных дат', en: 'Loading availability' },
    description:
      'While `loading`, month navigation remains available and selection is blocked. If the focused date becomes unavailable, focus moves to the nearest available date, preferring the later date in a tie. If none are available, focus moves to the month selector. Press Page Down on March 12. Once loading finishes, focus moves to April 11.',
    example:
      "import { useEffect, useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  const loading = month !== loaded\n  useEffect(() => {\n    if (!loading) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loading])\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      month={month} onMonthChange={setMonth}\n      loading={loading}\n      isDateDisabled={date => date.startsWith(loaded) && (date === '2026-04-12' || ['06', '13', '20', '27'].includes(date.slice(-2)))}\n    />\n  )\n}",
  }),
} satisfies DocsStates

export const api = uiPages.Calendar
