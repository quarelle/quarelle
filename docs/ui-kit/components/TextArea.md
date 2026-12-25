# TextArea

## Использование

TextArea — поле для ввода и редактирования многострочного текста.

```tsx
import { TextArea } from '@quarelle/ui'

;<TextArea lang="ru" label="О себе" />
```

Для однострочного имени или адреса почты подойдёт [TextField](TextField.md).

## Поведение

### Высота поля

По умолчанию видны три строки. Задайте `rows` для постоянной высоты или `autoSize` для роста вместе с текстом. После `maxRows` появляется прокрутка. Введите несколько абзацев в любое поле и сравните высоту.

```tsx
import { TextArea } from '@quarelle/ui'

;<>
  <TextArea label="Три строки" rows={3} />
  <TextArea
    label="От трёх до восьми строк"
    autoSize={{ minRows: 3, maxRows: 8 }}
  />
</>
```

### Ввод и подтверждение

Enter начинает новую строку. Нажмите Tab, чтобы подтвердить правку и увидеть результат во втором поле. До выхода Escape возвращает исходный текст. Внутри Popover следующее нажатие закрывает панель. Действие Ctrl/Cmd+Enter задаёт приложение.

```tsx
import { useState } from 'react'
import { TextArea } from '@quarelle/ui'

function Bio() {
  const [saved, setSaved] = useState('Проектирую интерфейсы.')
  return (
    <>
      <TextArea
        lang="ru"
        label="О себе"
        defaultValue={saved}
        onValueCommitted={setSaved}
      />
      <TextArea label="Подтверждено" value={saved} readOnly />
    </>
  )
}
```

### Счётчик и ограничение длины

`showCount` показывает длину справа от подписи. `maxLength` ограничивает ввод независимо от счётчика. Перевод строки занимает одну единицу UTF-16, а эмодзи может занимать несколько.

```tsx
import { TextArea } from '@quarelle/ui'

;<TextArea lang="ru" label="О себе" showCount maxLength={60} />
```

### Длинная подпись и значение

Длинная подпись переносится слева от счётчика. Длинные строки переносятся по ширине поля. Прокрутите текст внутри поля, чтобы прочитать остальные абзацы.

```tsx
import { TextArea } from '@quarelle/ui'

;<div style={{ width: 200, maxWidth: '100%' }}>
  <TextArea
    lang="ru"
    label="Информация для других участников"
    showCount
    maxLength={240}
    defaultValue={
      'Проектирую интерфейсы.\nПомогаю командам создавать дизайн-системы.\nПишу о типографике.'
    }
  />
</div>
```

### Редактирование в поповере

Для ввода в форме с отправкой по `name` используйте TextArea. У TextAreaPopover значение хранит приложение. Вызов `requestSubmit()` сам по себе не закрывает редактор и не подтверждает правку.

Когда высота строки ограничена, TextAreaPopover показывает начало текста. Откройте поле, чтобы прочитать или изменить его целиком. Enter добавляет строку. Щелчок снаружи подтверждает изменение. Escape отменяет правку из поля или с панели. Если приложение заменило текст, отмена вернёт последнюю внешнюю версию. Смена `readOnly` или включение `disabled` закрывает редактор без подтверждения. Текущее значение остаётся у приложения.

```tsx
import { useState } from 'react'
import { TextArea, TextAreaPopover } from '@quarelle/ui'

function Bio({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial)
  const [saved, setSaved] = useState(initial)
  return (
    <>
      <TextAreaPopover
        label="Информация для других участников"
        value={value}
        onValueChange={setValue}
        onValueCommitted={setSaved}
        width={360}
        maxHeight={260}
        rows={6}
      />
      <TextArea label="Подтверждено" value={saved} readOnly />
    </>
  )
}
```

Укажите `width="trigger"` для ширины по кнопке. По умолчанию ширина панели 400 px, максимальная высота 320 px, в поле шесть строк. В режиме readOnly текст можно открыть и скопировать. У disabled панель не открывается. Для отправки формы передайте подтверждённое значение приложению.

## Состояния

### Отправка и сброс

Для отправки текста с переносами строк задайте `name`. В этом примере описание обязательно и должно содержать хотя бы пять символов. Сразу после `form.reset()` в `FormData` доступно исходное `defaultValue`. Если приложение управляет `value`, восстановите его в `onReset`.

Кнопка сброса отменяет правку без подтверждения. Если в `onReset` вызвать `preventDefault()`, введённое значение сохранится.

```tsx
import { Form, TextArea } from '@quarelle/ui'

;<Form>
  <TextArea
    lang="ru"
    label="О себе"
    name="bio"
    defaultValue="Проектирую интерфейсы."
    required
    minLength={5}
  />
  <button type="submit">Сохранить</button>
  <button type="reset">Сбросить</button>
</Form>
```

### Ошибка приложения

Если правила профиля запрещают ссылки, приложение может передать причину через `error`. Удалите ссылку из описания. Пока ошибка активна, поле блокирует подтверждение и отправку формы.

```tsx
import { useState } from 'react'
import { TextArea } from '@quarelle/ui'

function Bio() {
  const [bio, setBio] = useState('Проектирую интерфейсы. https://example.com')
  const error = /https?:\/\//i.test(bio)
    ? 'Уберите ссылку из описания.'
    : undefined

  return (
    <TextArea
      lang="ru"
      label="О себе"
      value={bio}
      onValueChange={setBio}
      error={error}
    />
  )
}
```

### Только для чтения

В режиме readOnly текст можно выделять и копировать. TextAreaPopover по-прежнему открывается по клику, Enter или пробелу. Нажмите Escape, чтобы закрыть его.

```tsx
import { TextArea, TextAreaPopover } from '@quarelle/ui'

const bio =
  'Проектирую интерфейсы.\nПомогаю командам создавать дизайн-системы.\nПишу о типографике.\nВ свободное время фотографирую город.'

;<>
  <TextArea label="О себе" value={bio} readOnly />
  <TextAreaPopover label="О себе в поповере" value={bio} readOnly />
</>
```

### Недоступное поле

Если описание неприменимо, отключите поле. Браузер пропустит его при обходе клавишей Tab и отправке формы.

```tsx
import { TextArea } from '@quarelle/ui'

;<TextArea
  lang="ru"
  label="О себе"
  defaultValue="Проектирую интерфейсы."
  disabled
/>
```

## Доступность

`ref` указывает на нативный `textarea`. Поле связывает ввод с видимой подписью, ошибкой, пояснением и счётчиком. Внешние идентификаторы пояснений передавайте через `aria-describedby`. Для встроенных сообщений используется `lang` поля или ближайшего предка. При серверном рендеринге задайте язык явно.

## API

[Свойства TextArea и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/textarea/#props)

[TextAreaPopoverProps](../../../libs/ui/field/src/text-area-popover/TextAreaPopover.tsx) · [Principles and tokens](../../handbook/principles-and-tokens.md) · [TextAreaProps](../../../libs/ui/field/src/text-area/TextArea.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.TextArea.stories.tsx) · [Docs](../../../apps/storybook-ui/stories/UI.TextArea.mdx) · [Text and number fields](../../handbook/text-and-number-fields.md)
