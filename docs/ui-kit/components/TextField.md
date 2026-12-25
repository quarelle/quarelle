# TextField

## Использование

TextField — поле для ввода и редактирования однострочного текста.

```tsx
import { TextField } from '@quarelle/ui'

;<TextField lang="ru" label="Имя профиля" />
```

Для собственного расположения подписи и общих ошибок нескольких полей подойдут [Field и FieldError](Field.md). Для количества с шагом выберите [NumberField](NumberField.md).

## Композиция

### Текст по краям поля

Покажите постоянные части адреса по краям. Пользователь редактирует только имя профиля. Кнопка очистки находится справа от окончания адреса. При копировании и отправке в форму попадает введённая часть.

```tsx
import { TextField } from '@quarelle/ui'

;<TextField
  lang="ru"
  label="Имя профиля"
  start="@"
  end=".team"
  clearable
  defaultValue="alex"
/>
```

## Поведение

### Типы ввода

Для почты и адреса сайта браузер проверяет формат. Телефон остаётся свободной строкой. Для индекса с ведущими нулями выберите цифровую клавиатуру через `inputMode`.

```tsx
import { TextField } from '@quarelle/ui'

;<>
  <TextField
    lang="ru"
    label="Электронная почта"
    type="email"
    autoComplete="email"
  />
  <TextField lang="ru" label="Сайт" type="url" />
  <TextField lang="ru" label="Телефон" type="tel" />
  <TextField lang="ru" label="Индекс" inputMode="numeric" />
  <TextField
    lang="ru"
    label="Пароль"
    type="password"
    autoComplete="new-password"
  />
</>
```

### Счётчик и ограничение длины

Включайте счётчик, когда пользователю важно знать длину строки. При достижении лимита значение допустимо. Длина измеряется в единицах UTF-16, поэтому один эмодзи может занять несколько позиций.

```tsx
import { TextField } from '@quarelle/ui'

;<TextField lang="ru" label="Имя профиля" showCount maxLength={40} />
```

### Очистка

Кнопка очистки появляется при вводе и возвращает фокус в поле. До подтверждения Escape восстанавливает значение начала правки. Внутри Popover следующее нажатие закрывает панель.

```tsx
import { TextField } from '@quarelle/ui'

;<TextField lang="ru" label="Имя профиля" clearable defaultValue="Alex" />
```

### Ввод и подтверждение

Для предварительного просмотра используйте `onValueChange`. Enter или выход из группы подтверждает изменённую допустимую строку один раз. Переход на кнопку очистки сохраняет правку.

```tsx
import { useState } from 'react'
import { TextField } from '@quarelle/ui'

function Profile() {
  const [name, setName] = useState('Alex')
  const [saved, setSaved] = useState(name)

  return (
    <>
      <TextField
        lang="ru"
        label="Имя профиля"
        value={name}
        onValueChange={setName}
        onValueCommitted={setSaved}
      />
      <output>Подтверждено · {saved}</output>
    </>
  )
}
```

### Длинная подпись и значение

Длинная подпись переносится слева от счётчика. Если строка обрезана, наведите указатель или перейдите к полю клавишей Tab. При редактировании подсказка скрывается. Для паролей она отключена.

```tsx
import { TextField } from '@quarelle/ui'

;<div style={{ width: 200, maxWidth: '100%' }}>
  <TextField
    lang="ru"
    label="Полное имя участника встречи"
    showCount
    maxLength={60}
    defaultValue="Марина Александровна Константинопольская"
    clearable
  />
</div>
```

## Состояния

### Проверка ввода

Нажмите Enter в поле с неполным адресом. Ошибка появится под полем, а пояснение останется ниже. Завершите адрес, чтобы снять ошибку. Пустая строка допустима без `required`, даже если задана минимальная длина.

```tsx
import { TextField } from '@quarelle/ui'

;<>
  <TextField
    lang="ru"
    label="Электронная почта"
    type="email"
    required
    description="На этот адрес придёт приглашение."
  />
  <TextField lang="ru" label="Имя профиля" minLength={3} />
</>
```

### Отправка и сброс

Для отправки задайте `name`. Enter сохраняет действие формы. В неуправляемом поле `form.reset()` сразу возвращает `defaultValue` в данные формы. Для управляемого поля восстановите `value` в обработчике формы.

Кнопка сброса отменяет правку без подтверждения. Если в `onReset` вызвать `preventDefault()`, введённое значение сохранится.

```tsx
import { Form, TextField } from '@quarelle/ui'

;<Form>
  <TextField
    lang="ru"
    label="Имя профиля"
    name="profile"
    defaultValue="Alex"
    required
  />
  <TextField
    lang="ru"
    label="Электронная почта"
    type="email"
    name="email"
    required
  />
  <button type="submit">Сохранить</button>
  <button type="reset">Сбросить</button>
</Form>
```

### Ошибка приложения

Приложение может запретить символы в имени профиля. Уберите `@` в примере. Пока передан `error`, поле блокирует подтверждение и отправку формы.

```tsx
import { useState } from 'react'
import { TextField } from '@quarelle/ui'

function Profile() {
  const [name, setName] = useState('@Alex')
  return (
    <TextField
      lang="ru"
      label="Имя профиля"
      value={name}
      onValueChange={setName}
      error={name.includes('@') ? 'Уберите @ из имени профиля.' : undefined}
    />
  )
}
```

### Только для чтения

Значение можно выделить, скопировать и отправить вместе с формой. Поле доступно по Tab.

```tsx
import { TextField } from '@quarelle/ui'

;<TextField
  lang="ru"
  label="Имя профиля"
  name="profile"
  defaultValue="Alex"
  readOnly
/>
```

### Недоступное поле

Отключите поле, когда оно неприменимо. При обходе клавишей Tab и отправке формы браузер пропустит его.

```tsx
import { TextField } from '@quarelle/ui'

;<TextField
  lang="ru"
  label="Имя профиля"
  name="profile"
  defaultValue="Alex"
  disabled
/>
```

## Доступность

`ref` указывает на нативный `input`. Укажите видимую подпись через `label`. Поле связывает ввод с ошибкой, пояснением и счётчиком. Внешние идентификаторы можно добавить через `aria-describedby`. Для встроенных сообщений используется `lang` поля или ближайшего предка. Для серверного рендеринга задайте язык явно.

## API

[Свойства TextField и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/textfield/#props)

[TextFieldProps](../../../libs/ui/field/src/TextField.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.TextField.stories.tsx) · [Docs](../../../apps/storybook-ui/stories/UI.TextField.mdx) · [Text and number fields](../../handbook/text-and-number-fields.md)
