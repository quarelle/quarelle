# DateTimeRangeField

## Использование

DateTimeRangeField позволяет задать дату и время начала и окончания периода с точностью до минуты.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

## Варианты

Локаль определяет порядок частей даты и формат времени для обеих границ.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="en-US"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

## Ввод и подтверждение

Подтвердите период клавишей Enter или выйдите из поля. Escape закрывает по одной панели, затем отменяет всю правку. Поле подтверждает только изменения, которые приложение приняло через `value`. Сброс формы возвращает текущее значение приложения и отменяет отложенное подтверждение.

При отправке `Form` проверяет формат обеих границ. Некорректная строка не считается открытой границей. Поле сохраняет правильные части значения. Если в один день окончание раньше начала, фокус переходит на часы, минуты или обозначение AM/PM окончания. При изменении расписания передайте новую функцию `isDateDisabled` или обновите данные через цикл `loading`.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  const [saved, setSaved] = useState(range)
  return (
    <>
      <DateTimeRangeField
        label="Период бронирования"
        locale="ru-RU"
        value={range}
        onValueChange={setRange}
        onValueCommitted={setSaved}
      />
      <output>
        {saved.from} — {saved.to}
      </output>
    </>
  )
}
```

## Открытый период

При одной известной дате календарь дополняет период и упорядочивает дни. Если задано окончание 18 марта, выбор 12 марта даст 12–18 марта, а выбор 22 марта — 18–22 марта. Оба периода заканчиваются в 11:30. Время начала укажите отдельно. При ручном вводе поле сохраняет порядок дат.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: null,
    to: '2026-03-18T11:30',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
      allowOpenRange
    />
  )
}
```

## Длинная подпись и значение

Длинная подпись переносится над полем. В узком поле начало и окончание занимают две строки. Стрелки влево и вправо переводят фокус между частями периода.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  return (
    <div style={{ width: 280 }}>
      <DateTimeRangeField
        label="Период бронирования переговорной комнаты для встречи"
        locale="ru-RU"
        value={range}
        onValueChange={setRange}
      />
    </div>
  )
}
```

## Доступность дней

Наведите указатель на 13 марта. Зал занят, поэтому период с 12 по 14 марта тоже недоступен. Ограничение действует и при вводе с клавиатуры.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-10T14:30',
    to: '2026-03-12T18:00',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
      isDateDisabled={day => day.endsWith('-13')}
      getDateTooltip={day =>
        day.endsWith('-13') ? 'Зал занят' : 'Зал свободен'
      }
    />
  )
}
```

## Пустое поле

Даты и время можно вводить в любом порядке. Выбор дня оставляет время пустым. Очистка убирает обе границы.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({ from: null, to: null })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

## Ограничение периода

В этом примере бронирование ограничено одним месяцем. Исправьте окончание на 31 марта и откройте список времени окончания. Час с 17:00 до 17:59 недоступен только для окончания.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-30T14:30',
    to: '2026-04-02T18:00',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
      isTimeDisabled={(_, time, { position }) =>
        position === 'to' && time.startsWith('17:')
      }
      isRangeDisabled={({ from, to }) => from.slice(0, 7) !== to.slice(0, 7)}
      error={
        range.from &&
        range.to &&
        range.from.slice(0, 7) !== range.to.slice(0, 7)
          ? 'Выберите даты в одном месяце.'
          : undefined
      }
    />
  )
}
```

## Загрузка календаря

Перелистните месяц. Пока приложение загружает доступные дни, календарь можно листать. Выбор и подтверждение введённых дат ждут ответа.

```tsx
import { useEffect, useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-10T14:30',
    to: '2026-03-12T18:00',
  })
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState(month)
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month])
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
      month={month}
      onMonthChange={setMonth}
      loading={month !== loaded}
      isDateDisabled={day => day.endsWith('-13')}
    />
  )
}
```

## Проверка бронирования

После подтверждения приложение проверяет весь период на сервере. На время запроса поле блокирует изменения. Если зал уже заняли, передайте сообщение через error и снимите pending.

```tsx
import { useState, useEffect } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  const [request, setRequest] = useState<DateTimeRange | null>(null)
  const [rejected, setRejected] = useState<DateTimeRange | null>(null)
  useEffect(() => {
    if (!request) return
    const timer = setTimeout(() => {
      setRejected(
        request.from &&
          request.to &&
          request.from.slice(0, 10) <= '2026-03-17' &&
          request.to.slice(0, 10) >= '2026-03-17'
          ? request
          : null,
      )
      setRequest(null)
    }, 1500)
    return () => clearTimeout(timer)
  }, [request])
  return (
    <DateTimeRangeField
      label={'Период бронирования'}
      locale={'ru-RU'}
      description={'Измените дату окончания на 17 марта и нажмите Enter.'}
      value={range}
      onValueChange={setRange}
      onValueCommitted={setRequest}
      pending={!!request}
      error={
        !request &&
        rejected &&
        rejected.from === range.from &&
        rejected.to === range.to
          ? 'На 17 марта зал уже забронирован.'
          : undefined
      }
    />
  )
}
```

## Только для чтения

Сохранённые даты можно просмотреть по Tab. Изменить их или открыть календарь нельзя.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
      readOnly
    />
  )
}
```

## Недоступное поле

Если бронирование недоступно, исключите поле из обхода клавишей Tab.

```tsx
import { useState } from 'react'
import { DateTimeRangeField, type DateTimeRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<DateTimeRange>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  return (
    <DateTimeRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
      disabled
    />
  )
}
```

## API

[Свойства DateTimeRangeField и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/datetimerangefield/#props)

`step` задаёт шаг минут списка и стрелок. `isDateDisabled` проверяет дни периода, `isTimeDisabled(day, time, { position, range })` — время начала или окончания, `isRangeDisabled` — весь период. При `loading` календарь ждёт доступность месяца. После `onValueCommitted` приложение может блокировать повторную правку через `pending`.

Приложение хранит DateTimeRange. Пустое значение — `{ from: null, to: null }`. Обе даты локальные, без преобразования в UTC. Для одного момента используйте [DateTimeField](DateTimeField.md). Для периода без времени — [DateRangeField](DateRangeField.md). Для календаря без поля — [Calendar](Calendar.md).

[Истории и API](../../../apps/storybook-ui/stories/UI.DateTimeRangeField.stories.tsx) · [Решение](../../decisions/0322-date-time-range-field.md)
