import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/DateTimeField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'DateTimeField lets users enter one date and time by typing or using a shared picker.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'The locale sets the date order and hour cycle. The same meeting start appears as 12.03.2026 14:30 or 03/12/2026 02:30 PM.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { useState } from \'react\'\nimport { DateTimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>(\'2026-03-12T14:30\')\n  return (\n    <>\n      <DateTimeField\n        label="Meeting start"\n        locale="ru-RU"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n      <DateTimeField\n        label="Meeting start"\n        locale="en-US"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n    </>\n  )\n}'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and confirmation' },
    description:
      'Pick a day. Enter the time below the calendar or open the list with the clock button. The committed meeting start stays unchanged until you press Enter in a segment or leave both the field and the picker. Escape closes one panel at a time, starting with the time list. With the calendar closed, Escape discards your edits. Only a change accepted through `value` is committed. A form reset restores the current `value` without committing. A late availability response cannot resume a discarded edit.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  const [saved, setSaved] = useState(start)\n  return (\n    <>\n      <DateTimeField\n        label=\"Meeting start\"\n        locale=\"en-US\"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n        onValueCommitted={setSaved}\n      />\n      <output>{saved}</output>\n    </>\n  )\n}",
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. Move between segments with the arrow keys. The focused segment scrolls into view.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <div style={{ width: 168 }}>\n      <DateTimeField\n        label=\"Date and time of the first client meeting\"\n        locale=\"en-US\"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n    </div>\n  )\n}",
  }),
  dateTooltips: guide.state({
    title: { ru: 'Подсказки к датам', en: 'Date tooltips' },
    description:
      'Hover over March 11, 12 and 13 to see available times and why a day is unavailable. A hint alone does not restrict selection.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Available after 2 PM'\n        if (day.endsWith('-12')) return 'Available all day'\n        if (day.endsWith('-13')) return 'Fully booked'\n        return null\n      }}\n    />\n  )\n}",
  }),
  empty: guide.state({
    title: { ru: 'Пустое поле и очистка', en: 'Empty field and clearing' },
    description:
      'Start with either part. The field waits for both and never assumes midnight. Leaving an incomplete edit shows an error and keeps the entry. Press Escape to cancel. Clear removes both parts.',
    example:
      'import { useState } from \'react\'\nimport { DateTimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>(null)\n  return (\n    <DateTimeField\n      label="Meeting start"\n      locale="en-US"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n    />\n  )\n}',
  }),
  invalid: guide.state({
    title: { ru: 'Недоступное время', en: 'Unavailable times' },
    description:
      'On March 12, 1:00–1:59 PM and 2:15 PM are booked. Check the list and try typing those times. Changing the day preserves the time and checks it again. In a 12-hour clock, AM or PM is disabled when it has no available options.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      isTimeDisabled={(day, time) =>\n        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')\n      }\n    />\n  )\n}",
  }),
  loading: guide.state({
    title: { ru: 'Проверка доступности', en: 'Checking availability' },
    description:
      'Enter a different month and press Enter before the response arrives. Month navigation stays available. The field checks the date and time before committing. The application must discard stale responses.',
    example:
      "import { useEffect, useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    if (loaded === month) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loaded])\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n      isTimeDisabled={(day, time) =>\n        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')\n      }\n    />\n  )\n}",
  }),
  pending: guide.state({
    title: { ru: 'Сохранение', en: 'Saving' },
    description:
      'While the meeting start is being saved, a spinner appears and the field blocks further edits.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      pending\n    />\n  )\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read only' },
    description:
      'Segments remain focusable. Editing and opening the calendar are disabled.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      readOnly\n    />\n  )\n}",
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: 'Tab skips the entire field, including the calendar button.',
    example:
      "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      disabled\n    />\n  )\n}",
  }),
} satisfies DocsStates

export const api = uiPages.DateTimeField
