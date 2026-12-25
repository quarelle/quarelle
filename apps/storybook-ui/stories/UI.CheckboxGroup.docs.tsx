import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/CheckboxGroup.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const groupDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'CheckboxGroup lets users select several options or clear all selections.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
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
  composition: guide.state({
    title: { ru: 'Расположение флажков', en: 'Layout' },
    description:
      'Wrap whole items first. If a label is wider than the row, the text wraps while the checkbox stays beside its first line. Keep the tab order consistent with the visual order.',
    example:
      '<CheckboxGroup aria-label="Notification channels" defaultValue={[\'email\']}>\n  <div style={{ display: \'flex\', flexWrap: \'wrap\', maxWidth: 192, gap: 16 }}>\n    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">In the app notification center</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n  </div>\n</CheckboxGroup>',
  }),
  controlled: guide.state({
    title: { ru: 'Управление выбором', en: 'Controlled selection' },
    description:
      'Pass an array to `value` when selection can change outside the group, for example through a clear button.',
    example:
      'const [channels, setChannels] = useState([\'email\'])\n\nreturn (\n  <CheckboxGroup aria-label="Notification channels" value={channels} onValueChange={setChannels}>\n    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n  </CheckboxGroup>\n)',
  }),
  limits: guide.state({
    title: { ru: 'Максимальное количество', en: 'Maximum selection' },
    description:
      'At `maxSelected`, deselect an item to make room for another. Items disabled individually stay disabled.',
    example:
      '<CheckboxGroup aria-label="Notification channels" maxSelected={2}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
  }),
  exactCount: guide.state({
    title: { ru: 'Точное количество', en: 'Exact count' },
    description:
      'Set both limits to two to require exactly two channels. You can temporarily keep just one while replacing the other. The minimum is checked on group blur and form submission.',
    example:
      '<CheckboxGroup aria-label="Notification channels" minSelected={2} maxSelected={2} defaultValue={[\'email\', \'app\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
  }),
  dynamicLimits: guide.state({
    title: { ru: 'Изменение максимума', en: 'Changing the maximum' },
    description:
      'Lowering the maximum keeps existing selections. Remove excess selections before submitting.',
    example:
      'const maximum = reduced ? 1 : 3\n\nreturn (\n  <CheckboxGroup aria-label="Notification channels" maxSelected={maximum} defaultValue={[\'email\', \'app\']}>\n    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n  </CheckboxGroup>\n)',
  }),
  typed: guide.state({
    title: { ru: 'Типизированные значения', en: 'Typed values' },
    description:
      'Use the supplied `Item` for numbers, booleans, mixed keys or string literal unions. Change handlers receive the original keys. If you set `name` and allow non-string keys, supply `getFormValue`. Return a unique, stable string for each key.',
    example: `<CheckboxGroup<number>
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
  }),
  form: guide.state({
    title: { ru: 'Отправка и сброс формы', en: 'Submitting and resetting' },
    description:
      'Each selected key is submitted under the same `name`. Read them with `FormData.getAll`. For numbers and booleans, return distinct strings from `getFormValue`. After `form.reset()`, `FormData` immediately reflects `defaultValue`. When you pass `value`, the application controls the selection after reset.',
    example:
      '<Form>\n  <CheckboxGroup<\'email\' | \'app\' | \'sms\'> aria-label="Notification channels" name="channel" defaultValue={[\'email\']}>\n    {Item => (\n      <>\n        <Item value="email">Email</Item>\n        <Item value="app">In app</Item>\n        <Item value="sms">SMS</Item>\n      </>\n    )}\n  </CheckboxGroup>\n  <Button type="submit">Apply</Button>\n  <Button type="reset">Reset</Button>\n</Form>',
  }),
  required: guide.state({
    title: { ru: 'Обязательный выбор', en: 'Required selection' },
    description:
      '`required` requires at least one selection. Submitting an empty group focuses its first available checkbox. Selecting an option clears the error.',
    example:
      '<Form>\n  <CheckboxGroup aria-label="Notification channels" required name="channel">\n    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n  </CheckboxGroup>\n  <Button type="submit">Apply</Button>\n</Form>',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступные варианты', en: 'Disabled choices' },
    description:
      'Set `disabled` on an item to skip it in the tab order. Disabling the group also excludes its values from form submission.',
    example:
      '<CheckboxGroup aria-label="Notification channels" defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms" disabled>SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read only' },
    description:
      '`readOnly` displays the saved choices without tab stops. Each accessible name includes the checked state. Selected values remain in the form data.',
    example:
      '<CheckboxGroup aria-label="Notification channels" readOnly defaultValue={[\'email\']}>\n  <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="app">In app</CheckboxGroup.Item>\n  <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>\n</CheckboxGroup>',
  }),
} satisfies DocsStates

export const api = uiPages.CheckboxGroup
