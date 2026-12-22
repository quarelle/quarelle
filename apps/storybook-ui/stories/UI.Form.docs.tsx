import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'

function example(label: string, send: string, reset: string) {
  return (
    <Source
      language="tsx"
      code={`import { Button, Form, TextField } from '@quarelle/ui'

<Form onSubmit={event => {
  event.preventDefault()
  invite(new FormData(event.currentTarget))
}}>
  <TextField name="email" label="${label}" type="email" required />
  <Button type="submit">${send}</Button>
  <Button type="reset" variant="ghost">${reset}</Button>
</Form>`}
    />
  )
}
const draft = (send: string, save: string) => (
  <Source
    language="tsx"
    code={`<Form onSubmit={handleSubmit}>
  <TextField name="email" label="Email" type="email" required />
  <Button type="submit">${send}</Button>
  <Button type="submit" formNoValidate variant="ghost">${save}</Button>
</Form>`}
  />
)
export const formDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Form проверяет поля перед отправкой и показывает ошибки под ними.',
    en: 'Form validates fields before submission and shows errors below them.',
  },
  example: {
    ru: example('Электронная почта', 'Пригласить', 'Сбросить'),
    en: example('Email', 'Invite', 'Reset'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  draft: {
    ru: 'Для сохранения незавершённой формы укажите formNoValidate на кнопке черновика. Основная кнопка по-прежнему проверяет поля.',
    en: 'Use formNoValidate on the draft button to save incomplete input. The primary button still validates the fields.',
  },
  variantCode: {
    ru: draft('Пригласить', 'Сохранить черновик'),
    en: draft('Invite', 'Save draft'),
  },
} satisfies Record<string, DocsTranslation>
const validation = (
  label: string,
  email: string,
  expiry: string,
  send: string,
) => `<Form onSubmit={handleSubmit}>
  <Select multiple required label="${label}" options={teams} value={selected} onValueChange={setSelected} />
  <TextField name="email" label="${email}" type="email" required />
  <DateField label="${expiry}" value={expires} onValueChange={setExpires} />
  <Button type="submit">${send}</Button>
</Form>`
export const states = {
  validation: {
    title: { ru: 'Несколько ошибок', en: 'Multiple errors' },
    description: {
      ru: 'Форма показывает ошибки и переводит фокус на первое доступное для исправления поле. Скрытое обязательное поле по-прежнему может блокировать отправку. Если поле больше не требуется, задайте ему `disabled`. Если в дате пропущен месяц, можно сразу ввести его, сохранив день и год. После `reset()` можно сразу вызвать `requestSubmit()`. Для неуправляемых TextField, TextArea и CheckboxGroup проверяются исходные значения.',
      en: 'The form shows errors and focuses the first invalid control that can receive focus. A hidden required field can still block submission. Disable fields that no longer apply. If the month is missing, you can fill it in without retyping the day or year. You can call `requestSubmit()` immediately after `reset()`. Uncontrolled TextField, TextArea and CheckboxGroup controls validate their restored defaults.',
    },
    example: {
      ru: validation(
        'Команды',
        'Электронная почта',
        'Приглашение действует до',
        'Пригласить',
      ),
      en: validation('Teams', 'Email', 'Invitation expires', 'Invite'),
    },
  },
} satisfies DocsStates
export const api = {
  Form: {
    children: ['Поля и действия формы.', 'Form fields and actions.'],
    onSubmit: [
      'Вызывается после успешной проверки или при её явном пропуске.',
      'Runs after successful validation or an explicit bypass.',
    ],
    onReset: [
      'Обработчик сброса. Верните управляемым полям начальные значения.',
      'Reset handler. Restore initial values for controlled fields.',
    ],
    noValidate: [
      'Пропустить проверку при каждой отправке.',
      'Skip validation on every submission.',
      'false',
    ],
  },
} satisfies ApiSections
