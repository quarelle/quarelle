import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import type { DocsTranslation, DocsStates } from './DocsText'
export const groupDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'CheckboxGroup объединяет флажки, когда пользователь может выбрать несколько вариантов или снять все отметки.',
    en: 'CheckboxGroup lets users select several options or clear all selections.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { CheckboxGroup } from \'@quarelle/ui\'\n\n<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n</CheckboxGroup>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { CheckboxGroup } from \'@quarelle/ui\'\n\n<CheckboxGroup aria-label="Notification channels" defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  composition: {
    title: { ru: 'Расположение флажков', en: 'Layout' },
    description: {
      ru: 'Переносите пункты целиком. Если название шире ряда, оно переносится внутри пункта, а флажок остаётся у первой строки. Сохраняйте порядок обхода по Tab таким же, как на экране.',
      en: 'Wrap whole items first. If a label is wider than the row, the text wraps while the checkbox stays beside its first line. Keep the tab order consistent with the visual order.',
    },
    example: {
      ru: '<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" defaultValue={[\'email\']}>\n  <div style={{ display: \'flex\', flexWrap: \'wrap\', maxWidth: 192, gap: 16 }}>\n    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">В центре уведомлений приложения</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n  </div>\n</CheckboxGroup>',
      en: '<CheckboxGroup aria-label="Notification channels" defaultValue={[\'email\']}>\n  <div style={{ display: \'flex\', flexWrap: \'wrap\', maxWidth: 192, gap: 16 }}>\n    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">In the app notification center</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n  </div>\n</CheckboxGroup>',
    },
  },
  controlled: {
    title: { ru: 'Управление выбором', en: 'Controlled selection' },
    description: {
      ru: 'Передайте массив в `value`, если выбор меняется и за пределами группы. Например, одна кнопка может снять все отметки.',
      en: 'Pass an array to `value` when selection can change outside the group, for example through a clear button.',
    },
    example: {
      ru: 'const [channels, setChannels] = useState([\'email\'])\n\n<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" value={channels} onValueChange={setChannels}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n</CheckboxGroup>',
      en: 'const [channels, setChannels] = useState([\'email\'])\n\n<CheckboxGroup aria-label="Notification channels" value={channels} onValueChange={setChannels}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
    },
  },
  limits: {
    title: { ru: 'Максимальное количество', en: 'Maximum selection' },
    description: {
      ru: 'При достижении `maxSelected` можно снять отметку, чтобы освободить место для другого варианта. Недоступные изначально пункты останутся недоступными.',
      en: 'At `maxSelected`, deselect an item to make room for another. Items disabled individually stay disabled.',
    },
    example: {
      ru: '<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" maxSelected={2}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n</CheckboxGroup>',
      en: '<CheckboxGroup aria-label="Notification channels" maxSelected={2}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
    },
  },
  exactCount: {
    title: { ru: 'Точное количество', en: 'Exact count' },
    description: {
      ru: 'Задайте одинаковые границы, если нужно выбрать ровно два канала. Во время замены можно временно оставить один. Группа проверяет минимум при выходе и отправке формы.',
      en: 'Set both limits to two to require exactly two channels. You can temporarily keep just one while replacing the other. The minimum is checked on group blur and form submission.',
    },
    example: {
      ru: '<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" minSelected={2} maxSelected={2} defaultValue={[\'email\', \'app\']}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n</CheckboxGroup>',
      en: '<CheckboxGroup aria-label="Notification channels" minSelected={2} maxSelected={2} defaultValue={[\'email\', \'app\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
    },
  },
  dynamicLimits: {
    title: { ru: 'Изменение максимума', en: 'Changing the maximum' },
    description: {
      ru: 'Если новый максимум ниже текущего количества, отметки сохраняются. Снимите лишние, чтобы отправить форму.',
      en: 'Lowering the maximum keeps existing selections. Remove excess selections before submitting.',
    },
    example: {
      ru: 'const maximum = reduced ? 1 : 3\n\n<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" maxSelected={maximum} defaultValue={[\'email\', \'app\']}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n</CheckboxGroup>',
      en: 'const maximum = reduced ? 1 : 3\n\n<CheckboxGroup aria-label="Notification channels" maxSelected={maximum} defaultValue={[\'email\', \'app\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
    },
  },
  typed: {
    title: { ru: 'Типизированные значения', en: 'Typed values' },
    description: {
      ru: 'Для чисел, логических значений, смешанных ключей и узких строковых типов используйте `Item` из функции. Обработчик получает исходные ключи. Если у группы есть `name` и возможны нестроковые ключи, задайте `getFormValue`. Каждый ключ должен давать уникальную и стабильную строку.',
      en: 'Use the supplied `Item` for numbers, booleans, mixed keys or string literal unions. Change handlers receive the original keys. If you set `name` and allow non-string keys, supply `getFormValue`. Return a unique, stable string for each key.',
    },
    example: {
      ru: `<CheckboxGroup<number>
  aria-label="Каналы уведомлений"
  name="channel"
  defaultValue={[1]}
  getFormValue={id => 'channel-' + id}
>
  {Item => (
    <>
      <Item value={1}>По почте</Item>
      <Item value={2}>По СМС</Item>
    </>
  )}
</CheckboxGroup>`,
      en: `<CheckboxGroup<number>
  aria-label="Notification channels"
  name="channel"
  defaultValue={[1]}
  getFormValue={id => 'channel-' + id}
>
  {Item => (
    <>
      <Item value={1}>Email</Item>
      <Item value={2}>SMS</Item>
    </>
  )}
</CheckboxGroup>`,
    },
  },
  form: {
    title: { ru: 'Отправка и сброс формы', en: 'Submitting and resetting' },
    description: {
      ru: 'Каждый выбранный ключ отправляется под общим `name`. Прочитайте их через `FormData.getAll`. Для чисел и логических значений задайте `getFormValue` с уникальным строковым результатом. После `form.reset()` в `FormData` сразу доступны ключи из `defaultValue`. При переданном `value` выбор после сброса определяет приложение.',
      en: 'Each selected key is submitted under the same `name`. Read them with `FormData.getAll`. For numbers and booleans, return distinct strings from `getFormValue`. After `form.reset()`, `FormData` immediately reflects `defaultValue`. When you pass `value`, the application controls the selection after reset.',
    },
    example: {
      ru: '<Form>\n  <CheckboxGroup<\'email\' | \'app\' | \'sms\'> aria-label="Каналы уведомлений" lang="ru" name="channel" defaultValue={[\'email\']}>\n    {Item => (\n      <>\n        <Item value="email">По почте</Item>\n        <Item value="app">В приложении</Item>\n        <Item value="sms">По СМС</Item>\n      </>\n    )}\n  </CheckboxGroup>\n  <Button type="submit">Применить</Button>\n  <Button type="reset">Сбросить</Button>\n</Form>',
      en: '<Form>\n  <CheckboxGroup<\'email\' | \'app\' | \'sms\'> aria-label="Notification channels" name="channel" defaultValue={[\'email\']}>\n    {Item => (\n      <>\n        <Item value="email">Email</Item>\n        <Item value="app">In app</Item>\n        <Item value="sms">SMS</Item>\n      </>\n    )}\n  </CheckboxGroup>\n  <Button type="submit">Apply</Button>\n  <Button type="reset">Reset</Button>\n</Form>',
    },
  },
  required: {
    title: { ru: 'Обязательный выбор', en: 'Required selection' },
    description: {
      ru: '`required` требует хотя бы один вариант. При пустом выборе форма возвращает фокус к первому доступному флажку. После исправления ошибка исчезает.',
      en: '`required` requires at least one selection. Submitting an empty group focuses its first available checkbox. Selecting an option clears the error.',
    },
    example: {
      ru: '<Form>\n  <CheckboxGroup aria-label="Каналы уведомлений" lang="ru" required name="channel">\n    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n  </CheckboxGroup>\n  <Button type="submit">Применить</Button>\n</Form>',
      en: '<Form>\n  <CheckboxGroup aria-label="Notification channels" required name="channel">\n    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n  </CheckboxGroup>\n  <Button type="submit">Apply</Button>\n</Form>',
    },
  },
  disabled: {
    title: { ru: 'Недоступные варианты', en: 'Disabled choices' },
    description: {
      ru: 'Задайте `disabled` у пункта, чтобы пропустить его при обходе. У всей группы `disabled` также исключает её значения из отправки формы.',
      en: 'Set `disabled` on an item to skip it in the tab order. Disabling the group also excludes its values from form submission.',
    },
    example: {
      ru: '<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms" disabled>По СМС</CheckboxGroup.Item>\n</CheckboxGroup>',
      en: '<CheckboxGroup aria-label="Notification channels" defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms" disabled>SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read only' },
    description: {
      ru: '`readOnly` показывает сохранённые значения без остановок Tab. Доступное имя каждого пункта включает его состояние. Выбранные значения остаются в данных формы.',
      en: '`readOnly` displays the saved choices without tab stops. Each accessible name includes the checked state. Selected values remain in the form data.',
    },
    example: {
      ru: '<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" readOnly defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>\n</CheckboxGroup>',
      en: '<CheckboxGroup aria-label="Notification channels" readOnly defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
    },
  },
} satisfies DocsStates
export const api = {
  CheckboxGroup: {
    'aria-label': field.ariaLabel,
    'aria-describedby': [
      'Идентификаторы дополнительных пояснений.',
      'IDs of additional descriptions.',
    ],
    children: [
      'Для string используйте CheckboxGroup.Item. Для чисел, boolean, смешанных ключей и узких типов передайте функцию, которая получает Item с типом ключа группы.',
      'Use CheckboxGroup.Item for string keys. For numeric, boolean, mixed or narrowed keys, provide a function that receives an Item typed to the group key.',
    ],
    value: [
      'Выбранные ключи. Исключает defaultValue.',
      'Selected keys. Mutually exclusive with defaultValue.',
    ],
    defaultValue: [
      'Начальный выбор для неконтролируемой группы.',
      'Initial uncontrolled selection.',
      '[]',
    ],
    onValueChange: [
      'Получает новый массив при изменении выбора.',
      'Receives the new array when selection changes.',
    ],
    getFormValue: [
      'Для группы с name преобразует ключ в строку. Обязательно для чисел и логических значений.',
      'Serializes a key for a named group. Required for numeric and boolean keys.',
    ],
    name: field.name,
    required: field.required,
    disabled: field.disabled,
    readOnly: [
      'Статические отметки без остановок Tab.',
      'Static indicators outside the tab order.',
      'false',
    ],
    minSelected: [
      'Минимум для подтверждения.',
      'Minimum required to submit.',
      '0',
    ],
    maxSelected: [
      'Максимальное количество выбранных пунктов.',
      'Maximum number of selected items.',
    ],
    lang: ['Язык сообщений группы.', 'Language for group messages.', "'en'"],
    className: [
      'CSS-класс контейнера пунктов.',
      'CSS class for the item container.',
    ],
  },
  CheckboxGroupItem: {
    value: [
      'Уникальный ключ. CheckboxGroup.Item принимает строку, а Item внутри функции принимает ключ типа K.',
      'Unique key. CheckboxGroup.Item takes a string. The supplied Item takes a key of type K.',
    ],
    children: ['Видимая текстовая подпись.', 'Visible text label.'],
    disabled: field.disabled,
  },
} satisfies ApiSections
