# DateRangeField

## Использование

DateRangeField позволяет ввести начало и конец периода или выбрать обе даты в одном календаре.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  return (
    <DateRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

## Варианты

Порядок дня, месяца и года зависит от локали. Обе границы входят в период.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  return (
    <DateRangeField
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

При отправке `Form` проверяет формат обеих границ. Некорректная строка не считается открытой границей. Поле сохраняет правильные части значения. При изменении расписания передайте новую функцию `isDateDisabled` или обновите данные через цикл `loading`.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  const [saved, setSaved] = useState(range)
  return (
    <>
      <DateRangeField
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

При одной известной дате календарь дополняет период и упорядочивает дни. Если задано окончание 18 марта, выбор 12 марта даст 12–18 марта, а выбор 22 марта — 18–22 марта. При ручном вводе поле сохраняет порядок дат.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: null,
    to: '2026-03-18',
  })
  return (
    <DateRangeField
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

Длинная подпись переносится над полем. Стрелки влево и вправо перемещают фокус между частями обеих дат. Поле прокручивается к активной части.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  return (
    <div style={{ width: 160 }}>
      <DateRangeField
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
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-10',
    to: '2026-03-12',
  })
  return (
    <DateRangeField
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

Выберите первый день, затем последний. По умолчанию одну дату подтвердить нельзя. Кнопка очистки убирает обе даты.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({ from: null, to: null })
  return (
    <DateRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

## Ограничение периода

Для бронирования в пределах месяца проверьте обе даты вместе. Исправьте окончание на 31 марта. При выходе ошибочный период остаётся в поле. Исправьте его или нажмите Escape для отмены.

```tsx
import { useState } from 'react'
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-30',
    to: '2026-04-02',
  })
  return (
    <DateRangeField
      label="Период бронирования"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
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
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-10',
    to: '2026-03-12',
  })
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState(month)
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month])
  return (
    <DateRangeField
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
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  const [request, setRequest] = useState<CalendarRange | null>(null)
  const [rejected, setRejected] = useState<CalendarRange | null>(null)
  useEffect(() => {
    if (!request) return
    const timer = setTimeout(() => {
      setRejected(
        request.from &&
          request.to &&
          request.from <= '2026-03-17' &&
          request.to >= '2026-03-17'
          ? request
          : null,
      )
      setRequest(null)
    }, 1500)
    return () => clearTimeout(timer)
  }, [request])
  return (
    <DateRangeField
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
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  return (
    <DateRangeField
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
import { DateRangeField, type CalendarRange } from '@quarelle/ui'

function Booking() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-12',
    to: '2026-03-16',
  })
  return (
    <DateRangeField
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

[Свойства DateRangeField и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/daterangefield/#props)

Приложение хранит CalendarRange. Пустое значение — `{ from: null, to: null }`. Обе даты локальные, без преобразования в UTC. Для одного дня используйте [DateField](DateField.md). Для календаря без поля — [Calendar](Calendar.md).

[Истории и API](../../../apps/storybook-ui/stories/UI.DateRangeField.stories.tsx) · [Решение](../../decisions/0321-date-range-field.md)
