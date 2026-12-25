import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/DateTimeRangeField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'DateTimeRangeField lets users set the start and end of a period to the minute.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'The locale sets the date order and clock format for both endpoints.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}"
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and confirmation' },
    description:
      'Press Enter or leave the field to commit the range. Escape closes one panel at a time, then discards the edit. Only changes accepted through `value` are committed. A form reset restores the current `value` and cancels any deferred commit.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  const [saved, setSaved] = useState(range)\n  return (\n    <>\n      <DateTimeRangeField\n        label=\"Booking period\"\n        locale=\"en-US\"\n        value={range}\n        onValueChange={setRange}\n        onValueCommitted={setSaved}\n      />\n      <output>{saved.from} — {saved.to}</output>\n    </>\n  )\n}",
  }),
  openRange: guide.state({
    title: { ru: 'Открытый период', en: 'Open range' },
    description:
      'With one date set, the calendar fills in the other date and orders the days. If the end is March 18, choosing March 12 gives March 12–18. Choosing March 22 gives March 18–22. Both ranges end at 11:30. Enter the start time separately. Typed dates keep their order.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: null, to: '2026-03-18T11:30' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      allowOpenRange\n    />\n  )\n}",
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. The endpoints wrap onto two lines in a narrow field. Left and Right move between segments.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <div style={{ width: 280 }}>\n      <DateTimeRangeField\n        label=\"Meeting room reservation period for the client meeting\"\n        locale=\"en-US\"\n        value={range}\n        onValueChange={setRange}\n      />\n    </div>\n  )\n}",
  }),
  dateTooltips: guide.state({
    title: { ru: 'Доступность дней', en: 'Day availability' },
    description:
      'Hover over March 13. The room is booked, so March 12 through 14 is unavailable even when typed.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-10T14:30', to: '2026-03-12T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => day.endsWith('-13') ? 'Room booked' : 'Room available'}\n    />\n  )\n}",
  }),
  empty: guide.state({
    title: { ru: 'Пустое поле', en: 'Empty field' },
    description:
      'Enter dates or times first. Picking a date leaves its time blank. Clear removes both endpoints.',
    example:
      'import { useState } from \'react\'\nimport { DateTimeRangeField, type DateTimeRange } from \'@quarelle/ui\'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: null, to: null })\n  return (\n    <DateTimeRangeField\n      label="Booking period"\n      locale="en-US"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}',
  }),
  invalid: guide.state({
    title: { ru: 'Ограничение периода', en: 'Range restrictions' },
    description:
      'This booking must fit within one month. Set the end to March 31, then open the end time list. Only the end excludes 17:00 through 17:59.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-30T14:30', to: '2026-04-02T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      isTimeDisabled={(_, time, { position }) => position === 'to' && time.startsWith('17:')} isRangeDisabled={({ from, to }) => from.slice(0, 7) !== to.slice(0, 7)}\n      error={range.from && range.to && range.from.slice(0, 7) !== range.to.slice(0, 7)\n        ? 'Choose dates within one month.' : undefined}\n    />\n  )\n}",
  }),
  loading: guide.state({
    title: { ru: 'Загрузка календаря', en: 'Calendar loading' },
    description:
      'Change months. Navigation stays available while the application loads dates. Selection and confirmation wait for availability.',
    example:
      "import { useEffect, useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-10T14:30', to: '2026-03-12T18:00' })\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month])\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n    />\n  )\n}",
  }),
  pending: guide.state({
    title: { ru: 'Проверка бронирования', en: 'Checking a booking' },
    description:
      'After commit the application checks the whole period on the server. Editing is locked during the request. If the room has been booked, pass an error and clear pending.',
    example:
      "import { useState, useEffect } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({\n    from: '2026-03-12T14:30',\n    to: '2026-03-16T18:00',\n  })\n  const [request, setRequest] = useState<DateTimeRange | null>(null)\n  const [rejected, setRejected] = useState<DateTimeRange | null>(null)\n  useEffect(() => {\n    if (!request) return\n    const timer = setTimeout(() => {\n      setRejected(\n        request.from &&\n          request.to &&\n          request.from.slice(0, 10) <= '2026-03-17' &&\n          request.to.slice(0, 10) >= '2026-03-17'\n          ? request\n          : null,\n      )\n      setRequest(null)\n    }, 1500)\n    return () => clearTimeout(timer)\n  }, [request])\n  return (\n    <DateTimeRangeField\n      label={'Booking period'}\n      locale={'en-US'}\n      description={'Set the end date to March 17 and press Enter.'}\n      value={range}\n      onValueChange={setRange}\n      onValueCommitted={setRequest}\n      pending={!!request}\n      error={\n        !request &&\n        rejected &&\n        rejected.from === range.from &&\n        rejected.to === range.to\n          ? 'The room is already booked for March 17.'\n          : undefined\n      }\n    />\n  )\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только для чтения', en: 'Read only' },
    description:
      'Tab through the saved dates without editing them or opening the calendar.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      readOnly\n    />\n  )\n}",
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description: 'Skip the field in the tab order when booking is unavailable.',
    example:
      "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      disabled\n    />\n  )\n}",
  }),
} satisfies DocsStates

export const api = uiPages.DateTimeRangeField
