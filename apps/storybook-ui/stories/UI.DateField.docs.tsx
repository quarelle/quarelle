import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'DateField позволяет ввести дату с клавиатуры или выбрать день в календаре.',
    en: 'DateField lets users type a date or pick a day from a calendar.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Одна и та же дата отображается в порядке, принятом для выбранной локали. Значение остаётся строкой YYYY-MM-DD.',
    en: 'The same date follows the selected locale’s order. Its value stays in YYYY-MM-DD format.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { useState } from \'react\'\nimport { DateField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>(\'2026-03-12\')\n  return (\n    <>\n      <DateField label="Дата встречи" locale="ru-RU" value={date} onValueChange={setDate} />\n      <DateField label="Meeting date" locale="en-US" value={date} onValueChange={setDate} />\n    </>\n  )\n}'
        }
      />
    ),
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
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and confirmation' },
    description: {
      ru: 'Введите дату по частям или выберите день в календаре. Стрелки влево и вправо перемещают фокус, вверх и вниз меняют значение. Сравните дату в поле с подтверждённой. Enter в сегменте или выход из поля подтверждает изменение. Escape закрывает календарь и сохраняет правку. Когда календарь закрыт, Escape отменяет правку. При подтверждении поле передаёт только изменение, которое приложение приняло через `value`. Сброс формы возвращает текущее `value` без подтверждения. Если доступность ещё загружается, ответ не возобновит отменённую правку.',
      en: 'Type a date or pick a day. Left and Right move between segments. Up and Down adjust the focused segment. Compare the current date with the committed date. Press Enter in a segment or leave the field to commit. Escape closes the calendar and keeps your edits. With the calendar closed, Escape discards your edits. Only a change accepted through `value` is committed. A form reset restores the current `value` without committing. A late availability response cannot resume a discarded edit.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  const [saved, setSaved] = useState(date)\n  return (\n    <>\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      onValueCommitted={setSaved}\n    />\n    <output>{saved}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  const [saved, setSaved] = useState(date)\n  return (\n    <>\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      onValueCommitted={setSaved}\n    />\n    <output>{saved}</output>\n    </>\n  )\n}",
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. Если дата не помещается, переходите между сегментами стрелками. Поле прокручивается к активному сегменту.',
      en: 'Long labels wrap above the field. Move between segments with the arrow keys. The focused segment scrolls into view.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <div style={{ width: 126 }}>\n    <DateField\n      label=\"Дата первой встречи с клиентом\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n    />\n    </div>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <div style={{ width: 126 }}>\n    <DateField\n      label=\"Date of the first client meeting\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n    />\n    </div>\n  )\n}",
    },
  },
  dateTooltips: {
    title: { ru: 'Подсказки к датам', en: 'Date tooltips' },
    description: {
      ru: 'Откройте календарь. Наведите указатель на 11, 12 и 13 марта, чтобы узнать, когда можно назначить встречу. На доступных датах подсказка появляется и при переходе стрелками. У недоступной даты подсказка объясняет причину блокировки. Во время загрузки подсказки скрыты.',
      en: 'Open the calendar. Hover over March 11, 12 and 13 to check meeting availability. Arrow keys also reveal hints on focusable dates. A disabled day can explain why it is unavailable. Hints are hidden while loading.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Свободно после 14:00'\n        if (day.endsWith('-12')) return 'Свободно весь день'\n        if (day.endsWith('-13')) return 'Все часы заняты'\n        return null\n      }}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Available after 2 PM'\n        if (day.endsWith('-12')) return 'Available all day'\n        if (day.endsWith('-13')) return 'Fully booked'\n        return null\n      }}\n    />\n  )\n}",
    },
  },
  empty: {
    title: { ru: 'Пустое поле и очистка', en: 'Empty field and clearing' },
    description: {
      ru: 'Введите день, месяц и год в порядке, который задаёт локаль. Крестик очищает всю дату. Неполная дата остаётся в поле. Исправьте её или нажмите Escape для отмены.',
      en: 'Fill in the segments in locale order. The clear button removes the entire date. An incomplete date stays visible. Complete it or press Escape to cancel.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { DateField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>(null)\n  return (\n    <DateField\n      label="Дата встречи"\n      locale="ru-RU"\n      value={date}\n      onValueChange={setDate}\n    />\n  )\n}',
      en: 'import { useState } from \'react\'\nimport { DateField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>(null)\n  return (\n    <DateField\n      label="Meeting date"\n      locale="en-US"\n      value={date}\n      onValueChange={setDate}\n    />\n  )\n}',
    },
  },
  invalid: {
    title: { ru: 'Проверка даты', en: 'Date validation' },
    description: {
      ru: 'Поле проверяет существование даты и принимает годы с 1900 по 2100. Дополнительные правила задаёт приложение. Например, если встречи проходят по будням, выберите рабочий день, чтобы убрать ошибку.',
      en: 'The field checks calendar dates and supports years from 1900 through 2100. The application adds its own rules. For a weekday meeting, pick a weekday to clear the error.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-14')\n  const weekend = date && [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      error={weekend ? 'Выберите будний день.' : undefined}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-14')\n  const weekend = date && [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      error={weekend ? 'Choose a weekday.' : undefined}\n    />\n  )\n}",
    },
  },
  loading: {
    title: { ru: 'Доступность дат', en: 'Date availability' },
    description: {
      ru: 'Перелистните календарь или введите другой месяц. Пока приложение загружает доступные даты, в поле видна новая дата, а `value` сохраняет прежнее значение. Поле проверит дату перед подтверждением, даже если вы уже нажали Enter. В этом примере 13-е число каждого месяца недоступно.',
      en: 'Navigate to another month or enter it directly. While availability loads, the field shows the new date and `value` retains the previous date. The field checks the date before committing, even if you already pressed Enter. In this example the 13th of each month is unavailable.',
    },
    example: {
      ru: "import { useEffect, useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    if (loaded === month) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loaded])\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n    />\n  )\n}",
      en: "import { useEffect, useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    if (loaded === month) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loaded])\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n    />\n  )\n}",
    },
  },
  pending: {
    title: { ru: 'Сохранение', en: 'Saving' },
    description: {
      ru: 'Пока приложение сохраняет дату, поле показывает спиннер и блокирует повторные изменения.',
      en: 'While the application saves the date, a spinner appears and editing is blocked.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      pending\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      pending\n    />\n  )\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read only' },
    description: {
      ru: 'Сегменты получают фокус. Изменить дату или открыть календарь нельзя.',
      en: 'Segments remain focusable. Editing and opening the calendar are disabled.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      readOnly\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      readOnly\n    />\n  )\n}",
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: {
      ru: 'Tab пропускает поле целиком, включая кнопку календаря.',
      en: 'Tab skips the entire field, including the calendar button.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Дата встречи\"\n      locale=\"ru-RU\"\n      value={date}\n      onValueChange={setDate}\n      disabled\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [date, setDate] = useState<string | null>('2026-03-12')\n  return (\n    <DateField\n      label=\"Meeting date\"\n      locale=\"en-US\"\n      value={date}\n      onValueChange={setDate}\n      disabled\n    />\n  )\n}",
    },
  },
} satisfies DocsStates
export const api = {
  DateField: {
    label: ['Подпись поля.', 'Field label.'],
    description: ['Пояснение под полем.', 'Hint below the field.'],
    error: ['Сообщение об ошибке.', 'Validation message.'],
    id: ['Идентификатор группы.', 'Group ID.'],
    'aria-describedby': [
      'Идентификаторы дополнительных пояснений.',
      'Additional description IDs.',
    ],
    value: [
      'Дата YYYY-MM-DD либо null. При отправке `Form` покажет ошибку формата. Неверные части останутся пустыми, остальные будут видны.',
      'Date in YYYY-MM-DD format or null. On submit, `Form` reports a format error. Invalid segments stay blank and valid ones remain visible.',
    ],
    onValueChange: [
      'Изменение доступной даты или очистка.',
      'Reports an available date or a clear.',
    ],
    onValueCommitted: [
      'Подтверждённое изменение.',
      'Reports a committed change.',
    ],
    locale: [
      'Порядок сегментов, разделители и язык подписей.',
      'Segment order, separators and labels.',
    ],
    timeZone: [
      'Часовой пояс IANA для календаря.',
      'IANA time zone for the calendar.',
    ],
    month: ['Видимый месяц YYYY-MM.', 'Visible month in YYYY-MM format.'],
    onMonthChange: [
      'Запрос месяца при вводе или перелистывании.',
      'Requests the month typed or visited.',
    ],
    getDateTooltip: [
      'Подсказка для даты YYYY-MM-DD. Пустая строка, null или undefined скрывают её.',
      'Hint for a YYYY-MM-DD date. An empty string, null or undefined hides it.',
    ],
    isDateDisabled: [
      'Исключает дату из выбора и ввода.',
      'Excludes a date from selection and entry.',
    ],
    loading: ['Загрузка доступных дней.', 'Loading available days.', 'false'],
    pending: ['Сохранение даты.', 'Saving the date.', 'false'],
    disabled: ['Исключить из обхода Tab.', 'Skip keyboard focus.', 'false'],
    readOnly: [
      'Только чтение с фокусом.',
      'Read only, still focusable.',
      'false',
    ],
  },
} satisfies ApiSections
