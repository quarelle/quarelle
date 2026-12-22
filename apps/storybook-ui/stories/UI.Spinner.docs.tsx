import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'
const example = (
  <Source
    language="tsx"
    code={"import { Spinner } from '@quarelle/ui'\n\n<Spinner />"}
  />
)
const variantCode = (
  <Source
    language="tsx"
    code={'<Spinner size={12} />\n<Spinner />\n<Spinner size={24} />'}
  />
)
export const spinnerDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Spinner показывает, что операция продолжается, когда её длительность неизвестна.',
    en: 'Spinner indicates that an operation is in progress when its duration is unknown.',
  },
  example: { ru: example, en: example },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Подберите диаметр под соседний текст или иконку. По умолчанию он равен 16 px.',
    en: 'Match the diameter to nearby text or icons. The default is 16 px.',
  },
  variantCode: { ru: variantCode, en: variantCode },
} satisfies Record<string, DocsTranslation>
export const states = {
  label: {
    title: { ru: 'Доступное имя', en: 'Accessible name' },
    description: {
      ru: 'Если статус уже написан рядом, оставьте индикатор декоративным. Когда виден только индикатор, укажите в `label`, какая операция выполняется. Это имя доступно скринридеру и не выводится на экран.',
      en: 'Keep the spinner decorative when nearby text already conveys progress. For a standalone spinner, use `label` to name the operation for screen readers. This name is not displayed on screen.',
    },
    example: {
      ru: '<>\n  <span role="status"><Spinner /> Подготовка файла</span>\n  <Spinner label="Подготовка файла" />\n</>',
      en: '<>\n  <span role="status"><Spinner /> Preparing file</span>\n  <Spinner label="Preparing file" />\n</>',
    },
  },
  longLabel: {
    title: { ru: 'Длинное название процесса', en: 'Long process names' },
    description: {
      ru: 'Начните с действия. Если важно различать несколько файлов, добавьте имя файла и разрешите перенос внутри длинного слова. Оставьте индикатор у первой строки. Для видимого сообщения достаточно одного `role="status"` на общей обёртке.',
      en: 'Start with the action. If people need to distinguish between files, include the file name and allow it to wrap within a long word. Keep the spinner beside the first line. Put a single `role="status"` on the wrapper for the visible message.',
    },
    example: {
      ru: `<span role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
  <Spinner />
  <span style={{ overflowWrap: 'anywhere' }}>Готовим файл {fileName}</span>
</span>`,
      en: `<span role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
  <Spinner />
  <span style={{ overflowWrap: 'anywhere' }}>Preparing {fileName}</span>
</span>`,
    },
  },
} satisfies DocsStates
export const api = {
  Spinner: {
    size: [
      'Диаметр в пикселях. По умолчанию 16.',
      'Diameter in pixels. Defaults to 16.',
    ],
    label: [
      'Доступное имя статуса. Без него индикатор скрыт от скринридеров.',
      'Status name. Omit to hide the spinner from screen readers.',
    ],
  },
} satisfies ApiSections
