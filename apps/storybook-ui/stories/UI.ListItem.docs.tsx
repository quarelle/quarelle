import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const listItemDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'ListItem объединяет заголовок, описание и действия одной записи списка.',
    en: 'ListItem groups the title, description and actions of a single list entry.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { ListItem } from \'@quarelle/ui\'\n\n<ListItem title="План проекта">Обновлён сегодня</ListItem>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { ListItem } from \'@quarelle/ui\'\n\n<ListItem title="Project plan">Updated today</ListItem>'
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Для чтения достаточно заголовка и описания. Если запись можно открыть, задайте основное действие. Для других команд добавьте отдельные кнопки.',
    en: 'Use a title and description for a read-only entry. Add a primary action to open it and separate buttons for other commands.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<ListItem\n  start={<FileText size={16} />}\n  title="План проекта"\n  end={<time>14:30</time>}\n  onAction={openDocument}\n>\n  Обновлён сегодня\n</ListItem>'
        }
      />
    ),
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
  longLabel: {
    title: { ru: 'Длинный заголовок', en: 'Long titles' },
    description: {
      ru: 'Оставьте место для времени и кнопки действия. Нажатие на любую строку заголовка открывает запись.',
      en: 'Leave room for the time and action button. Clicking any line of the title opens the item.',
    },
    example: {
      ru: '<ListItem\n  title="План запуска новой версии приложения"\n  end={<time>14:30</time>}\n  actions={favoriteButton}\n  onAction={openDocument}\n/>',
      en: '<ListItem\n  title="Launch plan for the new version of the app"\n  end={<time>14:30</time>}\n  actions={favoriteButton}\n  onAction={openDocument}\n/>',
    },
  },

  actions: {
    title: { ru: 'Независимые действия', en: 'Independent actions' },
    description: {
      ru: 'Дополнительная кнопка работает независимо от основной. Нажмите на звезду, чтобы добавить документ в избранное, не открывая его. Tab переводит фокус между кнопками, Enter и пробел активируют текущую кнопку.',
      en: 'The secondary button works independently of the primary action. Press the star to mark the document as a favorite without opening it. Tab moves between buttons. Enter and Space activate the focused button.',
    },
    example: {
      ru: 'import { IconButton, ListItem } from \'@quarelle/ui\'\nimport { Star } from \'lucide-react\'\n\n<ListItem\n  title="План проекта"\n  onAction={openDocument}\n  actions={\n    <IconButton\n      size="compact"\n      shape="square"\n      label="Избранное"\n      aria-pressed={favorite}\n      onClick={() => setFavorite(value => !value)}\n    >\n      <Star fill={favorite ? \'currentColor\' : \'none\'} />\n    </IconButton>\n  }\n>\n  Обновлён сегодня\n</ListItem>',
      en: 'import { IconButton, ListItem } from \'@quarelle/ui\'\nimport { Star } from \'lucide-react\'\n\n<ListItem\n  title="Project plan"\n  onAction={openDocument}\n  actions={\n    <IconButton\n      size="compact"\n      shape="square"\n      label="Favorite"\n      aria-pressed={favorite}\n      onClick={() => setFavorite(value => !value)}\n    >\n      <Star fill={favorite ? \'currentColor\' : \'none\'} />\n    </IconButton>\n  }\n>\n  Updated today\n</ListItem>',
    },
  },
} satisfies DocsStates
export const api = {
  ListItem: {
    title: [
      'Заголовок и доступное имя основной кнопки.',
      'Title and accessible name of the primary button.',
    ],
    children: ['Описание под заголовком.', 'Description below the title.'],
    start: [
      'Декоративный элемент слева, скрытый от скринридера.',
      'Decorative leading content hidden from screen readers.',
    ],
    end: ['Метаданные перед кнопками.', 'Metadata before the buttons.'],
    actions: [
      'Самостоятельные кнопки с доступными именами.',
      'Independent buttons with accessible names.',
    ],
    onAction: [
      'Добавляет основную кнопку и обрабатывает нажатие на запись.',
      'Adds a primary button and handles activation of the entry.',
    ],
  },
} satisfies ApiSections
