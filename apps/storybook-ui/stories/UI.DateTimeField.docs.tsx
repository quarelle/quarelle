import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'DateTimeField позволяет ввести дату и время как одно значение с клавиатуры или выбрать их в общем поповере.',
    en: 'DateTimeField lets users enter one date and time by typing or using a shared picker.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Локаль определяет порядок дня и месяца и формат часов. Одно и то же начало встречи выглядит как 12.03.2026 14:30 или 03/12/2026 02:30 PM.',
    en: 'The locale sets the date order and hour cycle. The same meeting start appears as 12.03.2026 14:30 or 03/12/2026 02:30 PM.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { useState } from \'react\'\nimport { DateTimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>(\'2026-03-12T14:30\')\n  return (\n    <>\n      <DateTimeField\n        label="Начало встречи"\n        locale="ru-RU"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n      <DateTimeField\n        label="Начало встречи"\n        locale="en-US"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n    </>\n  )\n}'
        }
      />
    ),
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
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and confirmation' },
    description: {
      ru: 'Выберите день. Под календарём введите время или откройте список кнопкой с часами. Дата и время меняются вместе, а подтверждённое начало встречи остаётся прежним. Нажмите Enter в сегменте или выйдите из поля и поповера, чтобы подтвердить изменение. Escape закрывает по одной панели, начиная со списка времени. Когда календарь закрыт, Escape отменяет правку. При подтверждении поле передаёт только изменение, которое приложение приняло через `value`. Сброс формы возвращает текущее `value` без подтверждения. Если доступность ещё загружается, ответ не возобновит отменённую правку.',
      en: 'Pick a day. Enter the time below the calendar or open the list with the clock button. The committed meeting start stays unchanged until you press Enter in a segment or leave both the field and the picker. Escape closes one panel at a time, starting with the time list. With the calendar closed, Escape discards your edits. Only a change accepted through `value` is committed. A form reset restores the current `value` without committing. A late availability response cannot resume a discarded edit.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  const [saved, setSaved] = useState(start)\n  return (\n    <>\n      <DateTimeField\n        label=\"Начало встречи\"\n        locale=\"ru-RU\"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n        onValueCommitted={setSaved}\n      />\n      <output>{saved}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  const [saved, setSaved] = useState(start)\n  return (\n    <>\n      <DateTimeField\n        label=\"Meeting start\"\n        locale=\"en-US\"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n        onValueCommitted={setSaved}\n      />\n      <output>{saved}</output>\n    </>\n  )\n}",
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. Если дата не помещается, переходите между сегментами стрелками. Поле прокручивается к активному сегменту.',
      en: 'Long labels wrap above the field. Move between segments with the arrow keys. The focused segment scrolls into view.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <div style={{ width: 168 }}>\n      <DateTimeField\n        label=\"Дата и время первой встречи с клиентом\"\n        locale=\"ru-RU\"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n    </div>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <div style={{ width: 168 }}>\n      <DateTimeField\n        label=\"Date and time of the first client meeting\"\n        locale=\"en-US\"\n        value={start}\n        onValueChange={setStart}\n        step={15}\n      />\n    </div>\n  )\n}",
    },
  },
  dateTooltips: {
    title: { ru: 'Подсказки к датам', en: 'Date tooltips' },
    description: {
      ru: 'Наведите указатель на 11, 12 и 13 марта. У доступных дат можно узнать о свободном времени, у недоступных — о причине блокировки. Подсказка сама по себе не ограничивает выбор.',
      en: 'Hover over March 11, 12 and 13 to see available times and why a day is unavailable. A hint alone does not restrict selection.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Свободно после 14:00'\n        if (day.endsWith('-12')) return 'Свободно весь день'\n        if (day.endsWith('-13')) return 'Все часы заняты'\n        return null\n      }}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => {\n        if (day.endsWith('-11')) return 'Available after 2 PM'\n        if (day.endsWith('-12')) return 'Available all day'\n        if (day.endsWith('-13')) return 'Fully booked'\n        return null\n      }}\n    />\n  )\n}",
    },
  },
  empty: {
    title: { ru: 'Пустое поле и очистка', en: 'Empty field and clearing' },
    description: {
      ru: 'Начните с даты или времени. Поле ждёт заполнения обеих частей и не подставляет полночь. При выходе незавершённое значение остаётся в поле с ошибкой. Escape отменяет правку. Крестик очищает всё значение.',
      en: 'Start with either part. The field waits for both and never assumes midnight. Leaving an incomplete edit shows an error and keeps the entry. Press Escape to cancel. Clear removes both parts.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { DateTimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>(null)\n  return (\n    <DateTimeField\n      label="Начало встречи"\n      locale="ru-RU"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n    />\n  )\n}',
      en: 'import { useState } from \'react\'\nimport { DateTimeField } from \'@quarelle/ui\'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>(null)\n  return (\n    <DateTimeField\n      label="Meeting start"\n      locale="en-US"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n    />\n  )\n}',
    },
  },
  invalid: {
    title: { ru: 'Недоступное время', en: 'Unavailable times' },
    description: {
      ru: 'На 12 марта заняты все минуты с 13:00 до 13:59 и отдельно 14:15. Сравните их в списке и попробуйте ввести с клавиатуры. При смене дня поле сохраняет время и проверяет его заново. В 12-часовом формате AM или PM нельзя выбрать, если в этой половине дня нет доступных пунктов.',
      en: 'On March 12, 1:00–1:59 PM and 2:15 PM are booked. Check the list and try typing those times. Changing the day preserves the time and checks it again. In a 12-hour clock, AM or PM is disabled when it has no available options.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      isTimeDisabled={(day, time) =>\n        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')\n      }\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      isTimeDisabled={(day, time) =>\n        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')\n      }\n    />\n  )\n}",
    },
  },
  loading: {
    title: { ru: 'Проверка доступности', en: 'Checking availability' },
    description: {
      ru: 'Введите другой месяц и нажмите Enter до ответа. Пока загружается расписание, можно листать календарь. Поле подтвердит дату и время только после проверки. Приложение отвечает за актуальность ответа.',
      en: 'Enter a different month and press Enter before the response arrives. Month navigation stays available. The field checks the date and time before committing. The application must discard stale responses.',
    },
    example: {
      ru: "import { useEffect, useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    if (loaded === month) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loaded])\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n      isTimeDisabled={(day, time) =>\n        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')\n      }\n    />\n  )\n}",
      en: "import { useEffect, useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    if (loaded === month) return\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month, loaded])\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n      isTimeDisabled={(day, time) =>\n        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')\n      }\n    />\n  )\n}",
    },
  },
  pending: {
    title: { ru: 'Сохранение', en: 'Saving' },
    description: {
      ru: 'Пока приложение сохраняет начало встречи, поле показывает спиннер и блокирует повторные изменения.',
      en: 'While the meeting start is being saved, a spinner appears and the field blocks further edits.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      pending\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      pending\n    />\n  )\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read only' },
    description: {
      ru: 'Сегменты получают фокус. Изменить дату или открыть календарь нельзя.',
      en: 'Segments remain focusable. Editing and opening the calendar are disabled.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      readOnly\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      readOnly\n    />\n  )\n}",
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: {
      ru: 'Tab пропускает поле целиком, включая кнопку календаря.',
      en: 'Tab skips the entire field, including the calendar button.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Начало встречи\"\n      locale=\"ru-RU\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      disabled\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeField } from '@quarelle/ui'\n\nfunction Meeting() {\n  const [start, setStart] = useState<string | null>('2026-03-12T14:30')\n  return (\n    <DateTimeField\n      label=\"Meeting start\"\n      locale=\"en-US\"\n      value={start}\n      onValueChange={setStart}\n      step={15}\n      disabled\n    />\n  )\n}",
    },
  },
} satisfies DocsStates
export const api = {
  DateTimeField: {
    label: ['Подпись поля.', 'Field label.'],
    description: ['Пояснение под полем.', 'Hint below the field.'],
    error: ['Сообщение об ошибке.', 'Validation message.'],
    id: ['Идентификатор группы.', 'Group ID.'],
    'aria-describedby': [
      'Идентификаторы дополнительных пояснений.',
      'Additional description IDs.',
    ],
    value: [
      'Местная дата и время YYYY-MM-DDTHH:mm либо null. При отправке `Form` покажет ошибку формата. Неверные части останутся пустыми, остальные будут видны.',
      'Local YYYY-MM-DDTHH:mm or null. On submit, `Form` reports a format error. Invalid segments stay blank and valid ones remain visible.',
    ],
    onValueChange: [
      'Полная доступная дата со временем или очистка.',
      'Reports a complete available date and time or a clear.',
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
      'Часовой пояс IANA для календаря. Значение не переводится в UTC.',
      'IANA zone for the calendar. No conversion to UTC.',
    ],
    month: ['Видимый месяц YYYY-MM.', 'Visible month in YYYY-MM format.'],
    onMonthChange: [
      'Запрос месяца при вводе или перелистывании.',
      'Requests the month typed or visited.',
    ],
    isDateDisabled: [
      'Исключает дату из выбора и ввода.',
      'Excludes a date from selection and entry.',
    ],
    loading: ['Загрузка доступных дней.', 'Loading available days.', 'false'],
    pending: [
      'Сохранение даты и времени.',
      'Saving the date and time.',
      'false',
    ],
    disabled: ['Исключить из обхода Tab.', 'Skip keyboard focus.', 'false'],
    readOnly: [
      'Только чтение с фокусом.',
      'Read only, still focusable.',
      'false',
    ],
    step: [
      'Шаг минут для стрелок и списка от 1 до 60. Ввод с клавиатуры допускает другие минуты.',
      'Minute step for arrows and the list, 1 to 60. Other minutes can be typed.',
      '1',
    ],
    getDateTooltip: [
      'Подсказка к дате YYYY-MM-DD, скрыта при загрузке.',
      'Hint for a YYYY-MM-DD date, hidden while loading.',
    ],
    isTimeDisabled: [
      'Проверяет доступность времени HH:mm в день YYYY-MM-DD. Верните true для запрета.',
      'Return true to block a local HH:mm time on the given YYYY-MM-DD day.',
    ],
  },
} satisfies ApiSections
