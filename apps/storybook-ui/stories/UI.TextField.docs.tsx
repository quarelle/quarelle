import { textControlApi } from './__mocks__/textControlApi'
import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'

export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'TextField — поле для ввода и редактирования однострочного текста.',
    en: 'TextField lets users enter and edit a single line of text.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { TextField } from \'@quarelle/ui\'\n\n<TextField lang="ru" label="Имя профиля" />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  adornments: {
    title: { ru: 'Текст по краям поля', en: 'Prefix and suffix' },
    description: {
      ru: 'Покажите постоянные части адреса по краям. Пользователь редактирует только имя профиля. Кнопка очистки находится справа от окончания адреса. При копировании и отправке в форму попадает введённая часть.',
      en: 'Place fixed parts of the address on either side. Only the editable profile name is copied or submitted. The clear button follows the address suffix.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField lang="ru" label="Имя профиля" start="@" end=".team" clearable defaultValue="alex" />',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" start="@" end=".team" clearable defaultValue="alex" />',
    },
  },
  inputTypes: {
    title: { ru: 'Типы ввода', en: 'Input types' },
    description: {
      ru: 'Для почты и адреса сайта браузер проверяет формат. Телефон остаётся свободной строкой. Для индекса с ведущими нулями выберите цифровую клавиатуру через `inputMode`.',
      en: 'Browsers check email and URL syntax. Telephone input accepts free text. For postal codes with leading zeros, request a numeric keyboard with `inputMode`.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<>\n  <TextField lang="ru" label="Электронная почта" type="email" autoComplete="email" />\n  <TextField lang="ru" label="Сайт" type="url" />\n  <TextField lang="ru" label="Телефон" type="tel" />\n  <TextField lang="ru" label="Индекс" inputMode="numeric" />\n  <TextField lang="ru" label="Пароль" type="password" autoComplete="new-password" />\n</>',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<>\n  <TextField label="Email" type="email" autoComplete="email" />\n  <TextField label="Website" type="url" />\n  <TextField label="Phone" type="tel" />\n  <TextField label="Postal code" inputMode="numeric" />\n  <TextField label="Password" type="password" autoComplete="new-password" />\n</>',
    },
  },
  counter: {
    title: {
      ru: 'Счётчик и ограничение длины',
      en: 'Character count and limit',
    },
    description: {
      ru: 'Включайте счётчик, когда пользователю важно знать длину строки. При достижении лимита значение допустимо. Длина измеряется в единицах UTF-16, поэтому один эмодзи может занять несколько позиций.',
      en: 'Show the count when length matters. A value at the limit is valid. Length uses UTF-16 units, so one emoji can take several positions.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField lang="ru" label="Имя профиля" showCount maxLength={40} />',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" showCount maxLength={40} />',
    },
  },
  clearable: {
    title: { ru: 'Очистка', en: 'Clearing the field' },
    description: {
      ru: 'Кнопка очистки появляется при вводе и возвращает фокус в поле. До подтверждения Escape восстанавливает значение начала правки. Внутри Popover следующее нажатие закрывает панель.',
      en: 'The clear button appears for nonempty input and returns focus to the field. Before committing, press Escape to restore the value from the start of the edit. Press Escape again to close an enclosing Popover.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField lang="ru" label="Имя профиля" clearable defaultValue="Alex" />',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" clearable defaultValue="Alex" />',
    },
  },
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description: {
      ru: 'Для предварительного просмотра используйте `onValueChange`. Enter или выход из группы подтверждает изменённую допустимую строку один раз. Переход на кнопку очистки сохраняет правку.',
      en: 'Use `onValueChange` for a live preview. Enter or leaving the group commits a valid change once. Moving to the clear button keeps the edit open.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TextField } from '@quarelle/ui'\n\nfunction Profile() {\n  const [name, setName] = useState('Alex')\n  const [saved, setSaved] = useState(name)\n\n  return (\n    <>\n      <TextField lang=\"ru\" label=\"Имя профиля\"\n        value={name}\n        onValueChange={setName}\n        onValueCommitted={setSaved}\n      />\n      <output>Подтверждено · {saved}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { TextField } from '@quarelle/ui'\n\nfunction Profile() {\n  const [name, setName] = useState('Alex')\n  const [saved, setSaved] = useState(name)\n\n  return (\n    <>\n      <TextField label=\"Profile name\"\n        value={name}\n        onValueChange={setName}\n        onValueCommitted={setSaved}\n      />\n      <output>Committed · {saved}</output>\n    </>\n  )\n}",
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится слева от счётчика. Если строка обрезана, наведите указатель или перейдите к полю клавишей Tab. При редактировании подсказка скрывается. Для паролей она отключена.',
      en: 'Long labels wrap to the left of the counter. Hover or tab into a clipped field to read the full value. The tooltip hides during editing and never reveals passwords.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<div style={{ width: 200, maxWidth: \'100%\' }}>\n  <TextField lang="ru" label="Полное имя участника встречи" showCount maxLength={60} defaultValue="Марина Александровна Константинопольская" clearable />\n</div>',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<div style={{ width: 200, maxWidth: \'100%\' }}>\n  <TextField label="Full name of the meeting participant" showCount maxLength={60} defaultValue="Marina Alexandra Montgomery-Wellington" clearable />\n</div>',
    },
  },
  validation: {
    title: { ru: 'Проверка ввода', en: 'Validation' },
    description: {
      ru: 'Нажмите Enter в поле с неполным адресом. Ошибка появится под полем, а пояснение останется ниже. Завершите адрес, чтобы снять ошибку. Пустая строка допустима без `required`, даже если задана минимальная длина.',
      en: 'Press Enter with an incomplete address. The error appears above the persistent description. Complete the address to clear it. An optional field can stay empty even with a minimum length.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<>\n  <TextField lang="ru" label="Электронная почта" type="email" required description="На этот адрес придёт приглашение." />\n  <TextField lang="ru" label="Имя профиля" minLength={3} />\n</>',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<>\n  <TextField label="Email" type="email" required description="The invitation will be sent to this address." />\n  <TextField label="Profile name" minLength={3} />\n</>',
    },
  },
  form: {
    title: { ru: 'Отправка и сброс', en: 'Submit and reset' },
    description: {
      ru: 'Для отправки задайте `name`. Enter сохраняет действие формы. В неуправляемом поле `form.reset()` сразу возвращает `defaultValue` в данные формы. Для управляемого поля восстановите `value` в обработчике формы. Кнопка сброса отменяет правку без подтверждения. Если в `onReset` вызвать `preventDefault()`, введённое значение сохранится.',
      en: 'Set `name` to submit the value. Enter preserves form submission. For uncontrolled fields, `form.reset()` immediately restores `defaultValue` in form data. Restore controlled values in the form reset handler. Clicking Reset discards the edit without committing it. Calling `preventDefault()` in `onReset` keeps the edit.',
    },
    example: {
      ru: 'import { Form, TextField } from \'@quarelle/ui\'\n\n<Form>\n  <TextField lang="ru" label="Имя профиля" name="profile" defaultValue="Alex" required />\n  <TextField lang="ru" label="Электронная почта" type="email" name="email" required />\n  <button type="submit">Сохранить</button>\n  <button type="reset">Сбросить</button>\n</Form>',
      en: 'import { Form, TextField } from \'@quarelle/ui\'\n\n<Form>\n  <TextField label="Profile name" name="profile" defaultValue="Alex" required />\n  <TextField label="Email" type="email" name="email" required />\n  <button type="submit">Save</button>\n  <button type="reset">Reset</button>\n</Form>',
    },
  },
  invalid: {
    title: { ru: 'Ошибка приложения', en: 'Application error' },
    description: {
      ru: 'Приложение может запретить символы в имени профиля. Уберите `@` в примере. Пока передан `error`, поле блокирует подтверждение и отправку формы.',
      en: 'An application can restrict characters in profile names. Remove `@` in the example. An `error` blocks both commit and form submission until the application clears it.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TextField } from '@quarelle/ui'\n\nfunction Profile() {\n  const [name, setName] = useState('@Alex')\n  return (\n    <TextField lang=\"ru\" label=\"Имя профиля\"\n      value={name}\n      onValueChange={setName}\n      error={name.includes('@') ? 'Уберите @ из имени профиля.' : undefined}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TextField } from '@quarelle/ui'\n\nfunction Profile() {\n  const [name, setName] = useState('@Alex')\n  return (\n    <TextField label=\"Profile name\"\n      value={name}\n      onValueChange={setName}\n      error={name.includes('@') ? 'Remove @ from the profile name.' : undefined}\n    />\n  )\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только для чтения', en: 'Read only' },
    description: {
      ru: 'Значение можно выделить, скопировать и отправить вместе с формой. Поле доступно по Tab.',
      en: 'Users can tab to the field, select and copy its value, and submit it with the form.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField lang="ru" label="Имя профиля" name="profile" defaultValue="Alex" readOnly />',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" name="profile" defaultValue="Alex" readOnly />',
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description: {
      ru: 'Отключите поле, когда оно неприменимо. При обходе клавишей Tab и отправке формы браузер пропустит его.',
      en: 'Disable a field when it does not apply. The browser skips it during keyboard navigation and form submission.',
    },
    example: {
      ru: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField lang="ru" label="Имя профиля" name="profile" defaultValue="Alex" disabled />',
      en: 'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" name="profile" defaultValue="Alex" disabled />',
    },
  },
} satisfies DocsStates
export const api = {
  TextField: {
    ...textControlApi,
    type: ['Нативный тип строки.', 'Native input type.', 'text'],
    lang: [
      'Язык сообщений и очистки. Учитывается язык родителя.',
      'Language for errors and clearing. Inherits from ancestors.',
    ],
    onValueCommitted: [
      'Допустимое изменение по Enter или при выходе из группы.',
      'Valid change on Enter or leaving the group.',
    ],
    start: ['Содержимое перед вводом.', 'Content before the input.'],
    end: [
      'Содержимое между вводом и кнопкой очистки.',
      'Content after the input, before the clear button.',
    ],
    clearable: [
      'Кнопка очистки редактируемой строки.',
      'Clear button for editable text.',
      'false',
    ],
  },
} satisfies ApiSections
