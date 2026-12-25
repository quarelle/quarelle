import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/DateField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'DateField lets users type a date or pick a day from a calendar.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'The same date follows the selected locale’s order. Its value stays in YYYY-MM-DD format.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { useState } from \'react\'\nimport { DateField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>(\'2026-03-12\')\n  return (\n    <>\n      <DateField label="Meeting date" locale="ru-RU" value={date} onValueChange={setDate} />\n      <DateField label="Meeting date" locale="en-US" value={date} onValueChange={setDate} />\n    </>\n  )\n}'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and confirmation' },
    description:
      'Type a date or pick a day. Left and Right move between segments. Up and Down adjust the focused segment. Compare the current date with the committed date. Press Enter in a segment or leave the field to commit. Escape closes the calendar and keeps your edits. With the calendar closed, Escape discards your edits. Only a change accepted through `value` is committed. A form reset restores the current `value` without committing. A late availability response cannot resume a discarded edit.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  const [saved, setSaved] = useState(date)\n  return (\n    <>\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      onValueCommitted={setSaved}\n    />\n    <output>{saved}</output>\n    </>\n  )\n}",
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. Move between segments with the arrow keys. The focused segment scrolls into view.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <div style={{ width: 126 }}>\n    <DateField\n      label=\"Date of the first client meeting\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n    />\n    </div>\n  )\n}",
  }),
  dateTooltips: guide.state({
    title: { ru: 'Подсказки к датам', en: 'Date tooltips' },
    description:
      'Open the calendar. Hover over March 11, 12 and 13 to check meeting availability. Arrow keys also reveal hints on focusable dates. A disabled day can explain why it is unavailable. Hints are hidden while loading.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Available after 2 PM'\n        if (day.endsWith('-12')) return 'Available all day'\n        if (day.endsWith('-13')) return 'Fully booked'\n        return null\n      }}\n    />\n  )\n}",
  }),
  empty: guide.state({
    title: { ru: 'Пустое поле и очистка', en: 'Empty field and clearing' },
    description:
      'Fill in the segments in locale order. The clear button removes the entire date. An incomplete date stays visible. Complete it or press Escape to cancel.',
    example:
      'import { useState } from \'react\'\nimport { DateField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>(null)\n  return (\n    <DateField\n      label="Meeting date"\n      locale="en-US"\n      value={date}\n      onValueChange={setDate}\n    />\n  )\n}',
  }),
  invalid: guide.state({
    title: { ru: 'Проверка даты', en: 'Date validation' },
    description:
      'The field checks calendar dates and supports years from 1900 through 2100. The application adds its own rules. For a weekday meeting, pick a weekday to clear the error.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-14')\n  const weekend = date && [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      error={weekend ? 'Choose a weekday.' : undefined}\n    />\n  )\n}",
  }),
  loading: guide.state({
    title: { ru: 'Доступность дат', en: 'Date availability' },
    description:
      'Navigate to another month or enter it directly. While availability loads, the field shows the new date and `value` retains the previous date. The field checks the date before committing, even if you already pressed Enter. In this example the 13th of each month is unavailable.',
    example:
      "import { useEffect, useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    if (loaded === month) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loaded])\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n    />\n  )\n}",
  }),
  pending: guide.state({
    title: { ru: 'Сохранение', en: 'Saving' },
    description:
      'While the application saves the date, a spinner appears and editing is blocked.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      pending\n    />\n  )\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read only' },
    description:
      'Segments remain focusable. Editing and opening the calendar are disabled.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      readOnly\n    />\n  )\n}",
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: 'Tab skips the entire field, including the calendar button.',
    example:
      "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      disabled\n    />\n  )\n}",
  }),
} satisfies DocsStates

export const api = uiPages.DateField
