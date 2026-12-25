import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/TimeField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'TimeField lets users type or pick a time of day to the minute, independent of a date or time zone.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'The `locale` determines how `18:45` appears, either 06:45 PM or 18:45. Application values always use `HH:mm`.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { useState } from \'react\'\nimport { TimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [time, setTime] = useState(\'18:45\')\n  return (\n    <>\n      <TimeField label="Meeting start" value={time} onValueChange={setTime} locale="en-US" />\n      <TimeField label="Meeting start" value={time} onValueChange={setTime} locale="ru-RU" />\n    </>\n  )\n}'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  clock: guide.state({
    title: { ru: 'Часы и минуты', en: 'Hours and minutes' },
    description:
      'Select a segment and type digits. Left and Right move focus. Up and Down adjust the value. The clock button opens the picker.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} locale=\"ru-RU\" />\n  )\n}",
  }),
  step: guide.state({
    title: { ru: 'Шаг минут', en: 'Minute increments' },
    description:
      'With `step={15}`, the arrows and picker use quarter-hour intervals. You can still type any minute from 00 to 59.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} step={15} />\n  )\n}",
  }),
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description:
      'Use the arrows and compare the two values below. `onValueChange` reports a time when both segments are filled. Press Enter in a segment or leave the field and picker to call `onValueCommitted` once for a changed time. Escape closes the list and keeps your edits. With the list closed, Escape discards your edits. Only a change accepted through `value` is committed. A form reset restores the current `value` without committing.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  const [saved, setSaved] = useState(time)\n  return (\n    <>\n      <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} onValueCommitted={setSaved} />\n      <output>{saved}</output>\n    </>\n  )\n}",
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. Allow room for the day period and the clock button in 12-hour mode.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <div style={{ width: 156 }}><TimeField label=\"Start time of the client meeting\" value={time} onValueChange={setTime} locale=\"en-US\" /></div>\n  )\n}",
  }),
  empty: guide.state({
    title: { ru: 'Пустое значение', en: 'Empty value' },
    description:
      'Enter hours and minutes. Backspace or Delete clears the current segment. Clearing only one segment keeps the other in the field without changing the application value. Pressing Enter or leaving an incomplete time shows an error. Escape restores the original time. Clear both segments to remove the time.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} />\n  )\n}",
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка', en: 'Error' },
    description:
      'Pass an `error` message when a meeting starts before the room opens. Change the start time to 09:00 or later.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('08:30')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} error={time && time < '09:00' ? 'Choose 09:00 or later.' : undefined} />\n  )\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read only' },
    description:
      'With `readOnly`, Tab still reaches the segments. Editing and the picker are unavailable.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} readOnly />\n  )\n}",
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description:
      'With `disabled`, Tab skips both the segments and the picker button.',
    example:
      "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} disabled />\n  )\n}",
  }),
} satisfies DocsStates

export const api = uiPages.TimeField
