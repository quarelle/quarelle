# DateTimeField

## Использование

DateTimeField позволяет ввести дату и время как одно значение с клавиатуры или выбрать их в общем поповере.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
    />
  )
}
```

## Варианты

Локаль определяет порядок дня и месяца и формат часов. Одно и то же начало встречи выглядит как 12.03.2026 14:30 или 03/12/2026 02:30 PM.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <>
      <DateTimeField
        label="Начало встречи"
        locale="ru-RU"
        value={start}
        onValueChange={setStart}
        step={15}
      />
      <DateTimeField
        label="Начало встречи"
        locale="en-US"
        value={start}
        onValueChange={setStart}
        step={15}
      />
    </>
  )
}
```

## Поведение

### Ввод и подтверждение

Выберите день. Под календарём введите время или откройте список кнопкой с часами. Дата и время меняются вместе, а подтверждённое начало встречи остаётся прежним. Нажмите Enter в сегменте или выйдите из поля и поповера, чтобы подтвердить изменение. Escape закрывает по одной панели, начиная со списка времени. Когда календарь закрыт, Escape отменяет правку.

При подтверждении поле передаёт только изменение, которое приложение приняло через `value`. Сброс формы возвращает текущее `value` без подтверждения. Если доступность ещё загружается, ответ не возобновит отменённую правку. При отправке `Form` покажет ошибку формата. Неверные части останутся пустыми, остальные будут видны.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  const [saved, setSaved] = useState(start)
  return (
    <>
      <DateTimeField
        label="Начало встречи"
        locale="ru-RU"
        value={start}
        onValueChange={setStart}
        step={15}
        onValueCommitted={setSaved}
      />
      <output>{saved}</output>
    </>
  )
}
```

### Длинная подпись и значение

Длинная подпись переносится над полем. Если дата не помещается, переходите между сегментами стрелками. Поле прокручивается к активному сегменту.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <div style={{ width: 168 }}>
      <DateTimeField
        label="Дата и время первой встречи с клиентом"
        locale="ru-RU"
        value={start}
        onValueChange={setStart}
        step={15}
      />
    </div>
  )
}
```

### Подсказки к датам

Наведите указатель на 11, 12 и 13 марта. У доступных дат можно узнать о свободном времени, у недоступных — о причине блокировки. Подсказка сама по себе не ограничивает выбор.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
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

### Пустое поле и очистка

Начните с даты или времени. Поле ждёт заполнения обеих частей и не подставляет полночь. При выходе незавершённое значение остаётся в поле с ошибкой. Escape отменяет правку. Крестик очищает всё значение.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>(null)
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
    />
  )
}
```

### Недоступное время

На 12 марта заняты все минуты с 13:00 до 13:59 и отдельно 14:15. Сравните их в списке и попробуйте ввести с клавиатуры. При смене дня поле сохраняет время и проверяет его заново. В 12-часовом формате AM или PM нельзя выбрать, если в этой половине дня нет доступных пунктов.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
      isTimeDisabled={(day, time) =>
        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')
      }
    />
  )
}
```

### Проверка доступности

Введите другой месяц и нажмите Enter до ответа. Пока загружается расписание, можно листать календарь. Поле подтвердит дату и время только после проверки. Приложение отвечает за актуальность ответа.

```tsx
import { useEffect, useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState(month)
  useEffect(() => {
    if (loaded === month) return
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month, loaded])
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
      month={month}
      onMonthChange={setMonth}
      loading={month !== loaded}
      isDateDisabled={day => day.endsWith('-13')}
      isTimeDisabled={(day, time) =>
        day.endsWith('-12') && (time.startsWith('13:') || time === '14:15')
      }
    />
  )
}
```

### Сохранение

Пока приложение сохраняет начало встречи, поле показывает спиннер и блокирует повторные изменения.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
      pending
    />
  )
}
```

### Только чтение

Сегменты получают фокус. Изменить дату или открыть календарь нельзя.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
      readOnly
    />
  )
}
```

### Недоступное поле

Tab пропускает поле целиком, включая кнопку календаря.

```tsx
import { useState } from 'react'
import { DateTimeField } from '@quarelle/ui'

function Meeting() {
  const [start, setStart] = useState<string | null>('2026-03-12T14:30')
  return (
    <DateTimeField
      label="Начало встречи"
      locale="ru-RU"
      value={start}
      onValueChange={setStart}
      step={15}
      disabled
    />
  )
}
```

## API

| Свойство           | Назначение                                                                            |
| ------------------ | ------------------------------------------------------------------------------------- |
| `label`            | Подпись поля.                                                                         |
| `description`      | Пояснение под полем.                                                                  |
| `error`            | Сообщение об ошибке.                                                                  |
| `id`               | Идентификатор группы.                                                                 |
| `aria-describedby` | Идентификаторы дополнительных пояснений.                                              |
| `value`            | Местная дата и время YYYY-MM-DDTHH:mm либо null.                                      |
| `onValueChange`    | Полная доступная дата со временем или очистка.                                        |
| `onValueCommitted` | Подтверждённое изменение.                                                             |
| `locale`           | Порядок сегментов, разделители и язык подписей.                                       |
| `timeZone`         | Часовой пояс IANA для календаря. Значение не переводится в UTC.                       |
| `month`            | Видимый месяц YYYY-MM.                                                                |
| `onMonthChange`    | Запрос месяца при вводе или перелистывании.                                           |
| `isDateDisabled`   | Исключает дату из выбора и ввода.                                                     |
| `loading`          | Загрузка доступных дней.                                                              |
| `pending`          | Сохранение даты и времени.                                                            |
| `disabled`         | Исключить из обхода Tab.                                                              |
| `readOnly`         | Только чтение с фокусом.                                                              |
| `step`             | Шаг минут для стрелок и списка от 1 до 60. Ввод с клавиатуры допускает другие минуты. |
| `getDateTooltip`   | Подсказка к дате YYYY-MM-DD, скрыта при загрузке.                                     |
| `isTimeDisabled`   | Проверяет доступность времени HH:mm в день YYYY-MM-DD. Верните true для запрета.      |

[Истории](../../../apps/storybook-ui/stories/UI.DateTimeField.stories.tsx) · [Решение](../../decisions/0320-date-time-field.md)
