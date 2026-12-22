import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

const usage = (
  name: string,
  overview: string,
  orders: string,
  stock: string,
) => (
  <Source
    language="tsx"
    code={`import { SegmentedLinks } from '@quarelle/ui'

const pages = [
  { href: '/reports/', label: '${overview}' },
  { href: '/reports/orders/', label: '${orders}' },
  { href: '/reports/stock/', label: '${stock}' },
]

export function ReportNavigation({ path }: { path: string }) {
  return (
    <SegmentedLinks
      aria-label="${name}"
      currentHref={path}
      options={pages}
    />
  )
}`}
  />
)
const variantCode = (label1: string) => (
  <Source
    language="tsx"
    code={`<SegmentedLinks
  aria-label="${label1}"
  options={pages}
  currentHref={sectionHref ?? path}
  aria-current={sectionHref ? 'location' : 'page'}
/>`}
  />
)

export const linksDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Сегментированные ссылки позволяют переходить между связанными страницами и показывают текущее положение в разделе.',
    en: 'Segmented links let people navigate between related pages and show their current location.',
  },
  example: {
    ru: usage('Отчёты', 'Обзор', 'Заказы', 'Склад'),
    en: usage('Reports', 'Home', 'Orders', 'Stock'),
  },
  variantCode: { ru: variantCode('Отчёты'), en: variantCode('Reports') },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Выделение может обозначать текущую страницу или целый раздел. Для изменения настройки без перехода на другую страницу используйте `Segments`.',
    en: 'The highlight can identify the current page or a broader section. Use `Segments` to change a setting without navigating away.',
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: {
    title: { ru: 'Если подпись не помещается', en: 'When a label overflows' },
    description: {
      ru: 'Ширину каждого сегмента задаёт самая длинная подпись. Оставляйте место для полных названий страниц на всех языках. Если ширина ограничена, наведите указатель на сокращённую ссылку или перейдите к ней клавишей Tab, чтобы прочитать название целиком. Ссылки должны различаться без подсказки. Для длинных названий используйте список ссылок с переносом текста.',
      en: 'The longest label sets the width of each segment. Allow enough space for page names in every language. When space is limited, hover over a clipped link or press Tab to focus it and read the full name. Keep links distinct without relying on tooltips. Use a list of links that can wrap for long names.',
    },
    example: {
      ru: `<div style={{ maxWidth: 240 }}>
  <SegmentedLinks
    aria-label="Отчёты"
    currentHref={path}
    options={[
      { href: '/reports/', label: 'Отчёт за июнь' },
      { href: '/reports/orders/', label: 'Заказы за июнь' },
      { href: '/reports/stock/', label: 'Остатки на 30 июня' },
    ]}
  />
</div>`,
      en: `<div style={{ maxWidth: 240 }}>
  <SegmentedLinks
    aria-label="Reports"
    currentHref={path}
    options={[
      { href: '/reports/', label: 'June report' },
      { href: '/reports/orders/', label: 'Orders in June' },
      { href: '/reports/stock/', label: 'Stock on June 30' },
    ]}
  />
</div>`,
    },
  },
  keyboard: {
    title: { ru: 'Фокус и переход', en: 'Focus and navigation' },
    description: {
      ru: 'Tab и Shift+Tab перемещают фокус между ссылками. Текущая страница остаётся выделенной, пока пользователь не откроет другую ссылку клавишей Enter.',
      en: 'Tab and Shift+Tab move focus between links. The current page stays highlighted until the user follows another link with Enter.',
    },
    example: {
      ru: `<ReportNavigation path="/reports/" />`,
      en: `<ReportNavigation path="/reports/" />`,
    },
  },
  section: {
    title: { ru: 'Текущий раздел', en: 'Current section' },
    description: {
      ru: 'Для текущей страницы используйте `aria-current="page"`. Если открыта вложенная страница, можно выделить родительский раздел. Для этого передайте его адрес в `currentHref` и задайте `aria-current="location"`.',
      en: 'Use `aria-current="page"` for the current page. On a nested page, you can highlight its parent section by passing the section address to `currentHref` and setting `aria-current="location"`.',
    },
    example: {
      ru: `<SegmentedLinks
  aria-label="Отчёты"
  aria-current="location"
  currentHref="/reports/orders/"
  options={pages}
/>`,
      en: `<SegmentedLinks
  aria-label="Reports"
  aria-current="location"
  currentHref="/reports/orders/"
  options={pages}
/>`,
    },
  },
  unmatched: {
    title: { ru: 'Нет текущей ссылки', en: 'No matching link' },
    description: {
      ru: 'Если `currentHref` не совпадает с адресом ни одной ссылки, выделения нет. Это позволяет сохранить навигацию на странице, у которой нет собственного пункта в группе.',
      en: 'When `currentHref` matches none of the links, the group has no highlight. This keeps navigation available on pages without a corresponding link.',
    },
    example: {
      ru: `<SegmentedLinks
  aria-label="Отчёты"
  currentHref="/reports/search/"
  options={pages}
/>`,
      en: `<SegmentedLinks
  aria-label="Reports"
  currentHref="/reports/search/"
  options={pages}
/>`,
    },
  },
} satisfies DocsStates

export const api = {
  SegmentedLinks: {
    'aria-label': [
      'Доступное имя области навигации.',
      'Accessible name of the navigation region.',
    ],
    currentHref: [
      'Адрес текущей ссылки. Должен совпадать с href нужного пункта.',
      'Current address. Match it to the href of the active link.',
    ],
    options: ['Ссылки в порядке отображения.', 'Links in display order.'],
    'aria-current': [
      'Выберите page для страницы, location для позиции внутри неё.',
      'Use page for a page or location for a position within it.',
      "'page'",
    ],
  },
  LinkOption: {
    href: field.link.href,
    label: ['Видимый текст ссылки.', 'Visible link text.'],
    onClick: field.link.onClick,
  },
} satisfies ApiSections
