import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'

export const triggerDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'SelectTrigger показывает текущее значение и служит кнопкой для открытия собственного списка.',
    en: 'SelectTrigger displays the current value and opens a custom list when wired to a list controller.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { SelectTrigger } from \'@quarelle/ui\'\n\n<SelectTrigger aria-haspopup="listbox" aria-expanded={open} onClick={toggleList}>\n  {language}\n</SelectTrigger>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { SelectTrigger } from \'@quarelle/ui\'\n\n<SelectTrigger aria-haspopup="listbox" aria-expanded={open} onClick={toggleList}>\n  {language}\n</SelectTrigger>'
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Outline выделяет границы поля. Ghost подходит для панели инструментов, где элементы уже разделены отступами.',
    en: 'Outline defines the field boundary. Ghost fits a toolbar where spacing already separates the controls.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<>\n  <SelectTrigger onClick={openList}>{language}</SelectTrigger>\n  <SelectTrigger variant="ghost" start={<Languages />} onClick={openList}>\n    {language}\n  </SelectTrigger>\n</>'
        }
      />
    ),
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
  start: {
    title: { ru: 'Значок языка', en: 'Language icon' },
    description: {
      ru: 'В Ghost передайте значок через `start`. Оставьте название языка в подписи, чтобы выбор был понятен без значка.',
      en: 'In Ghost, pass an icon through `start`. Keep the language name visible so the selection is clear without the icon.',
    },
    example: {
      ru: '<SelectTrigger variant="ghost" start={<Languages />}>\n  {language}\n</SelectTrigger>',
      en: '<SelectTrigger variant="ghost" start={<Languages />}>\n  {language}\n</SelectTrigger>',
    },
  },
  overflow: {
    title: { ru: 'Длинное значение', en: 'Long values' },
    description: {
      ru: 'Дайте кнопке достаточно места для выбранного названия. Если ширина ограничена, в Outline и Ghost сокращается только текст. Чтобы прочитать его целиком при наведении, переходе по Tab или удержании полсекунды, оберните кнопку в `Tooltip` с `overflowOnly`. Отключайте подсказку, пока открыт список.',
      en: 'Allow enough room for the selected name. When space is limited, only the text is truncated in both Outline and Ghost. Wrap the trigger in a `Tooltip` with `overflowOnly` to reveal the full name on hover, keyboard focus or a half-second hold. Disable the tooltip while the list is open.',
    },
    example: {
      ru: '<Tooltip title={language} side="right" overflowOnly disabled={open}>\n  <SelectTrigger variant="ghost" start={<Languages />} style={{ width: 164 }} onClick={openList}>\n    {language}\n  </SelectTrigger>\n</Tooltip>',
      en: '<Tooltip title={language} side="right" overflowOnly disabled={open}>\n  <SelectTrigger variant="ghost" start={<Languages />} style={{ width: 164 }} onClick={openList}>\n    {language}\n  </SelectTrigger>\n</Tooltip>',
    },
  },
  pending: {
    title: { ru: 'Загрузка списка', en: 'Loading the list' },
    description: {
      ru: 'Пока варианты недоступны, задайте `pending`. Спиннер заменяет стрелку. Кнопка сохраняет фокус. Пока идёт загрузка, щелчок, Enter, пробел и стрелка вниз не открывают список. Escape по-прежнему доступен родительской панели. Атрибуты `aria-busy` и `aria-disabled` сообщают о загрузке и запрете открытия.',
      en: 'Set `pending` while options are unavailable. A spinner replaces the arrow. The trigger keeps focus and exposes `aria-busy` and `aria-disabled`. Click, Enter, Space and Arrow Down cannot open the list. The parent panel can still handle Escape.',
    },
    example: {
      ru: '<SelectTrigger pending={loading} onClick={openList}>{language}</SelectTrigger>',
      en: '<SelectTrigger pending={loading} onClick={openList}>{language}</SelectTrigger>',
    },
  },
  busy: {
    title: { ru: 'Фоновое обновление', en: 'Background refresh' },
    description: {
      ru: 'При `aria-busy` список можно открыть во время обновления. Спиннер занимает место стрелки. Стрелка возвращается при наведении или клавиатурном фокусе.',
      en: 'With `aria-busy`, the list remains available during a refresh. A spinner replaces the arrow until you hover or focus the trigger with the keyboard.',
    },
    example: {
      ru: '<SelectTrigger aria-busy={refreshing} onClick={openList}>{language}</SelectTrigger>',
      en: '<SelectTrigger aria-busy={refreshing} onClick={openList}>{language}</SelectTrigger>',
    },
  },
  disabled: {
    title: { ru: 'Недоступный выбор', en: 'Disabled selection' },
    description: {
      ru: 'Если язык задан администратором, `disabled` запрещает открытие списка и исключает кнопку из обхода по Tab.',
      en: 'When an administrator sets the language, `disabled` prevents opening the list and skips the trigger in the tab order.',
    },
    example: {
      ru: '<SelectTrigger disabled>{language}</SelectTrigger>',
      en: '<SelectTrigger disabled>{language}</SelectTrigger>',
    },
  },
  keyboard: {
    title: { ru: 'Управление с клавиатуры', en: 'Keyboard navigation' },
    description: {
      ru: 'Откройте список клавишей Enter, выберите язык стрелками и подтвердите клавишей Enter. Escape закрывает список без изменения выбора. За навигацию и возврат фокуса отвечает список.',
      en: 'Press Enter to open the list, move with the arrow keys and press Enter to select a language. Escape closes without changing the selection. The list manages navigation and focus return.',
    },
    example: {
      ru: 'import { Select } from "@base-ui/react/select"\nimport { Languages } from "lucide-react"\nimport { SelectTrigger } from "@quarelle/ui"\n\n<Select.Trigger render={<SelectTrigger variant="ghost" start={<Languages />} />} aria-label={`Язык, ${language}`}>\n  {language}\n</Select.Trigger>',
      en: 'import { Select } from "@base-ui/react/select"\nimport { Languages } from "lucide-react"\nimport { SelectTrigger } from "@quarelle/ui"\n\n<Select.Trigger render={<SelectTrigger variant="ghost" start={<Languages />} />} aria-label={`Language, ${language}`}>\n  {language}\n</Select.Trigger>',
    },
  },
} satisfies DocsStates
export const api = {
  SelectTrigger: {
    variant: ['Оформление кнопки.', 'Trigger appearance.', "'outline'"],
    children: ['Текущее значение.', 'Current value.'],
    start: [
      'Значок перед значением. Доступен только при явном `variant="ghost"`.',
      'Leading decoration. Requires explicit `variant="ghost"`.',
    ],
    pending: [
      'Показать ожидание и блокировать открытие.',
      'Show progress and block opening.',
      'false',
    ],
    disabled: [
      'Отключить кнопку и пропустить её при обходе по Tab.',
      'Disable the trigger and skip it in the tab order.',
      'false',
    ],
    type: [
      'Поведение кнопки в форме.',
      'Button behavior in a form.',
      "'button'",
    ],
    onClick: ['Обработчик нажатия.', 'Press handler.'],
    'aria-busy': [
      'Показать фоновое обновление с доступным списком.',
      'Indicate a refresh while keeping the list available.',
    ],
    'aria-expanded': ['Открыт ли список.', 'Whether the list is open.'],
    'aria-haspopup': ['Тип открываемой панели.', 'Type of popup.'],
    'aria-label': [
      'Доступное имя с назначением и текущим значением.',
      'Accessible name including purpose and current value.',
    ],
  },
} satisfies ApiSections
