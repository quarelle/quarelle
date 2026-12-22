# DateField

## Использование

DateField позволяет ввести дату с клавиатуры или выбрать день в календаре.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
    />
  )
}
```

## Варианты

Одна и та же дата отображается в порядке, принятом для выбранной локали. Значение остаётся строкой YYYY-MM-DD.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <>
      <DateField
        label="Дата встречи"
        locale="ru-RU"
        value={date}
        onValueChange={setDate}
      />
      <DateField
        label="Meeting date"
        locale="en-US"
        value={date}
        onValueChange={setDate}
      />
    </>
  )
}
```

## Поведение

### Ввод и подтверждение

Введите дату по частям или выберите день в календаре. Стрелки влево и вправо перемещают фокус, вверх и вниз меняют значение. Сравните дату в поле с подтверждённой. Enter в сегменте или выход из поля подтверждает изменение. Escape закрывает календарь и сохраняет правку. Когда календарь закрыт, Escape отменяет правку.

При подтверждении поле передаёт только изменение, которое приложение приняло через `value`. Сброс формы возвращает текущее `value` без подтверждения. Если доступность ещё загружается, ответ не возобновит отменённую правку. При отправке `Form` покажет ошибку формата. Неверные части останутся пустыми, остальные будут видны.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  const [saved, setSaved] = useState(date)
  return (
    <>
      <DateField
        label="Дата встречи"
        locale="ru-RU"
        value={date}
        onValueChange={setDate}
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
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <div style={{ width: 126 }}>
      <DateField
        label="Дата первой встречи с клиентом"
        locale="ru-RU"
        value={date}
        onValueChange={setDate}
      />
    </div>
  )
}
```

### Подсказки к датам

Откройте календарь. Наведите указатель на 11, 12 и 13 марта, чтобы узнать, когда можно назначить встречу. На доступных датах подсказка появляется и при переходе стрелками. У недоступной даты подсказка объясняет причину блокировки. Во время загрузки подсказки скрыты.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <DateField
      label="Дата встречи"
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

### Пустое поле и очистка

Введите день, месяц и год в порядке, который задаёт локаль. Крестик очищает всю дату. Неполная дата остаётся в поле. Исправьте её или нажмите Escape для отмены.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>(null)
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
    />
  )
}
```

### Проверка даты

Поле проверяет существование даты и принимает годы с 1900 по 2100. Дополнительные правила задаёт приложение. Например, если встречи проходят по будням, выберите рабочий день, чтобы убрать ошибку.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-14')
  const weekend =
    date && [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
      error={weekend ? 'Выберите будний день.' : undefined}
    />
  )
}
```

### Доступность дат

Перелистните календарь или введите другой месяц. Пока приложение загружает доступные даты, в поле видна новая дата, а `value` сохраняет прежнее значение. Поле проверит дату перед подтверждением, даже если вы уже нажали Enter. В этом примере 13-е число каждого месяца недоступно.

```tsx
import { useEffect, useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState(month)
  useEffect(() => {
    if (loaded === month) return
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month, loaded])
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
      month={month}
      onMonthChange={setMonth}
      loading={month !== loaded}
      isDateDisabled={day => day.endsWith('-13')}
    />
  )
}
```

### Сохранение

Пока приложение сохраняет дату, поле показывает спиннер и блокирует повторные изменения.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
      pending
    />
  )
}
```

### Только чтение

Сегменты получают фокус. Изменить дату или открыть календарь нельзя.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
      readOnly
    />
  )
}
```

### Недоступное поле

Tab пропускает поле целиком, включая кнопку календаря.

```tsx
import { useState } from 'react'
import { DateField } from '@quarelle/ui'

function Meeting() {
  const [date, setDate] = useState<string | null>('2026-03-12')
  return (
    <DateField
      label="Дата встречи"
      locale="ru-RU"
      value={date}
      onValueChange={setDate}
      disabled
    />
  )
}
```

## API

| Свойство           | Назначение                                                                    |
| ------------------ | ----------------------------------------------------------------------------- |
| `label`            | Подпись поля.                                                                 |
| `description`      | Пояснение под полем.                                                          |
| `error`            | Сообщение об ошибке.                                                          |
| `id`               | Идентификатор группы.                                                         |
| `aria-describedby` | Идентификаторы дополнительных пояснений.                                      |
| `value`            | Дата YYYY-MM-DD либо null.                                                    |
| `onValueChange`    | Изменение доступной даты или очистка.                                         |
| `onValueCommitted` | Подтверждённое изменение.                                                     |
| `locale`           | Порядок сегментов, разделители и язык подписей.                               |
| `timeZone`         | Часовой пояс IANA для календаря.                                              |
| `month`            | Видимый месяц YYYY-MM.                                                        |
| `onMonthChange`    | Запрос месяца при вводе или перелистывании.                                   |
| `getDateTooltip`   | Подсказка для даты YYYY-MM-DD. Пустая строка, null или undefined скрывают её. |
| `isDateDisabled`   | Исключает дату из выбора и ввода.                                             |
| `loading`          | Загрузка доступных дней.                                                      |
| `pending`          | Сохранение даты.                                                              |
| `disabled`         | Исключить из обхода Tab.                                                      |
| `readOnly`         | Только чтение с фокусом.                                                      |

[Истории](../../../apps/storybook-ui/stories/UI.DateField.stories.tsx) · [Решение](../../decisions/0318-date-field.md)
