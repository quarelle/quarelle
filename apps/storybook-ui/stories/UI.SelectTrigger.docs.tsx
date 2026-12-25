import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/SelectTrigger.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const triggerDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'SelectTrigger displays the current value and opens a custom list when wired to a list controller.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example(guide.usage.ru)} />,
    en: <Source language="tsx" code={guide.example(guide.usage.ru)} />,
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Outline defines the field boundary. Ghost fits a toolbar where spacing already separates the controls.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <SelectTrigger onClick={openList}>{language}</SelectTrigger>\n  <SelectTrigger variant="ghost" start={<Languages />} onClick={openList}>\n    {language}\n  </SelectTrigger>\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  start: guide.state({
    title: { ru: 'Значок языка', en: 'Language icon' },
    description:
      'In Ghost, pass an icon through `start`. Keep the language name visible so the selection is clear without the icon.',
    example:
      '<SelectTrigger variant="ghost" start={<Languages />}>\n  {language}\n</SelectTrigger>',
  }),
  overflow: guide.state({
    title: { ru: 'Длинное значение', en: 'Long values' },
    description:
      'Allow enough room for the selected name. When space is limited, only the text is truncated in both Outline and Ghost. Wrap the trigger in a `Tooltip` with `overflowOnly` to reveal the full name on hover, keyboard focus or a half-second hold. Disable the tooltip while the list is open.',
    example:
      '<Tooltip title={language} side="right" overflowOnly disabled={open}>\n  <SelectTrigger variant="ghost" start={<Languages />} style={{ width: 164 }} onClick={openList}>\n    {language}\n  </SelectTrigger>\n</Tooltip>',
  }),
  pending: guide.state({
    title: { ru: 'Загрузка списка', en: 'Loading the list' },
    description:
      'Set `pending` while options are unavailable. A spinner replaces the arrow. The trigger keeps focus and exposes `aria-busy` and `aria-disabled`. Click, Enter, Space and Arrow Down cannot open the list. The parent panel can still handle Escape.',
    example:
      '<SelectTrigger pending={loading} onClick={openList}>{language}</SelectTrigger>',
  }),
  busy: guide.state({
    title: { ru: 'Фоновое обновление', en: 'Background refresh' },
    description:
      'With `aria-busy`, the list remains available during a refresh. A spinner replaces the arrow until you hover or focus the trigger with the keyboard.',
    example:
      '<SelectTrigger aria-busy={refreshing} onClick={openList}>{language}</SelectTrigger>',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступный выбор', en: 'Disabled selection' },
    description:
      'When an administrator sets the language, `disabled` prevents opening the list and skips the trigger in the tab order.',
    example: '<SelectTrigger disabled>{language}</SelectTrigger>',
  }),
  keyboard: guide.state({
    title: { ru: 'Управление с клавиатуры', en: 'Keyboard navigation' },
    description:
      'Press Enter to open the list, move with the arrow keys and press Enter to select a language. Escape closes without changing the selection. The list manages navigation and focus return.',
    example:
      'import { Select } from "@base-ui/react/select"\nimport { Languages } from "lucide-react"\nimport { SelectTrigger } from "@quarelle/ui"\n\n<Select.Trigger render={<SelectTrigger variant="ghost" start={<Languages />} />} aria-label={`Language, ${language}`}>\n  {language}\n</Select.Trigger>',
  }),
} satisfies DocsStates

export const api = uiPages.SelectTrigger
