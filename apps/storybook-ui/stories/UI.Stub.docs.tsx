import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'

export const stubDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Заглушка объясняет, почему в области содержимого нет данных и что пользователь может сделать дальше.',
    en: 'A placeholder explains why content is missing and what the user can do next.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={`import { EmptyState } from '@quarelle/ui'

export function EmptyDocuments() {
  return <EmptyState title="Нет документов" />
}`}
      />
    ),
    en: (
      <Source
        language="tsx"
        code={`import { EmptyState } from '@quarelle/ui'

export function EmptyDocuments() {
  return <EmptyState title="No documents" />
}`}
      />
    ),
  },
  presets: {
    ru: 'Для пустого результата выберите `EmptyState`, для ошибки первой загрузки — `LoadErrorState`. Оба компонента добавляют подходящую иллюстрацию. Чтобы передать свою, используйте `Stub` с `media`.',
    en: 'Choose `EmptyState` for an empty result or `LoadErrorState` for an initial load failure. Each includes its own illustration. To supply your own, pass `media` to `Stub`.',
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Default подходит для страницы или таблицы. В панели или поповере выберите Compact с меньшими отступами, шрифтом и иллюстрацией.',
    en: 'Choose Default for a page or table. Compact uses tighter spacing, smaller text and a smaller illustration for panels and popovers.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<>\n  <EmptyState title="Нет документов" />\n  <EmptyState title="Нет документов" size="compact" />\n</>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <EmptyState title="No documents" />\n  <EmptyState title="No documents" size="compact" />\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  retry: {
    title: { ru: 'Ошибка загрузки и повтор', en: 'Load error and retry' },
    description: {
      ru: 'Если данные не загрузились, укажите в заголовке, что не удалось получить. В описании поясните причину. Предлагайте повтор, только когда запрос можно отправить снова.',
      en: 'If loading fails, name the missing content in the title and explain the cause in the description. Offer a retry only when the request can run again.',
    },
    example: {
      ru: '<LoadErrorState title="Не удалось загрузить документы" description="Сервер не ответил вовремя." retryLabel="Повторить" onRetry={reload} pending={pending} />',
      en: '<LoadErrorState title="Could not load documents" description="The server timed out." retryLabel="Retry" onRetry={reload} pending={pending} />',
    },
  },
  description: {
    title: {
      ru: 'Длинный заголовок, описание и действие',
      en: 'Long titles, descriptions and actions',
    },
    description: {
      ru: 'Заголовок и подпись кнопки переносятся целиком. В описании видны до двух строк. Если текст обрезан, наведите на него указатель или перейдите к нему клавишей Tab. Escape закроет подсказку, следующий Tab переведёт фокус на кнопку. Если текст стал короче, текущий фокус останется на описании. Если описание помещается, Tab сразу переходит к действию.',
      en: 'The title and button label wrap in full. The description shows up to two lines. Hover over clipped text or press Tab to focus it and read the full message. Escape closes the tooltip. If the text becomes shorter, focus stays on it. Press Tab again to reach the action. If the description fits, Tab goes straight to the action.',
    },
    example: {
      ru: '<LoadErrorState\n  size="compact"\n  style={{ width: 220, height: 140 }}\n  title="Не удалось загрузить документы из общей папки проекта"\n  description={reason}\n  retryLabel="Повторить загрузку документов"\n  onRetry={reload}\n  pending={pending}\n/>',
      en: '<LoadErrorState\n  size="compact"\n  style={{ width: 220, height: 140 }}\n  title="Could not load documents from the shared project folder"\n  description={reason}\n  retryLabel="Try loading the documents again"\n  onRetry={reload}\n  pending={pending}\n/>',
    },
  },
  responsive: {
    title: { ru: 'Нехватка места', en: 'Limited space' },
    description: {
      ru: 'Если по ширине или высоте не хватает места, иллюстрация исчезает целиком. Заголовок, описание и кнопка вместе смещаются к центру. Когда место появится, они освободят пространство для рисунка. Если нужна прокрутка, содержимое сразу занимает конечное положение.',
      en: 'When the container is too narrow or too short, the illustration disappears. The title, description and button move to the center together. They move back to make room for the illustration when it fits again. If scrolling is needed, the content moves into place immediately.',
    },
    example: {
      ru: '<LoadErrorState\n  style={{ width, height }}\n  title="Не удалось загрузить документы"\n  description="Сервер не ответил вовремя."\n  retryLabel="Повторить"\n  onRetry={reload}\n  pending={pending}\n/>',
      en: '<LoadErrorState\n  style={{ width, height }}\n  title="Could not load documents"\n  description="The server timed out."\n  retryLabel="Retry"\n  onRetry={reload}\n  pending={pending}\n/>',
    },
  },
} satisfies DocsStates

const fields = {
  title: [
    'Обязательный заголовок, который объясняет состояние.',
    'Required title describing the current state.',
  ],
  description: [
    'Причина или следующий шаг. Видны до двух строк.',
    'Cause or next step. Shows up to two lines.',
  ],
  media: [
    'Декоративная иллюстрация. Скрывается при нехватке места.',
    'Decorative illustration. Hidden when space is limited.',
  ],
  action: [
    'Действие, доступное в этом состоянии.',
    'Action available in this state.',
  ],
  size: [
    'Размер иллюстрации, текста и отступов.',
    'Illustration size, typography and spacing.',
    "'default'",
  ],
} satisfies ApiSections['Stub']

const common = {
  title: fields.title,
  description: fields.description,
  size: fields.size,
}
export const api = {
  Stub: fields,
  EmptyState: { ...common, action: fields.action },
  LoadErrorState: {
    ...common,
    retryLabel: [
      'Подпись повтора. Передайте вместе с onRetry.',
      'Retry label. Supply it with onRetry.',
    ],
    onRetry: ['Запускает повторный запрос.', 'Starts a new request.'],
    pending: [
      'Блокирует повтор, пока идёт запрос.',
      'Blocks another retry during a request.',
      'false',
    ],
    retryTestId: [
      'Идентификатор кнопки для тестов.',
      'Test ID of the retry button.',
    ],
  },
} satisfies ApiSections
