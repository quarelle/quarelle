import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const navigationItemDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'NavigationItem показывает текущее значение настройки и открывает раздел, где его можно изменить.',
    en: 'NavigationItem shows the current setting and opens the section where it can be changed.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { NavigationItem } from '@quarelle/ui'\n\nfunction LanguageSection() {\n  const [inside, setInside] = useState(false)\n  return (\n    <NavigationItem\n      title={inside ? 'Назад к настройкам' : 'Язык'}\n      value={inside ? undefined : 'Русский'}\n      direction={inside ? 'back' : 'forward'}\n      onAction={() => setInside(current => !current)}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { NavigationItem } from '@quarelle/ui'\n\nfunction LanguageSection() {\n  const [inside, setInside] = useState(false)\n  return (\n    <NavigationItem\n      title={inside ? 'Back to settings' : 'Language'}\n      value={inside ? undefined : 'English'}\n      direction={inside ? 'back' : 'forward'}\n      onAction={() => setInside(current => !current)}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Нажмите на строку со стрелкой, чтобы перейти в раздел и вернуться назад. Недоступный переход сохраняет фокус с клавиатуры. Чтобы прочитать сокращённое значение, перейдите к строке клавишей Tab, наведите указатель или удерживайте значение полсекунды. В статичной строке Tab останавливается только на обрезанном значении.',
    en: 'Press the row with an arrow to enter the section and go back. Unavailable destinations remain focusable. Focus the row with Tab, hover or touch and hold for half a second to read a clipped value. In a static row, only a clipped value receives Tab focus.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<NavigationItem\n  title="Язык"\n  value="Русский"\n  disabled\n  onAction={openLanguages}\n/>\n<NavigationItem title="Язык" value="Русский" />\n<NavigationItem\n  title="Язык"\n  value="Английский (Великобритания)"\n  onAction={openLanguages}\n/>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          '<NavigationItem\n  title="Language"\n  value="English"\n  disabled\n  onAction={openLanguages}\n/>\n<NavigationItem title="Language" value="English" />\n<NavigationItem\n  title="Language"\n  value="English (United Kingdom)"\n  onAction={openLanguages}\n/>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: {
    title: { ru: 'Длинный заголовок', en: 'Long titles' },
    description: {
      ru: 'Название раздела переносится на следующую строку. Короткое текущее значение и стрелка остаются рядом с названием.',
      en: 'The section title wraps while the current value and arrow stay beside it.',
    },
    example: {
      ru: '<NavigationItem\n  title="Язык уведомлений по электронной почте"\n  value="Русский"\n  onAction={openLanguages}\n/>',
      en: '<NavigationItem\n  title="Language for email notifications"\n  value="English"\n  onAction={openLanguages}\n/>',
    },
  },
} satisfies DocsStates
export const api = {
  NavigationItem: {
    title: ['Название раздела.', 'Section name.'],
    description: [
      'Пояснение под названием.',
      'Additional text below the title.',
    ],
    start: [
      'Декоративный элемент перед названием.',
      'Decorative content before the title.',
    ],
    value: [
      'Текущее значение. При обрезке полный текст доступен в подсказке.',
      'Current value. A tooltip reveals truncated text.',
    ],
    direction: [
      'forward показывает стрелку справа, back — стрелку возврата слева.',
      'Use forward for a trailing arrow or back for a leading return arrow.',
    ],
    onAction: [
      'Открывает раздел или возвращает назад. Без обработчика строка отображает только информацию.',
      'Opens a section or goes back. Omit for a static row.',
    ],
    disabled: [
      'Блокирует переход и скрывает стрелку. Кнопка сохраняет фокус.',
      'Blocks navigation and hides the arrow. The button remains focusable.',
    ],
  },
} satisfies ApiSections
