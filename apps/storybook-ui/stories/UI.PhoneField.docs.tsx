import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/PhoneField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'PhoneField lets users enter a phone number and choose its country.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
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
  country: guide.state({
    title: { ru: 'Выбор страны', en: 'Choosing a country' },
    description:
      'Type the calling code or search by name, calling code or two-letter ISO code. The flag shows the current selection. The shared code +1 defaults to the US and +1 416 switches to Canada. A manual selection stays while compatible with the number. A lone plus and shared services such as +1 800 show a globe without a manual selection.',
    example:
      'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" />',
  }),
  paste: guide.state({
    title: { ru: 'Вставка номера', en: 'Pasting a number' },
    description:
      'Pasting an international number replaces the entire value. Select the calling code to paste a replacement code alone. Spaces, parentheses and hyphens are accepted. Two international numbers or text with an extension keep the previous value and block submission. Correct the number or press Escape to dismiss the error and keep the previous number.',
    example:
      'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" defaultCountry="GB" defaultValue="02079460958" />',
  }),
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description:
      '`onValueChange` reports digits with an optional leading plus and the current country. When controlling `value`, synchronously pass the accepted number back to the field. Enter or leaving the group commits a changed number of a possible length in E.164 format. Opening the country list keeps the edit active. Escape closes the list and a second press restores the number and country.',
    example:
      "import { useState } from 'react'\nimport { PhoneField } from '@quarelle/ui'\n\nexport function ContactPhone() {\n  const [draft, setDraft] = useState('')\n  const [saved, setSaved] = useState('')\n  return (\n    <>\n      <PhoneField label=\"Phone\" value={draft} onValueChange={setDraft} onValueCommitted={setSaved} />\n      <output>Committed: {saved}</output>\n    </>\n  )\n}",
  }),
  clear: guide.state({
    title: { ru: 'Очистка', en: 'Clearing' },
    description:
      'Clearing returns focus to the input. Committing an empty optional field reports an empty string. Set `clearable={false}` to hide the clear action.',
    example:
      'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" defaultValue="+442079460958" clearable />',
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. Use Home and End to move through a number in a narrow field. The text scrolls while the country selector and clear action remain available.',
    example:
      'import { PhoneField } from \'@quarelle/ui\'\n\n<div style={{ width: 160 }}>\n  <PhoneField label="Phone number for booking confirmation" defaultValue="+442079460958" />\n</div>',
  }),
  form: guide.state({
    title: { ru: 'Отправка и сброс', en: 'Submission and reset' },
    description:
      '`name` adds a single value such as +442079460958 to the form. Incomplete numbers and empty required fields block submission. Reset restores `defaultValue` and `defaultCountry`. Update controlled values in `onReset`. A possible length does not guarantee that the number exists. Clicking Reset discards the edit without committing it. Calling `preventDefault()` in `onReset` keeps the edit.',
    example:
      'import { Form, Button, PhoneField } from \'@quarelle/ui\'\n\n<Form>\n  <PhoneField label="Phone" name="phone" defaultValue="+442079460958" required />\n  <Button type="submit">Save</Button>\n  <Button type="reset" variant="ghost">Reset</Button>\n</Form>',
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка', en: 'Error' },
    description:
      'The field checks the calling code and length on commit or form submission. The error clears as soon as the number is valid. New edits wait for the next check. If the application rejects the number, pass the reason in `error` and clear it after correction.',
    example:
      "import { useState } from 'react'\nimport { PhoneField } from '@quarelle/ui'\n\nexport function ContactPhone() {\n  const taken = '+442079460958'\n  const [value, setValue] = useState(taken)\n  return <PhoneField label=\"Phone\" value={value} onValueChange={setValue}\n    error={value === taken ? 'Number linked to another profile' : undefined} />\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read only' },
    description:
      'The number can be selected and copied. The country and digits are locked. A named field still participates in submission.',
    example:
      'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" name="phone" defaultValue="+442079460958" readOnly />',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description: 'Tab skips the field and the form omits its value.',
    example:
      'import { PhoneField } from \'@quarelle/ui\'\n\n<PhoneField label="Phone" name="phone" defaultValue="+442079460958" disabled />',
  }),
} satisfies DocsStates

export const api = uiPages.PhoneField
