import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Switch.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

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
    ru: guide.description('Доступность'),
    en: 'Press `Tab` to focus the switch and Space to toggle it. Supply `aria-label` when there is no visible label.',
  },
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A switch turns a setting on or off immediately.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: usage('Show seconds'),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Show seconds'),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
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
  label: guide.state({
    title: { ru: 'Подпись', en: 'Visible label' },
    description:
      'Keep the same label in both positions. The switch aligns with the first line. Click any line or the gap beside the label to toggle the setting.',
    example: label('Show seconds in all time zones'),
  }),
  checked: guide.state({
    title: { ru: 'Включено и выключено', en: 'On and off' },
    description:
      'When a setting affects another element, control its value with `checked` and `onCheckedChange`. For example, a time precision setting can immediately change how a clock displays the time.',
    example: checked('Show seconds'),
  }),
  disabled: guide.state({
    title: { ru: 'Недоступная настройка', en: 'Disabled setting' },
    description:
      'When a setting is temporarily unavailable, `disabled` keeps its current value visible and removes the switch from the tab order.',
    example: disabled('Show seconds'),
  }),
  form: guide.state({
    title: { ru: 'Проверка и сброс формы', en: 'Validation and reset' },
    description:
      'Enable notifications to send a test. If the switch is off, `Form` displays an error and focuses the switch. Reset restores `defaultChecked`. With `checked`, the application owns the value.',
    example: `<Form onSubmit={sendTest}>
  <Switch required name="notifications">Enable notifications</Switch>
  <Button type="submit">Send test</Button>
  <Button type="reset" variant="ghost">Reset</Button>
</Form>`,
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read-only' },
    description:
      'Set `readOnly` to keep the value available to keyboard users. The switch can receive focus, but pressing Space leaves the setting unchanged. A required switch that is off still blocks submission in read-only mode.',
    example: readOnly('Show seconds'),
  }),
} satisfies DocsStates

export const api = uiPages.Switch
