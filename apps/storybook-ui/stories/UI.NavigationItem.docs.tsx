import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/NavigationItem.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const navigationItemDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'NavigationItem shows the current setting and opens the section where it can be changed.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { NavigationItem } from '@quarelle/ui'\n\nfunction LanguageSection() {\n  const [inside, setInside] = useState(false)\n  return (\n    <NavigationItem\n      title={inside ? 'Back to settings' : 'Language'}\n      value={inside ? undefined : 'English'}\n      direction={inside ? 'back' : 'forward'}\n      onAction={() => setInside(current => !current)}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Press the row with an arrow to enter the section and go back. Unavailable destinations remain focusable. Focus the row with Tab, hover or touch and hold for half a second to read a clipped value. In a static row, only a clipped value receives Tab focus.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <NavigationItem\n    title="Language"\n    value="English"\n    disabled\n    onAction={openLanguages}\n  />\n  <NavigationItem title="Language" value="English" />\n  <NavigationItem\n    title="Language"\n    value="English (United Kingdom)"\n    onAction={openLanguages}\n  />\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: guide.state({
    title: { ru: 'Длинный заголовок', en: 'Long titles' },
    description:
      'The section title wraps while the current value and arrow stay beside it.',
    example:
      '<NavigationItem\n  title="Language for email notifications"\n  value="English"\n  onAction={openLanguages}\n/>',
  }),
} satisfies DocsStates

export const api = uiPages.NavigationItem
