import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/TextArea.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'TextArea lets users enter and edit multiple lines of text.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea label="About me" />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  autoSize: guide.state({
    title: { ru: 'Высота поля', en: 'Field height' },
    description:
      'The default height is three rows. Set `rows` for a fixed height or `autoSize` to grow with the text. The field scrolls after `maxRows`. Enter several paragraphs in either field to compare the heights.',
    example:
      'import { TextArea } from \'@quarelle/ui\'\n\n<>\n  <TextArea label="Three rows" rows={3} />\n  <TextArea label="Three to eight rows" autoSize={{ minRows: 3, maxRows: 8 }} />\n</>',
  }),
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description:
      'Enter starts a new line. Press Tab to commit the edit and see it in the second field. Before leaving, press Escape to restore the original text. Press Escape again to close an enclosing Popover. The application handles Ctrl/Cmd+Enter.',
    example:
      "import { useState } from 'react'\nimport { TextArea } from '@quarelle/ui'\n\nfunction Bio() {\n  const [saved, setSaved] = useState('I design interfaces.')\n  return (\n    <>\n      <TextArea label=\"About me\" defaultValue={saved} onValueCommitted={setSaved} />\n      <TextArea label=\"Committed\" value={saved} readOnly />\n    </>\n  )\n}",
  }),
  counter: guide.state({
    title: {
      ru: 'Счётчик и ограничение длины',
      en: 'Character count and limit',
    },
    description:
      '`showCount` displays the length beside the label. `maxLength` limits input independently. A line break counts as one UTF-16 unit, while an emoji may use several.',
    example:
      'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea label="About me" showCount maxLength={60} />',
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap to the left of the counter. Long lines wrap to the available width. Scroll within the field to read the remaining paragraphs.',
    example:
      "import { TextArea } from '@quarelle/ui'\n\n<div style={{ width: 200, maxWidth: '100%' }}>\n  <TextArea label=\"Information for other participants\" showCount maxLength={240} defaultValue={'I design interfaces.\\nI help teams build design systems.\\nI write about typography.'} />\n</div>",
  }),
  popover: guide.state({
    title: { ru: 'Редактирование в поповере', en: 'Editing in a popover' },
    description:
      'When height is limited, TextAreaPopover previews one line. Open it to read or edit the full text. Enter adds a line. Click outside to commit or press Escape to discard your edits. Escape also works when the panel has focus and restores the latest external value. Changing `readOnly` or enabling `disabled` closes the editor without committing. The app keeps its current value. Use TextArea to submit text by `name`.',
    example:
      'import { useState } from \'react\'\nimport { TextArea, TextAreaPopover } from \'@quarelle/ui\'\n\nfunction Bio({ initial }: { initial: string }) {\n  const [value, setValue] = useState(initial)\n  const [saved, setSaved] = useState(initial)\n  return (\n    <>\n      <TextAreaPopover\n        label="Information for other participants"\n        value={value}\n        onValueChange={setValue}\n        onValueCommitted={setSaved}\n        width={360}\n        maxHeight={260}\n        rows={6}\n      />\n      <TextArea label="Committed" value={saved} readOnly />\n    </>\n  )\n}',
  }),
  form: guide.state({
    title: { ru: 'Отправка и сброс', en: 'Submit and reset' },
    description:
      'Set `name` to submit text with line breaks. This example requires at least five characters. After `form.reset()`, `FormData` immediately reflects `defaultValue`. For a controlled field, restore `value` in `onReset`. Clicking Reset discards the edit without committing it. Calling `preventDefault()` in `onReset` keeps the edit.',
    example:
      'import { Form, TextArea } from \'@quarelle/ui\'\n\n<Form>\n  <TextArea label="About me" name="bio" defaultValue="I design interfaces." required minLength={5} />\n  <button type="submit">Save</button>\n  <button type="reset">Reset</button>\n</Form>',
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка приложения', en: 'Application error' },
    description:
      'If profile rules prohibit links, pass the reason through `error`. Remove the link from the bio. An active error blocks both commit and submission.',
    example:
      "import { useState } from 'react'\nimport { TextArea } from '@quarelle/ui'\n\nfunction Bio() {\n  const [bio, setBio] = useState('I design interfaces. https://example.com')\n  const error = /https?:\\/\\//i.test(bio) ? 'Remove the link from your bio.' : undefined\n\n  return (\n    <TextArea label=\"About me\"\n      value={bio}\n      onValueChange={setBio}\n      error={error}\n    />\n  )\n}",
  }),
  readOnly: guide.state({
    title: { ru: 'Только для чтения', en: 'Read only' },
    description:
      'Read-only text can be selected and copied. Click the preview or press Enter or Space to open TextAreaPopover. Press Escape to close it.',
    example:
      'import { TextArea, TextAreaPopover } from \'@quarelle/ui\'\n\nconst bio = \'I design interfaces.\\nI help teams build design systems.\\nI write about typography.\\nIn my free time I photograph the city.\'\n\n;<>\n  <TextArea label="About me" value={bio} readOnly />\n  <TextAreaPopover label="About me in a popover" value={bio} readOnly />\n</>',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description:
      'Disable the field when the bio does not apply. The browser skips it during keyboard navigation and form submission.',
    example:
      'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea label="About me" defaultValue="I design interfaces." disabled />',
  }),
} satisfies DocsStates

export const api = uiPages.TextArea
