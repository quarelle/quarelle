# PhoneField

## Использование

PhoneField — поле для ввода телефонного номера с выбором страны.

```tsx
import { PhoneField } from '@quarelle/ui'

;<PhoneField
  lang="ru"
  label="Телефон"
  defaultCountry="GB"
  defaultValue="02079460958"
/>
```

Для произвольной строки с телефонной клавиатурой подходит [TextField](TextField.md) с type="tel".

## Поведение

### Выбор страны

Введите код вручную или найдите страну по названию, коду или двум буквам ISO. Флаг показывает текущий выбор. Для общего кода +1 по умолчанию виден флаг США. При вводе +1 416 он меняется на канадский. Ручной выбор сохраняется, пока он совместим с номером. Один плюс и общий сервисный код +1 800 без ручного выбора показывают глобус.

```tsx
import { PhoneField } from '@quarelle/ui'

;<PhoneField lang="ru" label="Телефон" />
```

### Вставка номера

Номер с плюсом заменяет текущий номер целиком. Чтобы поменять только код, выделите его и вставьте новый. Пробелы, скобки и дефисы допустимы. Если вставить два номера с плюсом или текст с добавочным номером, поле сохранит прежнее значение и заблокирует отправку. Исправьте номер или нажмите Escape, чтобы снять ошибку и оставить прежний номер.

```tsx
import { PhoneField } from '@quarelle/ui'

;<PhoneField
  lang="ru"
  label="Телефон"
  defaultCountry="GB"
  defaultValue="02079460958"
/>
```

### Ввод и подтверждение

`onValueChange` передаёт цифры с возможным плюсом и текущую страну. Если задаёте `value`, синхронно верните принятый номер в поле. Enter или выход из группы подтверждает изменённый номер допустимой длины в формате E.164. Переход к выбору страны оставляет правку открытой. Escape закрывает список, повторное нажатие восстанавливает номер и страну.

```tsx
import { useState } from 'react'
import { PhoneField } from '@quarelle/ui'

export function ContactPhone() {
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState('')
  return (
    <>
      <PhoneField
        lang="ru"
        label="Телефон"
        value={draft}
        onValueChange={setDraft}
        onValueCommitted={setSaved}
      />
      <output>Подтверждено {saved}</output>
    </>
  )
}
```

### Очистка

Кнопка очистки возвращает фокус в поле. Подтверждение пустого необязательного поля передаёт пустую строку. Чтобы убрать кнопку, задайте `clearable={false}`.

```tsx
import { PhoneField } from '@quarelle/ui'

;<PhoneField lang="ru" label="Телефон" defaultValue="+442079460958" clearable />
```

### Длинная подпись и значение

Длинная подпись переносится над полем. В узком поле перемещайте каретку клавишами Home и End. Строка прокручивается, а выбор страны и очистка остаются доступны.

```tsx
import { PhoneField } from '@quarelle/ui'

;<div style={{ width: 160 }}>
  <PhoneField
    lang="ru"
    label="Телефон для подтверждения записи"
    defaultValue="+442079460958"
  />
</div>
```

## Состояния

### Отправка и сброс

`name` добавляет в форму одно значение, например +442079460958. Неполный номер или пустое обязательное поле блокируют отправку. Сброс восстанавливает `defaultValue` и `defaultCountry`. Управляемое значение меняйте в `onReset`. Допустимая длина не гарантирует, что номер существует.

Кнопка сброса отменяет правку без подтверждения. Если в `onReset` вызвать `preventDefault()`, введённое значение сохранится.

```tsx
import { Form, Button, PhoneField } from '@quarelle/ui'

;<Form>
  <PhoneField
    lang="ru"
    label="Телефон"
    name="phone"
    defaultValue="+442079460958"
    required
  />
  <Button type="submit">Сохранить</Button>
  <Button type="reset" variant="ghost">
    Сбросить
  </Button>
</Form>
```

### Ошибка

Поле проверяет код и длину номера при подтверждении или отправке формы. Ошибка исчезает сразу после исправления. При новом вводе поле снова ждёт подтверждения. Если приложение отклоняет номер, передайте причину в `error` и снимите ошибку после исправления.

```tsx
import { useState } from 'react'
import { PhoneField } from '@quarelle/ui'

export function ContactPhone() {
  const taken = '+442079460958'
  const [value, setValue] = useState(taken)
  return (
    <PhoneField
      lang="ru"
      label="Телефон"
      value={value}
      onValueChange={setValue}
      error={
        value === taken ? 'Номер уже привязан к другому профилю' : undefined
      }
    />
  )
}
```

### Только чтение

Номер можно выделить и скопировать. Страну и цифры изменить нельзя. Значение с `name` отправляется вместе с формой.

```tsx
import { PhoneField } from '@quarelle/ui'

;<PhoneField
  lang="ru"
  label="Телефон"
  name="phone"
  defaultValue="+442079460958"
  readOnly
/>
```

### Недоступное поле

Поле пропускается при переходе клавишей Tab и не отправляется вместе с формой.

```tsx
import { PhoneField } from '@quarelle/ui'

;<PhoneField
  lang="ru"
  label="Телефон"
  name="phone"
  defaultValue="+442079460958"
  disabled
/>
```

## Оформление флагов

Цвет контура в кнопке и списке задаёт `--qrl-comp-phone-flag-border-color`. По умолчанию он берётся из общей настройки миниатюр `--qrl-sys-thumbnail-border`. Скругление задаёт `--qrl-comp-phone-flag-radius`.

## Доступность

`ref` указывает на нативный `input` типа tel. Выбор страны доступен с клавиатуры. Введите название, телефонный код или ISO-код и подтвердите выбор клавишей Enter. Флаг сопровождается доступным именем. Для серверного рендеринга задавайте `lang` явно.

## API

[Свойства PhoneField и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/phonefield/#props)

[PhoneFieldProps](../../../libs/ui/field/src/phone/PhoneField.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.PhoneField.stories.tsx) · [Docs](../../../apps/storybook-ui/stories/UI.PhoneField.mdx) · [Text and number fields](../../handbook/text-and-number-fields.md)
