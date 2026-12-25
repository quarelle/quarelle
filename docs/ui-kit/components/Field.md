# Field и FieldError

## Использование

Поле ввода позволяет ввести или изменить однострочное значение.

```tsx
import { Field } from '@quarelle/ui'

;<Field aria-label="Количество" inputMode="numeric" placeholder="От 1 до 99" />
```

## Композиция

### Подпись

Подпись остаётся видимой после ввода. Нажмите на неё, чтобы перевести фокус в поле.

```tsx
import { useId } from 'react'
import { Field } from '@quarelle/ui'

function Quantity() {
  const id = useId()
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <label htmlFor={id}>Количество</label>
      <Field id={id} inputMode="numeric" placeholder="От 1 до 99" />
    </div>
  )
}
```

### Значок и подсказка

Добавление или удаление `start` и `end` сохраняет ввод, фокус и выделение. Для стилизации самого input передавайте `className` полю. Даже без дополнений у него есть обёртка, поэтому селектор `form > input` не подойдёт.

Поместите значок в начале поля, а короткую подсказку о допустимом диапазоне — у правого края. Для единицы рядом с числом используйте NumberField или DecimalField.

```tsx
import { Package } from 'lucide-react'
import { Field } from '@quarelle/ui'

;<Field
  aria-label="Количество"
  defaultValue="12"
  start={<Package size={16} aria-hidden />}
  end="От 1 до 99"
/>
```

### Действия в поле

Кнопки позволяют менять количество с шагом в одну единицу. Доступность каждой кнопки задавайте отдельно. Свойства `readOnly` и `disabled` действуют только на ввод, поэтому подсказку или копирование можно оставить доступными.

```tsx
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Field, IconButton } from '@quarelle/ui'

function Quantity() {
  const [value, setValue] = useState('12')
  const count = Number(value)
  const valid = /^[1-9]\d?$/.test(value)
  return (
    <Field
      aria-label="Количество"
      inputMode="numeric"
      value={value}
      onChange={event => setValue(event.currentTarget.value)}
      end={
        <>
          <IconButton
            label="Уменьшить количество"
            shape="square"
            size="compact"
            disabled={!valid || count <= 1}
            onClick={() => setValue(String(count - 1))}
          >
            <Minus />
          </IconButton>
          <IconButton
            label="Увеличить количество"
            shape="square"
            size="compact"
            disabled={!valid || count >= 99}
            onClick={() => setValue(String(count + 1))}
          >
            <Plus />
          </IconButton>
        </>
      }
    />
  )
}
```

## Поведение

### Управляемое значение

Если от введённого значения зависит другая часть формы, храните его в состоянии приложения. Для начального значения без синхронизации достаточно `defaultValue`.

```tsx
import { useState } from 'react'
import { Field } from '@quarelle/ui'

function Quantity() {
  const [value, setValue] = useState('12')
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <Field
        aria-label="Количество"
        inputMode="numeric"
        value={value}
        onChange={event => setValue(event.currentTarget.value)}
      />
      <output>Количество: {value}</output>
    </div>
  )
}
```

### Длинная подпись и значение

Разрешите внешней подписи переноситься над полем. Если значение обрезано, переведите фокус в поле и нажмите End или Home, чтобы перейти к концу или началу строки. Выделить и скопировать можно весь текст.

```tsx
import { useId } from 'react'
import { Field } from '@quarelle/ui'

function ReportName() {
  const id = useId()
  return (
    <div style={{ display: 'grid', maxWidth: 150, overflowWrap: 'anywhere' }}>
      <label htmlFor={id}>Название отчёта для публикации</label>
      <Field
        id={id}
        defaultValue="Сводный отчёт по поступлениям за первое полугодие"
      />
    </div>
  )
}
```

## Состояния

### Ошибка ввода

`invalid` выделяет поле и задаёт `aria-invalid`. Чтобы некорректное значение блокировало отправку `Form`, задайте ограничения HTML. Здесь `required` и `pattern` допускают целые числа от 1 до 99.

```tsx
import { useId, useState } from 'react'
import { Field, FieldError } from '@quarelle/ui'

function Quantity() {
  const id = useId()
  const [value, setValue] = useState('100')
  const invalid = !/^[1-9]\d?$/.test(value)

  return (
    <div style={{ display: 'grid', gap: 4, width: 224 }}>
      <Field
        aria-label="Количество"
        inputMode="numeric"
        value={value}
        onChange={event => setValue(event.currentTarget.value)}
        required
        pattern="[1-9][0-9]?"
        invalid={invalid}
        aria-describedby={invalid ? id : undefined}
      />
      {invalid && (
        <FieldError id={id} role="alert">
          Введите число от 1 до 99 без дробной части.
        </FieldError>
      )}
    </div>
  )
}
```

### Ошибка в одну строку

Когда высота строки ограничена, включите `compact`. Чтобы прочитать обрезанное сообщение целиком, наведите на него указатель, перейдите к нему клавишей Tab или удерживайте текст полсекунды. Esc закроет подсказку.

```tsx
import { useId, useState } from 'react'
import { Field, FieldError } from '@quarelle/ui'

function Quantity() {
  const id = useId()
  const [value, setValue] = useState('100')
  const invalid = !/^[1-9]\d?$/.test(value)

  return (
    <div style={{ display: 'grid', gap: 4, width: 224 }}>
      <Field
        aria-label="Количество"
        inputMode="numeric"
        value={value}
        onChange={event => setValue(event.currentTarget.value)}
        required
        pattern="[1-9][0-9]?"
        invalid={invalid}
        aria-describedby={invalid ? id : undefined}
      />
      {invalid && (
        <FieldError id={id} role="alert" compact>
          Введите число от 1 до 99 без дробной части.
        </FieldError>
      )}
    </div>
  )
}
```

### Только для чтения

По Tab поле получает фокус без каретки ввода. Значение можно выделить и скопировать, оно отправляется вместе с формой.

```tsx
import { Field } from '@quarelle/ui'

;<Field aria-label="Количество" name="quantity" defaultValue="12" readOnly />
```

### Недоступное поле

Если значение сейчас неприменимо, отключите поле. Tab пропустит его, а браузер исключит значение из отправки формы.

```tsx
import { Field } from '@quarelle/ui'

;<Field aria-label="Количество" name="quantity" defaultValue="12" disabled />
```

## Доступность

Дайте полю видимую подпись или доступное имя через `aria-label`. Свяжите сообщение с каждым ошибочным полем через `aria-describedby`. Если у поля есть постоянная подсказка, сохраните её ID в списке.

## API

[Свойства Field и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/field/#props)

[Общие правила полей ввода](../patterns/fields.md)

`start` и `end` принимают текст, значки и кнопки в порядке чтения. Для динамического содержимого передавайте свойство постоянно и меняйте его значение.

`Field` принимает свойства нативного input и передаёт ref полю. Задайте текст через `value` или `defaultValue`. Вложенный текст допустим только у `FieldError`. Для интеграции с другим контролом через `render` передайте элемент, который пробрасывает свойства и ref в input. Приложение управляет проверкой и передаёт `invalid`.

`FieldError` принимает свойства span и поддерживает `compact`. Для динамического сообщения задайте `role="alert"`.

## Реализация и проверки

[Компоненты](../../../libs/ui/field/src/control/Field.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.Field.stories.tsx) · [Проверки](../../../tools/storybook/stories/__tests__/visual/popup-kit.test.tsx) · [ADR 0271](../../decisions/0271-public-field.md) · [ADR 0272](../../decisions/0272-field-composition.md)
