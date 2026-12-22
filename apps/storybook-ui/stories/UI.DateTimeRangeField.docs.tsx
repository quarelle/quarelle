import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'DateTimeRangeField позволяет задать дату и время начала и окончания периода с точностью до минуты.',
    en: 'DateTimeRangeField lets users set the start and end of a period to the minute.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Локаль определяет порядок частей даты и формат времени для обеих границ.',
    en: 'The locale sets the date order and clock format for both endpoints.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}"
        }
      />
    ),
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
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and confirmation' },
    description: {
      ru: 'Подтвердите период клавишей Enter или выйдите из поля. Escape закрывает по одной панели, затем отменяет всю правку. Поле подтверждает только изменения, которые приложение приняло через `value`. Сброс формы возвращает текущее значение приложения и отменяет отложенное подтверждение.',
      en: 'Press Enter or leave the field to commit the range. Escape closes one panel at a time, then discards the edit. Only changes accepted through `value` are committed. A form reset restores the current `value` and cancels any deferred commit.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  const [saved, setSaved] = useState(range)\n  return (\n    <>\n      <DateTimeRangeField\n        label=\"Период бронирования\"\n        locale=\"ru-RU\"\n        value={range}\n        onValueChange={setRange}\n        onValueCommitted={setSaved}\n      />\n      <output>{saved.from} — {saved.to}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  const [saved, setSaved] = useState(range)\n  return (\n    <>\n      <DateTimeRangeField\n        label=\"Booking period\"\n        locale=\"en-US\"\n        value={range}\n        onValueChange={setRange}\n        onValueCommitted={setSaved}\n      />\n      <output>{saved.from} — {saved.to}</output>\n    </>\n  )\n}",
    },
  },
  openRange: {
    title: { ru: 'Открытый период', en: 'Open range' },
    description: {
      ru: 'При одной известной дате календарь дополняет период и упорядочивает дни. Если задано окончание 18 марта, выбор 12 марта даст 12–18 марта, а выбор 22 марта — 18–22 марта. Оба периода заканчиваются в 11:30. Время начала укажите отдельно. При ручном вводе поле сохраняет порядок дат.',
      en: 'With one date set, the calendar fills in the other date and orders the days. If the end is March 18, choosing March 12 gives March 12–18. Choosing March 22 gives March 18–22. Both ranges end at 11:30. Enter the start time separately. Typed dates keep their order.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: null, to: '2026-03-18T11:30' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n      allowOpenRange\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: null, to: '2026-03-18T11:30' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      allowOpenRange\n    />\n  )\n}",
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. В узком поле начало и окончание занимают две строки. Стрелки влево и вправо переводят фокус между частями периода.',
      en: 'Long labels wrap above the field. The endpoints wrap onto two lines in a narrow field. Left and Right move between segments.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <div style={{ width: 280 }}>\n      <DateTimeRangeField\n        label=\"Период бронирования переговорной комнаты для встречи\"\n        locale=\"ru-RU\"\n        value={range}\n        onValueChange={setRange}\n      />\n    </div>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <div style={{ width: 280 }}>\n      <DateTimeRangeField\n        label=\"Meeting room reservation period for the client meeting\"\n        locale=\"en-US\"\n        value={range}\n        onValueChange={setRange}\n      />\n    </div>\n  )\n}",
    },
  },
  dateTooltips: {
    title: { ru: 'Доступность дней', en: 'Day availability' },
    description: {
      ru: 'Наведите указатель на 13 марта. Зал занят, поэтому период с 12 по 14 марта тоже недоступен. Ограничение действует и при вводе с клавиатуры.',
      en: 'Hover over March 13. The room is booked, so March 12 through 14 is unavailable even when typed.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-10T14:30', to: '2026-03-12T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => day.endsWith('-13') ? 'Зал занят' : 'Зал свободен'}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-10T14:30', to: '2026-03-12T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      isDateDisabled={day => day.endsWith('-13')}\n      getDateTooltip={day => day.endsWith('-13') ? 'Room booked' : 'Room available'}\n    />\n  )\n}",
    },
  },
  empty: {
    title: { ru: 'Пустое поле', en: 'Empty field' },
    description: {
      ru: 'Даты и время можно вводить в любом порядке. Выбор дня оставляет время пустым. Очистка убирает обе границы.',
      en: 'Enter dates or times first. Picking a date leaves its time blank. Clear removes both endpoints.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { DateTimeRangeField, type DateTimeRange } from \'@quarelle/ui\'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: null, to: null })\n  return (\n    <DateTimeRangeField\n      label="Период бронирования"\n      locale="ru-RU"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}',
      en: 'import { useState } from \'react\'\nimport { DateTimeRangeField, type DateTimeRange } from \'@quarelle/ui\'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: null, to: null })\n  return (\n    <DateTimeRangeField\n      label="Booking period"\n      locale="en-US"\n      value={range}\n      onValueChange={setRange}\n    />\n  )\n}',
    },
  },
  invalid: {
    title: { ru: 'Ограничение периода', en: 'Range restrictions' },
    description: {
      ru: 'В этом примере бронирование ограничено одним месяцем. Исправьте окончание на 31 марта и откройте список времени окончания. Час с 17:00 до 17:59 недоступен только для окончания.',
      en: 'This booking must fit within one month. Set the end to March 31, then open the end time list. Only the end excludes 17:00 through 17:59.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-30T14:30', to: '2026-04-02T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n      isTimeDisabled={(_, time, { position }) => position === 'to' && time.startsWith('17:')} isRangeDisabled={({ from, to }) => from.slice(0, 7) !== to.slice(0, 7)}\n      error={range.from && range.to && range.from.slice(0, 7) !== range.to.slice(0, 7)\n        ? 'Выберите даты в одном месяце.' : undefined}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-30T14:30', to: '2026-04-02T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      isTimeDisabled={(_, time, { position }) => position === 'to' && time.startsWith('17:')} isRangeDisabled={({ from, to }) => from.slice(0, 7) !== to.slice(0, 7)}\n      error={range.from && range.to && range.from.slice(0, 7) !== range.to.slice(0, 7)\n        ? 'Choose dates within one month.' : undefined}\n    />\n  )\n}",
    },
  },
  loading: {
    title: { ru: 'Загрузка календаря', en: 'Calendar loading' },
    description: {
      ru: 'Перелистните месяц. Пока приложение загружает доступные дни, календарь можно листать. Выбор и подтверждение введённых дат ждут ответа.',
      en: 'Change months. Navigation stays available while the application loads dates. Selection and confirmation wait for availability.',
    },
    example: {
      ru: "import { useEffect, useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-10T14:30', to: '2026-03-12T18:00' })\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month])\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n    />\n  )\n}",
      en: "import { useEffect, useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-10T14:30', to: '2026-03-12T18:00' })\n  const [month, setMonth] = useState('2026-03')\n  const [loaded, setLoaded] = useState(month)\n  useEffect(() => {\n    const timer = setTimeout(() => setLoaded(month), 1500)\n    return () => clearTimeout(timer)\n  }, [month])\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      month={month}\n      onMonthChange={setMonth}\n      loading={month !== loaded}\n      isDateDisabled={day => day.endsWith('-13')}\n    />\n  )\n}",
    },
  },
  pending: {
    title: { ru: 'Проверка бронирования', en: 'Checking a booking' },
    description: {
      ru: 'После подтверждения приложение проверяет весь период на сервере. На время запроса поле блокирует изменения. Если зал уже заняли, передайте сообщение через error и снимите pending.',
      en: 'After commit the application checks the whole period on the server. Editing is locked during the request. If the room has been booked, pass an error and clear pending.',
    },
    example: {
      ru: "import { useState, useEffect } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({\n    from: '2026-03-12T14:30',\n    to: '2026-03-16T18:00',\n  })\n  const [request, setRequest] = useState<DateTimeRange | null>(null)\n  const [rejected, setRejected] = useState<DateTimeRange | null>(null)\n  useEffect(() => {\n    if (!request) return\n    const timer = setTimeout(() => {\n      setRejected(\n        request.from &&\n          request.to &&\n          request.from.slice(0, 10) <= '2026-03-17' &&\n          request.to.slice(0, 10) >= '2026-03-17'\n          ? request\n          : null,\n      )\n      setRequest(null)\n    }, 1500)\n    return () => clearTimeout(timer)\n  }, [request])\n  return (\n    <DateTimeRangeField\n      label={'Период бронирования'}\n      locale={'ru-RU'}\n      description={'Измените дату окончания на 17 марта и нажмите Enter.'}\n      value={range}\n      onValueChange={setRange}\n      onValueCommitted={setRequest}\n      pending={!!request}\n      error={\n        !request &&\n        rejected &&\n        rejected.from === range.from &&\n        rejected.to === range.to\n          ? 'На 17 марта зал уже забронирован.'\n          : undefined\n      }\n    />\n  )\n}",
      en: "import { useState, useEffect } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({\n    from: '2026-03-12T14:30',\n    to: '2026-03-16T18:00',\n  })\n  const [request, setRequest] = useState<DateTimeRange | null>(null)\n  const [rejected, setRejected] = useState<DateTimeRange | null>(null)\n  useEffect(() => {\n    if (!request) return\n    const timer = setTimeout(() => {\n      setRejected(\n        request.from &&\n          request.to &&\n          request.from.slice(0, 10) <= '2026-03-17' &&\n          request.to.slice(0, 10) >= '2026-03-17'\n          ? request\n          : null,\n      )\n      setRequest(null)\n    }, 1500)\n    return () => clearTimeout(timer)\n  }, [request])\n  return (\n    <DateTimeRangeField\n      label={'Booking period'}\n      locale={'en-US'}\n      description={'Set the end date to March 17 and press Enter.'}\n      value={range}\n      onValueChange={setRange}\n      onValueCommitted={setRequest}\n      pending={!!request}\n      error={\n        !request &&\n        rejected &&\n        rejected.from === range.from &&\n        rejected.to === range.to\n          ? 'The room is already booked for March 17.'\n          : undefined\n      }\n    />\n  )\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только для чтения', en: 'Read only' },
    description: {
      ru: 'Сохранённые даты можно просмотреть по Tab. Изменить их или открыть календарь нельзя.',
      en: 'Tab through the saved dates without editing them or opening the calendar.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n      readOnly\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      readOnly\n    />\n  )\n}",
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description: {
      ru: 'Если бронирование недоступно, исключите поле из обхода клавишей Tab.',
      en: 'Skip the field in the tab order when booking is unavailable.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Период бронирования\"\n      locale=\"ru-RU\"\n      value={range}\n      onValueChange={setRange}\n      disabled\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'\n\nfunction Booking() {\n  const [range, setRange] = useState<DateTimeRange>({ from: '2026-03-12T14:30', to: '2026-03-16T18:00' })\n  return (\n    <DateTimeRangeField\n      label=\"Booking period\"\n      locale=\"en-US\"\n      value={range}\n      onValueChange={setRange}\n      disabled\n    />\n  )\n}",
    },
  },
} satisfies DocsStates
export const api = {
  DateTimeRangeField: {
    label: ['Подпись поля.', 'Field label.'],
    description: ['Пояснение под полем.', 'Hint below the field.'],
    error: ['Сообщение об ошибке.', 'Validation message.'],
    id: ['Идентификатор группы.', 'Group ID.'],
    'aria-describedby': [
      'Идентификаторы дополнительных пояснений.',
      'Additional description IDs.',
    ],

    value: [
      'Границы from и to в YYYY-MM-DDTHH:mm. Пустая граница равна null. Form блокирует отправку неверных значений и сохраняет корректные сегменты.',
      'Inclusive from and to in YYYY-MM-DDTHH:mm. Empty endpoints are null. Form rejects malformed values and preserves valid segments.',
    ],
    allowOpenRange: [
      'Разрешить одну заполненную границу.',
      'Allow either endpoint to be empty.',
      'false',
    ],
    step: [
      'Шаг минут для стрелок и списка от 1 до 60.',
      'Minute step for arrows and lists from 1 to 60.',
      '1',
    ],
    isTimeDisabled: [
      'Проверяет день, время HH:mm и контекст. position указывает from или to, range содержит заполненные границы.',
      'Checks the day, HH:mm and context. position identifies from or to and range contains completed endpoints.',
    ],
    isRangeDisabled: [
      'Запретить весь период по двум заполненным границам.',
      'Reject a complete range.',
    ],
    onValueChange: [
      'Допустимый период или очистка.',
      'A valid period or clear.',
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
      'Исключает дату из выбора и ввода. При смене расписания передайте новую функцию или обновите данные через loading.',
      'Excludes a date from selection and entry. Pass a new function or use a loading cycle when availability changes.',
    ],
    loading: ['Загрузка доступных дней.', 'Loading available days.', 'false'],
    pending: [
      'Проверка или сохранение периода.',
      'Checking or saving the period.',
      'false',
    ],
    disabled: ['Исключить из обхода Tab.', 'Skip keyboard focus.', 'false'],
    readOnly: [
      'Только чтение с фокусом.',
      'Read only, still focusable.',
      'false',
    ],
  },
} satisfies ApiSections
