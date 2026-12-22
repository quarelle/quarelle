# Calendar

## Использование

Calendar позволяет выбрать день или диапазон дат на сетке месяца.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>('2026-03-12')
  return (
    <Calendar mode="single" locale="ru-RU" value={day} onValueChange={setDay} />
  )
}
```

## Варианты

В режиме `single` значение — дата в формате `YYYY-MM-DD` или `null`. В режиме `range` оно содержит две границы, `from` и `to`. Используйте даты с 1900 по 2100 год. Несуществующая дата останется без выделения. В диапазоне корректная граница сохранится.

```tsx
import { useState } from 'react'
import { Calendar, type CalendarRange } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>('2026-03-12')
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-09',
    to: '2026-03-17',
  })
  return (
    <>
      <Calendar
        mode="single"
        locale="ru-RU"
        value={day}
        onValueChange={setDay}
      />
      <Calendar
        mode="range"
        locale="ru-RU"
        value={range}
        onValueChange={setRange}
      />
    </>
  )
}
```

## Поведение

### Границы диапазона

В пустом календаре первое нажатие задаёт начало, второе завершает диапазон. Чтобы продлить выделенный интервал, выберите более позднюю дату. Можно перейти в другой месяц.

```tsx
import { useState } from 'react'
import { Calendar, type CalendarRange } from '@quarelle/ui'

function Meeting() {
  const [range, setRange] = useState<CalendarRange>({
    from: '2026-03-09',
    to: '2026-03-17',
  })
  return (
    <Calendar
      mode="range"
      locale="ru-RU"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

### Видимый месяц

`month` и `onMonthChange` управляют просмотром независимо от выбора. Передайте месяц в формате `YYYY-MM`. При ошибке останется последний допустимый месяц. При первом показе календарь откроет месяц выбранной даты или текущий месяц. `timeZone` задаёт часовой пояс для дат и границ календаря.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>('2026-03-12')
  const [month, setMonth] = useState('2026-03')
  return (
    <Calendar
      mode="single"
      locale="ru-RU"
      value={day}
      onValueChange={setDay}
      month={month}
      onMonthChange={setMonth}
      timeZone="Pacific/Kiritimati"
    />
  )
}
```

### Язык и начало недели

Названия месяцев и дней недели, формат дат и начало недели зависят от региона `locale`. Например, `fr-FR` показывает французские названия и начинает неделю с понедельника. Календарь использует `Intl` и григорианские даты. Для команд доступны русский и английский языки. Другие переводы задайте через `UiLocaleProvider.messages`. Если название месяца не помещается рядом с годом, календарь сокращает его в заголовке. Откройте список, чтобы увидеть полные названия.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting({ locale }: { locale: string }) {
  const [day, setDay] = useState<string | null>('2026-09-15')
  return (
    <Calendar
      mode="single"
      locale={locale}
      value={day}
      onValueChange={setDay}
    />
  )
}
```

### Обязательный выбор

По умолчанию повторное нажатие на выбранный день снимает выбор. В режиме `single` задайте `required`, чтобы сохранить дату до выбора другой.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>('2026-03-12')
  return (
    <Calendar
      mode="single"
      locale="ru-RU"
      value={day}
      onValueChange={setDay}
      required
    />
  )
}
```

### Подсказки к датам

Наведите указатель на 11, 12 и 13 марта, чтобы узнать, когда можно назначить встречу. На доступных датах подсказка появляется и при переходе стрелками. У недоступной даты подсказка объясняет причину блокировки. Во время загрузки подсказки скрыты.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <Calendar
      mode="single"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
      isDateDisabled={day => day.endsWith('-13')}
      getDateTooltip={day => {
        if (day.endsWith('-11')) return 'Свободно после 14:00'
        if (day.endsWith('-12')) return 'Свободно весь день'
        if (day.endsWith('-13')) return 'Все часы заняты'
        return null
      }}
    />
  )
}
```

## Состояния

### Сегодня и клавиатурный фокус

Без выбранной даты календарь открывает текущий месяц. Сегодняшний день подчёркнут. Переведите фокус на день клавишей Tab, перемещайтесь стрелками и нажмите Enter для выбора.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>(null)
  return (
    <Calendar mode="single" locale="ru-RU" value={day} onValueChange={setDay} />
  )
}
```

### Недоступные даты

`isDateDisabled` определяет, какие дни нельзя выбрать. Для диапазона подготовьте данные обо всех днях между границами, включая другие месяцы. Функция вызывается синхронно, поэтому используйте быстрый поиск по загруженным данным. Если в диапазон попадает недоступная дата, последнее нажатие начинает новый диапазон.

```tsx
import { useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>('2026-03-12')
  return (
    <Calendar
      mode="single"
      locale="ru-RU"
      value={day}
      onValueChange={setDay}
      isDateDisabled={date => ['06', '13', '20', '27'].includes(date.slice(-2))}
    />
  )
}
```

### Загрузка доступных дат

При `loading` можно листать месяцы, выбор дат временно недоступен. Если день под фокусом стал недоступен, фокус перейдёт на ближайший свободный день. При равном расстоянии приоритет у следующего дня. Если свободных дней нет, фокус перейдёт на выбор месяца. Чтобы проверить переход, нажмите Page Down на 12 марта. После загрузки фокус окажется на 11 апреля.

```tsx
import { useEffect, useState } from 'react'
import { Calendar } from '@quarelle/ui'

function Meeting() {
  const [day, setDay] = useState<string | null>('2026-03-12')
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState(month)
  const loading = month !== loaded
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month, loading])
  return (
    <Calendar
      mode="single"
      locale="ru-RU"
      value={day}
      onValueChange={setDay}
      month={month}
      onMonthChange={setMonth}
      loading={loading}
      isDateDisabled={date =>
        date.startsWith(loaded) &&
        (date === '2026-04-12' ||
          ['06', '13', '20', '27'].includes(date.slice(-2)))
      }
    />
  )
}
```

## API

| Свойство         | Назначение                                                                       |
| ---------------- | -------------------------------------------------------------------------------- |
| `mode`           | Один день или диапазон.                                                          |
| `value`          | Дата либо объект с границами from и to. Для отсутствующей даты используйте null. |
| `onValueChange`  | Получает новое значение в выбранном режиме.                                      |
| `locale`         | Регион BCP 47 для дат и начала недели, например fr-FR.                           |
| `timeZone`       | Часовой пояс IANA. По умолчанию локальный.                                       |
| `month`          | Отображаемый месяц YYYY-MM.                                                      |
| `onMonthChange`  | Получает запрошенный месяц YYYY-MM.                                              |
| `getDateTooltip` | Подсказка для даты YYYY-MM-DD. Пустая строка, null или undefined скрывают её.    |
| `isDateDisabled` | Возвращает true для недоступных дат YYYY-MM-DD.                                  |
| `loading`        | Запретить выбор до получения доступных дат.                                      |
| `required`       | Запретить снятие выбора в режиме single.                                         |

[Истории](../../../apps/storybook-ui/stories/UI.Calendar.stories.tsx) · [Решение](../../decisions/0317-public-calendar.md) · [Границы и фокус](../../decisions/0368-calendar-date-adapter.md)
