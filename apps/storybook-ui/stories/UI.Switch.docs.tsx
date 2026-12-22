import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

const usage = (label: string) => (
  <Source
    language="tsx"
    code={`import { Switch } from '@quarelle/ui'

export function SecondsSetting() {
  return <Switch aria-label="${label}" />
}`}
  />
)

const variantCode = (label1: string) => (
  <Source
    language="tsx"
    code={`<>
  <Switch aria-label="${label1}" />
  <Switch defaultChecked>${label1}</Switch>
</>`}
  />
)

export const switchDocs = {
  accessibilityText: {
    ru: 'Клавиша `Tab` переводит фокус на переключатель, пробел меняет его положение. Без видимой подписи используйте `aria-label`.',
    en: 'Press `Tab` to focus the switch and Space to toggle it. Supply `aria-label` when there is no visible label.',
  },
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Переключатель сразу включает или выключает настройку.',
    en: 'A switch turns a setting on or off immediately.',
  },
  example: { ru: usage('Показывать секунды'), en: usage('Show seconds') },
  variantCode: {
    ru: variantCode('Показывать секунды'),
    en: variantCode('Show seconds'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Отдельная подпись нужна, если название настройки ещё не указано рядом. Если настройка вступает в силу только после подтверждения формы, подойдёт флажок.',
    en: 'Include a label unless nearby text already names the setting. Use a checkbox for a choice that takes effect only after the form is submitted.',
  },
} satisfies Record<string, DocsTranslation>

const label = (label: string) => `<Switch>${label}</Switch>`

const checked = (label: string) => `const [seconds, setSeconds] = useState(true)

return (
  <>
    <Switch checked={seconds} onCheckedChange={setSeconds}>
      ${label}
    </Switch>
    <output>{seconds ? '14:35:08' : '14:35'}</output>
  </>
)`

const disabled = (label: string) =>
  `<Switch defaultChecked disabled>${label}</Switch>`

const readOnly = (label: string) =>
  `<Switch defaultChecked readOnly>${label}</Switch>`

export const states = {
  label: {
    title: { ru: 'Подпись', en: 'Visible label' },
    description: {
      ru: 'Подпись называет настройку и остаётся прежней в обоих положениях. Переключатель выровнен по первой строке. Нажимать можно на любую строку и на промежуток рядом с текстом.',
      en: 'Keep the same label in both positions. The switch aligns with the first line. Click any line or the gap beside the label to toggle the setting.',
    },
    example: {
      ru: label('Показывать секунды во всех часовых поясах'),
      en: label('Show seconds in all time zones'),
    },
  },
  checked: {
    title: { ru: 'Включено и выключено', en: 'On and off' },
    description: {
      ru: 'Если от настройки зависит другой элемент, управляйте значением через `checked` и `onCheckedChange`. Например, при включении показа секунд на часах сразу меняется формат времени.',
      en: 'When a setting affects another element, control its value with `checked` and `onCheckedChange`. For example, a time precision setting can immediately change how a clock displays the time.',
    },
    example: { ru: checked('Показывать секунды'), en: checked('Show seconds') },
  },
  disabled: {
    title: { ru: 'Недоступная настройка', en: 'Disabled setting' },
    description: {
      ru: 'Когда настройка временно недоступна, `disabled` сохраняет видимым текущее значение и исключает переключатель из порядка обхода по Tab.',
      en: 'When a setting is temporarily unavailable, `disabled` keeps its current value visible and removes the switch from the tab order.',
    },
    example: {
      ru: disabled('Показывать секунды'),
      en: disabled('Show seconds'),
    },
  },
  form: {
    title: { ru: 'Проверка и сброс формы', en: 'Validation and reset' },
    description: {
      ru: 'Для отправки тестового уведомления включите уведомления. Если переключатель выключен, `Form` покажет ошибку и вернёт на него фокус. Сброс восстанавливает `defaultChecked`. При `checked` значение задаёт приложение.',
      en: 'Enable notifications to send a test. If the switch is off, `Form` displays an error and focuses the switch. Reset restores `defaultChecked`. With `checked`, the application owns the value.',
    },
    example: {
      ru: `<Form onSubmit={sendTest}>
  <Switch required name="notifications">Включить уведомления</Switch>
  <Button type="submit">Отправить тест</Button>
  <Button type="reset" variant="ghost">Сбросить</Button>
</Form>`,
      en: `<Form onSubmit={sendTest}>
  <Switch required name="notifications">Enable notifications</Switch>
  <Button type="submit">Send test</Button>
  <Button type="reset" variant="ghost">Reset</Button>
</Form>`,
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read-only' },
    description: {
      ru: 'Если значение нужно оставить доступным для просмотра с клавиатуры, задайте `readOnly`. Переключатель получает фокус, но нажатие пробела не меняет его положение. Выключенный `required` блокирует отправку даже в режиме чтения.',
      en: 'Set `readOnly` to keep the value available to keyboard users. The switch can receive focus, but pressing Space leaves the setting unchanged. A required switch that is off still blocks submission in read-only mode.',
    },
    example: {
      ru: readOnly('Показывать секунды'),
      en: readOnly('Show seconds'),
    },
  },
} satisfies DocsStates

export const api = {
  Switch: {
    checked: field.checked,
    defaultChecked: [
      'Начальное положение при внутреннем управлении.',
      'Initial uncontrolled state.',
      'false',
    ],
    onCheckedChange: [
      'Получает (checked, details). Чтобы отклонить изменение, вызовите details.cancel() до выхода из обработчика.',
      'Receives (checked, details). Call details.cancel() before returning to reject the change.',
    ],
    children: field.caption,
    'aria-label': field.ariaLabel,
    disabled: field.disabled,
    readOnly: field.readOnly,
    required: field.required,
    id: ['Идентификатор переключателя.', 'Switch ID.'],
    name: field.name,
    form: field.form,
    value: [
      'Значение включённого переключателя при отправке формы.',
      'Form value when switched on.',
      "'on'",
    ],
    uncheckedValue: [
      'Значение для отправки в выключенном положении.',
      'Form value when switched off.',
    ],
    inputRef: field.inputRef,
    nativeButton: field.nativeButton,
    render: field.render,
    className: [
      'CSS-класс или функция от состояния.',
      'CSS class or a function of the current state.',
    ],
    style: field.style,
  },
} satisfies ApiSections
