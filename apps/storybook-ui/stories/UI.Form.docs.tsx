import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Form.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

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
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Form validates fields before submission and shows errors below them.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example(guide.usage.ru)} />,
    en: (
      <Source
        language="tsx"
        code={guide.example(guide.usage.ru, [
          ['Электронная почта', 'Email'],
          ['Пригласить', 'Invite'],
          ['Сбросить', 'Reset'],
        ])}
      />
    ),
  },
  variants: guide.variants,
  draft: {
    ru: guide.description('Варианты'),
    en: 'Use formNoValidate on the draft button to save incomplete input. The primary button still validates the fields.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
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
  validation: guide.state({
    title: { ru: 'Несколько ошибок', en: 'Multiple errors' },
    description:
      'The form shows errors and focuses the first invalid control that can receive focus. A hidden required field can still block submission. Disable fields that no longer apply. If the month is missing, you can fill it in without retyping the day or year. You can call `requestSubmit()` immediately after `reset()`. Uncontrolled TextField, TextArea and CheckboxGroup controls validate their restored defaults.',
    example: validation('Teams', 'Email', 'Invitation expires', 'Invite'),
  }),
} satisfies DocsStates

export const api = uiPages.Form
