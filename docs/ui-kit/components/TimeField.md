# TimeField

## Использование

TimeField позволяет ввести часы и минуты с клавиатуры или выбрать время из списка.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <TimeField label="Начало встречи" value={time} onValueChange={setTime} />
  )
}
```

## Варианты

Формат зависит от `locale`. Одно и то же значение `18:45` отображается как 06:45 PM или 18:45. В приложении время всегда записано в формате `HH:mm`.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <>
      <TimeField
        label="Начало встречи"
        value={time}
        onValueChange={setTime}
        locale="en-US"
      />
      <TimeField
        label="Начало встречи"
        value={time}
        onValueChange={setTime}
        locale="ru-RU"
      />
    </>
  )
}
```

## Поведение

### Часы и минуты

Выберите сегмент и введите цифры. Стрелки влево и вправо перемещают фокус, вверх и вниз меняют значение. Кнопка с часами открывает список.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <TimeField
      label="Начало встречи"
      value={time}
      onValueChange={setTime}
      locale="ru-RU"
    />
  )
}
```

### Шаг минут

При `step={15}` стрелки и список предлагают минуты с интервалом в четверть часа. С клавиатуры можно ввести любое число минут от 00 до 59.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <TimeField
      label="Начало встречи"
      value={time}
      onValueChange={setTime}
      step={15}
    />
  )
}
```

### Ввод и подтверждение

Измените время стрелками и сравните две строки под полем. `onValueChange` передаёт время, когда заполнены обе части. Enter в сегменте или выход из поля и списка вызывает `onValueCommitted` один раз для изменённого времени. Escape закрывает список и сохраняет введённое время. Когда список закрыт, Escape отменяет правку.

При подтверждении поле передаёт только изменение, которое приложение приняло через `value`. Сброс формы возвращает текущее `value` без подтверждения. При отправке `Form` покажет ошибку формата. Неверные части останутся пустыми, остальные будут видны.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  const [saved, setSaved] = useState(time)
  return (
    <>
      <TimeField
        label="Начало встречи"
        value={time}
        onValueChange={setTime}
        onValueCommitted={setSaved}
      />
      <output>{saved}</output>
    </>
  )
}
```

### Длинная подпись и значение

Длинная подпись переносится над полем. В 12-часовом формате оставьте место для AM или PM и кнопки выбора.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <div style={{ width: 156 }}>
      <TimeField
        label="Время начала встречи с клиентом"
        value={time}
        onValueChange={setTime}
        locale="en-US"
      />
    </div>
  )
}
```

## Состояния

### Пустое значение

Введите часы и минуты. Backspace или Delete очищает выбранный сегмент. Если очистить только часы или минуты, поле сохранит вторую часть, а приложение получит новое время после заполнения обеих частей. Если время введено частично, Enter или выход из поля покажет ошибку. Escape вернёт исходное время. Очистите обе части, чтобы удалить время.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('')
  return (
    <TimeField label="Начало встречи" value={time} onValueChange={setTime} />
  )
}
```

### Ошибка

Если встреча начинается до открытия переговорной, передайте сообщение через `error`. Исправьте время на 09:00 или позже.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('08:30')
  return (
    <TimeField
      label="Начало встречи"
      value={time}
      onValueChange={setTime}
      error={time && time < '09:00' ? 'Выберите 09:00 или позже.' : undefined}
    />
  )
}
```

### Только чтение

При `readOnly` сегменты доступны по Tab. Время нельзя изменить, список не открывается.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <TimeField
      label="Начало встречи"
      value={time}
      onValueChange={setTime}
      readOnly
    />
  )
}
```

### Недоступное поле

При `disabled` клавиша Tab пропускает всё поле вместе с кнопкой выбора.

```tsx
import { useState } from 'react'
import { TimeField } from '@quarelle/ui'

function Meeting() {
  const [time, setTime] = useState('18:45')
  return (
    <TimeField
      label="Начало встречи"
      value={time}
      onValueChange={setTime}
      disabled
    />
  )
}
```

## API

| Свойство           | Назначение                                                 |
| ------------------ | ---------------------------------------------------------- |
| `label`            | Подпись поля.                                              |
| `description`      | Пояснение под полем.                                       |
| `error`            | Сообщение об ошибке.                                       |
| `id`               | Идентификатор группы.                                      |
| `aria-describedby` | Идентификаторы дополнительных пояснений.                   |
| `value`            | Время HH:mm или пустая строка.                             |
| `onValueChange`    | Полное время или пустая строка после очистки обеих частей. |
| `onValueCommitted` | Подтверждённое изменение.                                  |
| `locale`           | Язык и формат часов.                                       |
| `step`             | Шаг минут в списке и для стрелок, целое от 1 до 60.        |
| `labels`           | Подписи hours, minutes, dayPeriod и chooseTime.            |
| `readOnly`         | Только чтение с фокусом.                                   |
| `disabled`         | Отключить ввод и фокус.                                    |

[Истории](../../../apps/storybook-ui/stories/UI.TimeField.stories.tsx) · [Решение](../../decisions/0316-public-time-field.md)
