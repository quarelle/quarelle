import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/TextField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'TextField lets users enter and edit a single line of text.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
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
  adornments: guide.state({
    title: { ru: 'Текст по краям поля', en: 'Prefix and suffix' },
    description:
      'Place fixed parts of the address on either side. Only the editable profile name is copied or submitted. The clear button follows the address suffix.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" start="@" end=".team" clearable defaultValue="alex" />',
  }),
  inputTypes: guide.state({
    title: { ru: 'Типы ввода', en: 'Input types' },
    description:
      'Browsers check email and URL syntax. Telephone input accepts free text. For postal codes with leading zeros, request a numeric keyboard with `inputMode`.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<>\n  <TextField label="Email" type="email" autoComplete="email" />\n  <TextField label="Website" type="url" />\n  <TextField label="Phone" type="tel" />\n  <TextField label="Postal code" inputMode="numeric" />\n  <TextField label="Password" type="password" autoComplete="new-password" />\n</>',
  }),
  counter: guide.state({
    title: {
      ru: 'Счётчик и ограничение длины',
      en: 'Character count and limit',
    },
    description:
      'Show the count when length matters. A value at the limit is valid. Length uses UTF-16 units, so one emoji can take several positions.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" showCount maxLength={40} />',
  }),
  clearable: guide.state({
    title: { ru: 'Очистка', en: 'Clearing the field' },
    description:
      'The clear button appears for nonempty input and returns focus to the field. Before committing, press Escape to restore the value from the start of the edit. Press Escape again to close an enclosing Popover.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" clearable defaultValue="Alex" />',
  }),
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description:
      'Use `onValueChange` for a live preview. Enter or leaving the group commits a valid change once. Moving to the clear button keeps the edit open.',
    example:
      "import { useState } from 'react'\nimport { TextField } from '@quarelle/ui'\n\nfunction Profile() {\n  const [name, setName] = useState('Alex')\n  const [saved, setSaved] = useState(name)\n\n  return (\n    <>\n      <TextField label=\"Profile name\"\n        value={name}\n        onValueChange={setName}\n        onValueCommitted={setSaved}\n      />\n      <output>Committed · {saved}</output>\n    </>\n  )\n}",
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap to the left of the counter. Hover or tab into a clipped field to read the full value. The tooltip hides during editing and never reveals passwords.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<div style={{ width: 200, maxWidth: \'100%\' }}>\n  <TextField label="Full name of the meeting participant" showCount maxLength={60} defaultValue="Marina Alexandra Montgomery-Wellington" clearable />\n</div>',
  }),
  validation: guide.state({
    title: { ru: 'Проверка ввода', en: 'Validation' },
    description:
      'Press Enter with an incomplete address. The error appears above the persistent description. Complete the address to clear it. An optional field can stay empty even with a minimum length.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<>\n  <TextField label="Email" type="email" required description="The invitation will be sent to this address." />\n  <TextField label="Profile name" minLength={3} />\n</>',
  }),
  form: guide.state({
    title: { ru: 'Отправка и сброс', en: 'Submit and reset' },
    description:
      'Set `name` to submit the value. Enter preserves form submission. For uncontrolled fields, `form.reset()` immediately restores `defaultValue` in form data. Restore controlled values in the form reset handler. Clicking Reset discards the edit without committing it. Calling `preventDefault()` in `onReset` keeps the edit.',
    example:
      'import { Form, TextField } from \'@quarelle/ui\'\n\n<Form>\n  <TextField label="Profile name" name="profile" defaultValue="Alex" required />\n  <TextField label="Email" type="email" name="email" required />\n  <button type="submit">Save</button>\n  <button type="reset">Reset</button>\n</Form>',
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка приложения', en: 'Application error' },
    description:
      'An application can restrict characters in profile names. Remove `@` in the example. An `error` blocks both commit and form submission until the application clears it.',
    example:
      "import { useState } from 'react'\nimport { TextField } from '@quarelle/ui'\n\nfunction Profile() {\n  const [name, setName] = useState('@Alex')\n  return (\n    <TextField label=\"Profile name\"\n      value={name}\n      onValueChange={setName}\n      error={name.includes('@') ? 'Remove @ from the profile name.' : undefined}\n    />\n  )\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только для чтения', en: 'Read only' },
    description:
      'Users can tab to the field, select and copy its value, and submit it with the form.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" name="profile" defaultValue="Alex" readOnly />',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description:
      'Disable a field when it does not apply. The browser skips it during keyboard navigation and form submission.',
    example:
      'import { TextField } from \'@quarelle/ui\'\n\n<TextField label="Profile name" name="profile" defaultValue="Alex" disabled />',
  }),
} satisfies DocsStates

export const api = uiPages.TextField
