import { uiPages } from '../../../tools/docs/ui-reference'
import type { DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/SearchField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

import { Source } from '@storybook/addon-docs/blocks'
export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'SearchField lets users search as they type or press Enter to search.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { SearchField } from \'@quarelle/ui\'\n\n<SearchField label="Search cities" onSearch={findCity} />'
        }
      />
    ),
  },
  states: { ru: 'Состояния', en: 'States' },
  empty: {
    ru: guide.description('Очистка'),
    en: 'The clear button appears as you type. Click it or press Escape to clear and keep focus. When empty, Escape is available to the parent panel.',
  },
  plain: {
    ru: guide.description('Значок поиска'),
    en: 'The search icon is optional. Read-only and disabled fields have no clear button.',
  },
  overflow: {
    ru: guide.description('Длинный запрос'),
    en: 'Move the caret to read a long query in a narrow field.',
  },
  behavior: { ru: 'Поведение', en: 'Behavior' },
  live: {
    ru: guide.description('Поиск при вводе'),
    en: 'Type part of a name. onValueChange filters immediately. For remote searches debounce only the network request. Show progress and errors with the results.',
  },
  submit: {
    ru: guide.description('Поиск по Enter'),
    en: 'Press Enter to run onSearch. Clear and press Enter again to show all cities. Leaving the field does not run a search.',
  },
  form: {
    ru: guide.description('Поиск в форме'),
    en: 'Without onSearch, Enter submits the form. Enter a city, press Enter, then reset. Reset leaves the last submitted query unchanged.',
  },
} satisfies Record<string, DocsTranslation>

export const api = uiPages.SearchField
