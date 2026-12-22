import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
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
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Calendar позволяет выбрать день или диапазон дат на сетке месяца.',
    en: 'Calendar lets users choose a day or a date range in a monthly grid.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"ru-RU\" value={day} onValueChange={setDay} />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay} />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'В режиме `single` значение — дата в формате `YYYY-MM-DD` или `null`. В режиме `range` оно содержит две границы, `from` и `to`. Используйте даты с 1900 по 2100 год. Несуществующая дата останется без выделения. В диапазоне корректная граница сохранится.',
    en: 'In `single` mode the value is a `YYYY-MM-DD` date or `null`. In `range` mode the value contains two endpoints, `from` and `to`. Use dates from 1900 through 2100. Invalid dates are not highlighted. A valid endpoint stays selected even if the other is invalid.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Calendar, type CalendarRange } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [range, setRange] = useState<CalendarRange>({ from: '2026-03-09', to: '2026-03-17' })\n  return (\n    <>\n      <Calendar mode=\"single\" locale=\"ru-RU\" value={day} onValueChange={setDay} />\n      <Calendar mode=\"range\" locale=\"ru-RU\" value={range} onValueChange={setRange} />\n    </>\n  )\n}"
        }
      />
    ),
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
  range: {
    title: { ru: 'Границы диапазона', en: 'Range endpoints' },
    description: {
      ru: 'В пустом календаре первое нажатие задаёт начало, второе завершает диапазон. Чтобы продлить выделенный интервал, выберите более позднюю дату. Можно перейти в другой месяц.',
      en: 'In an empty calendar, the first click sets the start and the second completes the range. Select a later date to extend it, including into the next month.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { Calendar, type CalendarRange } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [range, setRange] = useState<CalendarRange>({ from: '2026-03-09', to: '2026-03-17' })\n  return (\n    <Calendar mode=\"range\" locale=\"ru-RU\" value={range} onValueChange={setRange} />\n  )\n}",
      en: "import { useState } from 'react'\nimport { Calendar, type CalendarRange } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [range, setRange] = useState<CalendarRange>({ from: '2026-03-09', to: '2026-03-17' })\n  return (\n    <Calendar mode=\"range\" locale=\"en-US\" value={range} onValueChange={setRange} />\n  )\n}",
    },
  },
  month: {
    title: { ru: 'Видимый месяц', en: 'Visible month' },
    description: {
      ru: '`month` и `onMonthChange` управляют просмотром независимо от выбора. Передайте месяц в формате `YYYY-MM`. При ошибке останется последний допустимый месяц. При первом показе календарь откроет месяц выбранной даты или текущий месяц. `timeZone` задаёт часовой пояс для дат и границ календаря.',
      en: 'Control navigation independently with `month` and `onMonthChange`. Use `YYYY-MM`. An invalid month keeps the last valid view. Initially the calendar opens at the selected date or the current month. `timeZone` applies to dates and navigation limits.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  return (\n    <Calendar mode=\"single\" locale=\"ru-RU\" value={day} onValueChange={setDay}\n      month={month} onMonthChange={setMonth}\n      timeZone=\"Pacific/Kiritimati\"\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      month={month} onMonthChange={setMonth}\n      timeZone=\"Pacific/Kiritimati\"\n    />\n  )\n}",
    },
  },
  locale: {
    title: { ru: 'Язык и начало недели', en: 'Language and start of the week' },
    description: {
      ru: 'Названия месяцев и дней недели, формат дат и начало недели зависят от региона `locale`. Например, `fr-FR` показывает французские названия и начинает неделю с понедельника. Календарь использует `Intl` и григорианские даты. Для команд доступны русский и английский языки. Другие переводы задайте через `UiLocaleProvider.messages`. Если название месяца не помещается рядом с годом, календарь сокращает его в заголовке. Откройте список, чтобы увидеть полные названия.',
      en: 'The `locale` sets month and weekday names, date formatting and the first day of the week. For example, `fr-FR` displays French dates and starts weeks on Monday. The calendar uses `Intl` with Gregorian dates. Commands are available in English and Russian. Supply other translations through `UiLocaleProvider.messages`. If the month name does not fit beside the year, the heading uses an abbreviation. Open the list to see the full names.',
    },
    example: { ru: localeExample, en: localeExample },
  },
  required: {
    title: { ru: 'Обязательный выбор', en: 'Required selection' },
    description: {
      ru: 'По умолчанию повторное нажатие на выбранный день снимает выбор. В режиме `single` задайте `required`, чтобы сохранить дату до выбора другой.',
      en: 'By default clicking the selected day clears it. In `single` mode use `required` to keep that date until the user picks a different one.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"ru-RU\" value={day} onValueChange={setDay}\n      required\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      required\n    />\n  )\n}",
    },
  },
  dateTooltips: {
    title: { ru: 'Подсказки к датам', en: 'Date tooltips' },
    description: {
      ru: 'Наведите указатель на 11, 12 и 13 марта, чтобы узнать, когда можно назначить встречу. На доступных датах подсказка появляется и при переходе стрелками. У недоступной даты подсказка объясняет причину блокировки. Во время загрузки подсказки скрыты.',
      en: 'Hover over March 11, 12 and 13 to check meeting availability. Arrow keys also reveal hints on focusable dates. A disabled day can explain why it is unavailable. Hints are hidden while loading.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar\n      mode=\"single\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Свободно после 14:00'\n        if (day.endsWith('-12')) return 'Свободно весь день'\n        if (day.endsWith('-13')) return 'Все часы заняты'\n        return null\n      }}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar\n      mode=\"single\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Available after 2 PM'\n        if (day.endsWith('-12')) return 'Available all day'\n        if (day.endsWith('-13')) return 'Fully booked'\n        return null\n      }}\n    />\n  )\n}",
    },
  },
  today: {
    title: {
      ru: 'Сегодня и клавиатурный фокус',
      en: 'Today and keyboard focus',
    },
    description: {
      ru: 'Без выбранной даты календарь открывает текущий месяц. Сегодняшний день подчёркнут. Переведите фокус на день клавишей Tab, перемещайтесь стрелками и нажмите Enter для выбора.',
      en: 'Without a selection the calendar opens on the current month. Today is underlined. Tab to a day, use the arrows to move focus and press Enter to select it.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { Calendar } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>(null)\n  return (\n    <Calendar mode="single" locale="ru-RU" value={day} onValueChange={setDay} />\n  )\n}',
      en: 'import { useState } from \'react\'\nimport { Calendar } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>(null)\n  return (\n    <Calendar mode="single" locale="en-US" value={day} onValueChange={setDay} />\n  )\n}',
    },
  },
  unavailable: {
    title: { ru: 'Недоступные даты', en: 'Unavailable dates' },
    description: {
      ru: '`isDateDisabled` определяет, какие дни нельзя выбрать. Для диапазона подготовьте данные обо всех днях между границами, включая другие месяцы. Функция вызывается синхронно, поэтому используйте быстрый поиск по загруженным данным. Если в диапазон попадает недоступная дата, последнее нажатие начинает новый диапазон.',
      en: 'Use `isDateDisabled` to exclude dates. For a range, load availability for all dates between the endpoints, including other months. Use a fast synchronous lookup. If a range crosses an unavailable date, the last click starts a new range.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"ru-RU\" value={day} onValueChange={setDay}\n      isDateDisabled={date => ['06','13','20','27'].includes(date.slice(-2))}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      isDateDisabled={date => ['06','13','20','27'].includes(date.slice(-2))}\n    />\n  )\n}",
    },
  },
  loading: {
    title: { ru: 'Загрузка доступных дат', en: 'Loading availability' },
    description: {
      ru: 'При `loading` можно листать месяцы, выбор дат временно недоступен. Если день под фокусом стал недоступен, фокус перейдёт на ближайший свободный день. При равном расстоянии приоритет у следующего дня. Если свободных дней нет, фокус перейдёт на выбор месяца. Чтобы проверить переход, нажмите Page Down на 12 марта. После загрузки фокус окажется на 11 апреля.',
      en: 'While `loading`, month navigation remains available and selection is blocked. If the focused date becomes unavailable, focus moves to the nearest available date, preferring the later date in a tie. If none are available, focus moves to the month selector. Press Page Down on March 12. Once loading finishes, focus moves to April 11.',
    },
    example: {
      ru: "import { useEffect, useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  const loading = month !== loaded\n  useEffect(() => {\n    if (!loading) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loading])\n  return (\n    <Calendar mode=\"single\" locale=\"ru-RU\" value={day} onValueChange={setDay}\n      month={month} onMonthChange={setMonth}\n      loading={loading}\n      isDateDisabled={date => date.startsWith(loaded) && (date === '2026-04-12' || ['06', '13', '20', '27'].includes(date.slice(-2)))}\n    />\n  )\n}",
      en: "import { useEffect, useState } from 'react'\nimport { Calendar } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [day, setDay] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  const loading = month !== loaded\n  useEffect(() => {\n    if (!loading) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loading])\n  return (\n    <Calendar mode=\"single\" locale=\"en-US\" value={day} onValueChange={setDay}\n      month={month} onMonthChange={setMonth}\n      loading={loading}\n      isDateDisabled={date => date.startsWith(loaded) && (date === '2026-04-12' || ['06', '13', '20', '27'].includes(date.slice(-2)))}\n    />\n  )\n}",
    },
  },
} satisfies DocsStates
export const api = {
  Calendar: {
    mode: ['Один день или диапазон.', 'A single day or a range.'],
    value: [
      'Дата либо объект с границами from и to. Для отсутствующей даты используйте null.',
      'Date or an object with from and to endpoints. Use null for a missing date.',
    ],
    onValueChange: [
      'Получает новое значение в выбранном режиме.',
      'Receives the next value for the selected mode.',
    ],
    locale: [
      'Регион BCP 47 для дат и начала недели, например fr-FR.',
      'BCP 47 locale for dates and the first day of the week, such as fr-FR.',
    ],
    timeZone: [
      'Часовой пояс IANA. По умолчанию локальный.',
      'IANA time zone. Defaults to local time.',
    ],
    month: [
      'Отображаемый месяц YYYY-MM.',
      'Displayed month in YYYY-MM format.',
    ],
    onMonthChange: [
      'Получает запрошенный месяц YYYY-MM.',
      'Receives the requested month in YYYY-MM format.',
    ],
    getDateTooltip: [
      'Подсказка для даты YYYY-MM-DD. Пустая строка, null или undefined скрывают её.',
      'Hint for a YYYY-MM-DD date. An empty string, null or undefined hides it.',
    ],
    isDateDisabled: [
      'Возвращает true для недоступных дат YYYY-MM-DD.',
      'Returns true for unavailable YYYY-MM-DD dates.',
    ],
    loading: [
      'Запретить выбор до получения доступных дат.',
      'Block selection until availability is known.',
      'false',
    ],
    required: [
      'Запретить снятие выбора в режиме single.',
      'Prevent clearing the selection in single mode.',
      'false',
    ],
  },
} satisfies ApiSections
