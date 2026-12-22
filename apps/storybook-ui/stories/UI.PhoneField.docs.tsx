import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'
import { textControlApi as field } from './__mocks__/textControlApi'

export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'PhoneField — поле для ввода телефонного номера с выбором страны.',
    en: 'PhoneField lets users enter a phone number and choose its country.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField lang="ru" label="Телефон" defaultCountry="GB" defaultValue="02079460958" />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" defaultCountry="GB" defaultValue="02079460958" />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  country: {
    title: { ru: 'Выбор страны', en: 'Choosing a country' },
    description: {
      ru: 'Введите код вручную или найдите страну по названию, коду или двум буквам ISO. Флаг показывает текущий выбор. Для общего кода +1 по умолчанию виден флаг США. При вводе +1 416 он меняется на канадский. Ручной выбор сохраняется, пока он совместим с номером. Один плюс и общий сервисный код +1 800 без ручного выбора показывают глобус.',
      en: 'Type the calling code or search by name, calling code or two-letter ISO code. The flag shows the current selection. The shared code +1 defaults to the US and +1 416 switches to Canada. A manual selection stays while compatible with the number. A lone plus and shared services such as +1 800 show a globe without a manual selection.',
    },
    example: {
      ru: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField lang="ru" label="Телефон" />',
      en: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" />',
    },
  },
  paste: {
    title: { ru: 'Вставка номера', en: 'Pasting a number' },
    description: {
      ru: 'Номер с плюсом заменяет текущий номер целиком. Чтобы поменять только код, выделите его и вставьте новый. Пробелы, скобки и дефисы допустимы. Если вставить два номера с плюсом или текст с добавочным номером, поле сохранит прежнее значение и заблокирует отправку. Исправьте номер или нажмите Escape, чтобы снять ошибку и оставить прежний номер.',
      en: 'Pasting an international number replaces the entire value. Select the calling code to paste a replacement code alone. Spaces, parentheses and hyphens are accepted. Two international numbers or text with an extension keep the previous value and block submission. Correct the number or press Escape to dismiss the error and keep the previous number.',
    },
    example: {
      ru: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField lang="ru" label="Телефон" defaultCountry="GB" defaultValue="02079460958" />',
      en: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" defaultCountry="GB" defaultValue="02079460958" />',
    },
  },
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description: {
      ru: '`onValueChange` передаёт цифры с возможным плюсом и текущую страну. Если задаёте `value`, синхронно верните принятый номер в поле. Enter или выход из группы подтверждает изменённый номер допустимой длины в формате E.164. Переход к выбору страны оставляет правку открытой. Escape закрывает список, повторное нажатие восстанавливает номер и страну.',
      en: '`onValueChange` reports digits with an optional leading plus and the current country. When controlling `value`, synchronously pass the accepted number back to the field. Enter or leaving the group commits a changed number of a possible length in E.164 format. Opening the country list keeps the edit active. Escape closes the list and a second press restores the number and country.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { PhoneField } from '@quarelle/ui'\n\nexport function ContactPhone() {\n  const [draft, setDraft] = useState('')\n  const [saved, setSaved] = useState('')\n  return (\n    <>\n      <PhoneField lang=\"ru\" label=\"Телефон\" value={draft} onValueChange={setDraft} onValueCommitted={setSaved} />\n      <output>Подтверждено {saved}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { PhoneField } from '@quarelle/ui'\n\nexport function ContactPhone() {\n  const [draft, setDraft] = useState('')\n  const [saved, setSaved] = useState('')\n  return (\n    <>\n      <PhoneField label=\"Phone\" value={draft} onValueChange={setDraft} onValueCommitted={setSaved} />\n      <output>Committed: {saved}</output>\n    </>\n  )\n}",
    },
  },
  clear: {
    title: { ru: 'Очистка', en: 'Clearing' },
    description: {
      ru: 'Кнопка очистки возвращает фокус в поле. Подтверждение пустого необязательного поля передаёт пустую строку. Чтобы убрать кнопку, задайте `clearable={false}`.',
      en: 'Clearing returns focus to the input. Committing an empty optional field reports an empty string. Set `clearable={false}` to hide the clear action.',
    },
    example: {
      ru: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField lang="ru" label="Телефон" defaultValue="+442079460958" clearable />',
      en: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" defaultValue="+442079460958" clearable />',
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. В узком поле перемещайте каретку клавишами Home и End. Строка прокручивается, а выбор страны и очистка остаются доступны.',
      en: 'Long labels wrap above the field. Use Home and End to move through a number in a narrow field. The text scrolls while the country selector and clear action remain available.',
    },
    example: {
      ru: 'import { PhoneField } from \'@quarelle/ui\'\n\n<div style={{ width: 160 }}>\n  <PhoneField lang="ru" label="Телефон для подтверждения записи" defaultValue="+442079460958" />\n</div>',
      en: 'import { PhoneField } from \'@quarelle/ui\'\n\n<div style={{ width: 160 }}>\n  <PhoneField label="Phone number for booking confirmation" defaultValue="+442079460958" />\n</div>',
    },
  },
  form: {
    title: { ru: 'Отправка и сброс', en: 'Submission and reset' },
    description: {
      ru: '`name` добавляет в форму одно значение, например +442079460958. Неполный номер или пустое обязательное поле блокируют отправку. Сброс восстанавливает `defaultValue` и `defaultCountry`. Управляемое значение меняйте в `onReset`. Допустимая длина не гарантирует, что номер существует. Кнопка сброса отменяет правку без подтверждения. Если в `onReset` вызвать `preventDefault()`, введённое значение сохранится.',
      en: '`name` adds a single value such as +442079460958 to the form. Incomplete numbers and empty required fields block submission. Reset restores `defaultValue` and `defaultCountry`. Update controlled values in `onReset`. A possible length does not guarantee that the number exists. Clicking Reset discards the edit without committing it. Calling `preventDefault()` in `onReset` keeps the edit.',
    },
    example: {
      ru: 'import { Form, Button, PhoneField } from \'@quarelle/ui\'\n\n<Form>\n  <PhoneField lang="ru" label="Телефон" name="phone" defaultValue="+442079460958" required />\n  <Button type="submit">Сохранить</Button>\n  <Button type="reset" variant="ghost">Сбросить</Button>\n</Form>',
      en: 'import { Form, Button, PhoneField } from \'@quarelle/ui\'\n\n<Form>\n  <PhoneField label="Phone" name="phone" defaultValue="+442079460958" required />\n  <Button type="submit">Save</Button>\n  <Button type="reset" variant="ghost">Reset</Button>\n</Form>',
    },
  },
  invalid: {
    title: { ru: 'Ошибка', en: 'Error' },
    description: {
      ru: 'Поле проверяет код и длину номера при подтверждении или отправке формы. Ошибка исчезает сразу после исправления. При новом вводе поле снова ждёт подтверждения. Если приложение отклоняет номер, передайте причину в `error` и снимите ошибку после исправления.',
      en: 'The field checks the calling code and length on commit or form submission. The error clears as soon as the number is valid. New edits wait for the next check. If the application rejects the number, pass the reason in `error` and clear it after correction.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { PhoneField } from '@quarelle/ui'\n\nexport function ContactPhone() {\n  const taken = '+442079460958'\n  const [value, setValue] = useState(taken)\n  return <PhoneField lang=\"ru\" label=\"Телефон\" value={value} onValueChange={setValue}\n    error={value === taken ? 'Номер уже привязан к другому профилю' : undefined} />\n}",
      en: "import { useState } from 'react'\nimport { PhoneField } from '@quarelle/ui'\n\nexport function ContactPhone() {\n  const taken = '+442079460958'\n  const [value, setValue] = useState(taken)\n  return <PhoneField label=\"Phone\" value={value} onValueChange={setValue}\n    error={value === taken ? 'Number linked to another profile' : undefined} />\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read only' },
    description: {
      ru: 'Номер можно выделить и скопировать. Страну и цифры изменить нельзя. Значение с `name` отправляется вместе с формой.',
      en: 'The number can be selected and copied. The country and digits are locked. A named field still participates in submission.',
    },
    example: {
      ru: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField lang="ru" label="Телефон" name="phone" defaultValue="+442079460958" readOnly />',
      en: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" name="phone" defaultValue="+442079460958" readOnly />',
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description: {
      ru: 'Поле пропускается при переходе клавишей Tab и не отправляется вместе с формой.',
      en: 'Tab skips the field and the form omits its value.',
    },
    example: {
      ru: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField lang="ru" label="Телефон" name="phone" defaultValue="+442079460958" disabled />',
      en: 'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" name="phone" defaultValue="+442079460958" disabled />',
    },
  },
} satisfies DocsStates

export const api = {
  PhoneField: {
    label: field.label,
    description: field.description,
    id: field.id,
    lang: [
      'Язык названий и сообщений. Наследуется от предка. На сервере по умолчанию английский.',
      'Language of names and messages. Inherits from an ancestor and defaults to English on the server.',
    ],
    defaultCountry: [
      'Двухбуквенный код ISO для местного номера, например GB.',
      'Initial two-letter ISO code for local input, such as GB.',
    ],
    country: [
      'Страна переданного местного номера. Международный код имеет приоритет.',
      'Country for a supplied local number. An international prefix takes precedence.',
    ],
    value: [
      'Редактируемая строка без разделителей. Допускает начальный плюс и неполный номер.',
      'Editable digits with an optional leading plus. May be incomplete.',
    ],
    defaultValue: [
      'Исходный номер без разделителей для первого показа и сброса.',
      'Initial and reset number without separators.',
      "''",
    ],
    onValueChange: [
      'Строка без разделителей и страна ввода, если она известна.',
      'Unformatted draft and current country context, if available.',
    ],
    onValueCommitted: [
      'Изменённый номер в E.164 или пустая строка при подтверждении.',
      'Changed number in E.164 or an empty string on commit.',
    ],
    clearable: [
      'Кнопка очистки непустого редактируемого поля.',
      'Show the clear action for nonempty editable fields.',
      'true',
    ],
    name: field.name,
    required: field.required,
    error: field.error,
    readOnly: field.readOnly,
    disabled: field.disabled,
    'aria-describedby': field['aria-describedby'],
  },
} satisfies ApiSections
