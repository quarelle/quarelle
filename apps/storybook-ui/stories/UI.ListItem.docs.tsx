import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/ListItem.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const listItemDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'ListItem groups the title, description and actions of a single list entry.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { ListItem } from \'@quarelle/ui\'\n\n<ListItem title="Project plan">Updated today</ListItem>'
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Use a title and description for a read-only entry. Add a primary action to open it and separate buttons for other commands.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<ListItem\n  start={<FileText size={16} />}\n  title="Project plan"\n  end={<time>14:30</time>}\n  onAction={openDocument}\n>\n  Updated today\n</ListItem>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: guide.state({
    title: { ru: 'Длинный заголовок', en: 'Long titles' },
    description:
      'Leave room for the time and action button. Clicking any line of the title opens the item.',
    example:
      '<ListItem\n  title="Launch plan for the new version of the app"\n  end={<time>14:30</time>}\n  actions={favoriteButton}\n  onAction={openDocument}\n/>',
  }),

  actions: guide.state({
    title: { ru: 'Независимые действия', en: 'Independent actions' },
    description:
      'The secondary button works independently of the primary action. Press the star to mark the document as a favorite without opening it. Tab moves between buttons. Enter and Space activate the focused button.',
    example:
      'import { IconButton, ListItem } from \'@quarelle/ui\'\nimport { Star } from \'lucide-react\'\n\n<ListItem\n  title="Project plan"\n  onAction={openDocument}\n  actions={\n    <IconButton\n      size="compact"\n      shape="square"\n      label="Favorite"\n      aria-pressed={favorite}\n      onClick={() => setFavorite(value => !value)}\n    >\n      <Star fill={favorite ? \'currentColor\' : \'none\'} />\n    </IconButton>\n  }\n>\n  Updated today\n</ListItem>',
  }),
} satisfies DocsStates

export const api = uiPages.ListItem
