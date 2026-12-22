import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'TimeField позволяет ввести часы и минуты с клавиатуры или выбрать время из списка.',
    en: 'TimeField lets users type or pick a time of day to the minute, independent of a date or time zone.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Формат зависит от `locale`. Одно и то же значение `18:45` отображается как 06:45 PM или 18:45. В приложении время всегда записано в формате `HH:mm`.',
    en: 'The `locale` determines how `18:45` appears, either 06:45 PM or 18:45. Application values always use `HH:mm`.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { useState } from \'react\'\nimport { TimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [time, setTime] = useState(\'18:45\')\n  return (\n    <>\n      <TimeField label="Начало встречи" value={time} onValueChange={setTime} locale="en-US" />\n      <TimeField label="Начало встречи" value={time} onValueChange={setTime} locale="ru-RU" />\n    </>\n  )\n}'
        }
      />
    ),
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
  clock: {
    title: { ru: 'Часы и минуты', en: 'Hours and minutes' },
    description: {
      ru: 'Выберите сегмент и введите цифры. Стрелки влево и вправо перемещают фокус, вверх и вниз меняют значение. Кнопка с часами открывает список.',
      en: 'Select a segment and type digits. Left and Right move focus. Up and Down adjust the value. The clock button opens the picker.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} locale=\"ru-RU\" />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} locale=\"ru-RU\" />\n  )\n}",
    },
  },
  step: {
    title: { ru: 'Шаг минут', en: 'Minute increments' },
    description: {
      ru: 'При `step={15}` стрелки и список предлагают минуты с интервалом в четверть часа. С клавиатуры можно ввести любое число минут от 00 до 59.',
      en: 'With `step={15}`, the arrows and picker use quarter-hour intervals. You can still type any minute from 00 to 59.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} step={15} />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} step={15} />\n  )\n}",
    },
  },
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description: {
      ru: 'Измените время стрелками и сравните две строки под полем. `onValueChange` передаёт время, когда заполнены обе части. Enter в сегменте или выход из поля и списка вызывает `onValueCommitted` один раз для изменённого времени. Escape закрывает список и сохраняет введённое время. Когда список закрыт, Escape отменяет правку. При подтверждении поле передаёт только изменение, которое приложение приняло через `value`. Сброс формы возвращает текущее `value` без подтверждения.',
      en: 'Use the arrows and compare the two values below. `onValueChange` reports a time when both segments are filled. Press Enter in a segment or leave the field and picker to call `onValueCommitted` once for a changed time. Escape closes the list and keeps your edits. With the list closed, Escape discards your edits. Only a change accepted through `value` is committed. A form reset restores the current `value` without committing.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  const [saved, setSaved] = useState(time)\n  return (\n    <>\n      <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} onValueCommitted={setSaved} />\n      <output>{saved}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  const [saved, setSaved] = useState(time)\n  return (\n    <>\n      <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} onValueCommitted={setSaved} />\n      <output>{saved}</output>\n    </>\n  )\n}",
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. В 12-часовом формате оставьте место для AM или PM и кнопки выбора.',
      en: 'Long labels wrap above the field. Allow room for the day period and the clock button in 12-hour mode.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <div style={{ width: 156 }}><TimeField label=\"Время начала встречи с клиентом\" value={time} onValueChange={setTime} locale=\"en-US\" /></div>\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <div style={{ width: 156 }}><TimeField label=\"Start time of the client meeting\" value={time} onValueChange={setTime} locale=\"en-US\" /></div>\n  )\n}",
    },
  },
  empty: {
    title: { ru: 'Пустое значение', en: 'Empty value' },
    description: {
      ru: 'Введите часы и минуты. Backspace или Delete очищает выбранный сегмент. Если очистить только часы или минуты, поле сохранит вторую часть, а приложение получит новое время после заполнения обеих частей. Если время введено частично, Enter или выход из поля покажет ошибку. Escape вернёт исходное время. Очистите обе части, чтобы удалить время.',
      en: 'Enter hours and minutes. Backspace or Delete clears the current segment. Clearing only one segment keeps the other in the field without changing the application value. Pressing Enter or leaving an incomplete time shows an error. Escape restores the original time. Clear both segments to remove the time.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} />\n  )\n}",
    },
  },
  invalid: {
    title: { ru: 'Ошибка', en: 'Error' },
    description: {
      ru: 'Если встреча начинается до открытия переговорной, передайте сообщение через `error`. Исправьте время на 09:00 или позже.',
      en: 'Pass an `error` message when a meeting starts before the room opens. Change the start time to 09:00 or later.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('08:30')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} error={time && time < '09:00' ? 'Выберите 09:00 или позже.' : undefined} />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('08:30')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} error={time && time < '09:00' ? 'Choose 09:00 or later.' : undefined} />\n  )\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read only' },
    description: {
      ru: 'При `readOnly` сегменты доступны по Tab. Время нельзя изменить, список не открывается.',
      en: 'With `readOnly`, Tab still reaches the segments. Editing and the picker are unavailable.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} readOnly />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} readOnly />\n  )\n}",
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: {
      ru: 'При `disabled` клавиша Tab пропускает всё поле вместе с кнопкой выбора.',
      en: 'With `disabled`, Tab skips both the segments and the picker button.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Начало встречи\" value={time} onValueChange={setTime} disabled />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [time, setTime] = useState('18:45')\n  return (\n    <TimeField label=\"Meeting start\" value={time} onValueChange={setTime} disabled />\n  )\n}",
    },
  },
} satisfies DocsStates
export const api = {
  TimeField: {
    label: ['Подпись поля.', 'Visible field label.'],
    description: ['Пояснение под полем.', 'Hint below the field.'],
    error: ['Сообщение об ошибке.', 'Validation message.'],
    id: ['Идентификатор группы.', 'Group ID.'],
    'aria-describedby': [
      'Идентификаторы дополнительных пояснений.',
      'Additional description IDs.',
    ],
    value: [
      'Время HH:mm или пустая строка. При отправке `Form` покажет ошибку формата. Неверные части останутся пустыми, остальные будут видны.',
      'Time in HH:mm format or an empty string. On submit, `Form` reports a format error. Invalid segments stay blank and valid ones remain visible.',
    ],
    onValueChange: [
      'Полное время или пустая строка после очистки обеих частей.',
      'Reports a complete time or an empty string after both segments are cleared.',
    ],
    onValueCommitted: [
      'Подтверждённое изменение.',
      'Reports committed changes.',
    ],
    locale: [
      'Язык и формат часов.',
      'Locale for the clock and default labels.',
    ],
    step: [
      'Шаг минут в списке и для стрелок, целое от 1 до 60.',
      'Minute step for the picker and arrows, an integer from 1 to 60.',
      '1',
    ],
    labels: [
      'Подписи hours, minutes, dayPeriod и chooseTime.',
      'Overrides for hours, minutes, dayPeriod and chooseTime.',
    ],
    readOnly: [
      'Только чтение с фокусом.',
      'Read only, still focusable.',
      'false',
    ],
    disabled: [
      'Отключить ввод и фокус.',
      'Disable editing and focus.',
      'false',
    ],
  },
} satisfies ApiSections
