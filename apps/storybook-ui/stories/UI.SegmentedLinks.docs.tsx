import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/SegmentedLinks.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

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
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Segmented links let people navigate between related pages and show their current location.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: usage('Reports', 'Home', 'Orders', 'Stock'),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Reports'),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'The highlight can identify the current page or a broader section. Use `Segments` to change a setting without navigating away.',
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: guide.state({
    title: { ru: 'Если подпись не помещается', en: 'When a label overflows' },
    description:
      'The longest label sets the width of each segment. Allow enough space for page names in every language. When space is limited, hover over a clipped link or press Tab to focus it and read the full name. Keep links distinct without relying on tooltips. Use a list of links that can wrap for long names.',
    example: `<div style={{ maxWidth: 240 }}>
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
  }),
  keyboard: guide.state({
    title: { ru: 'Фокус и переход', en: 'Focus and navigation' },
    description:
      'Tab and Shift+Tab move focus between links. The current page stays highlighted until the user follows another link with Enter.',
    example: `<ReportNavigation path="/reports/" />`,
  }),
  section: guide.state({
    title: { ru: 'Текущий раздел', en: 'Current section' },
    description:
      'Use `aria-current="page"` for the current page. On a nested page, you can highlight its parent section by passing the section address to `currentHref` and setting `aria-current="location"`.',
    example: `<SegmentedLinks
  aria-label="Reports"
  aria-current="location"
  currentHref="/reports/orders/"
  options={pages}
/>`,
  }),
  unmatched: guide.state({
    title: { ru: 'Нет текущей ссылки', en: 'No matching link' },
    description:
      'When `currentHref` matches none of the links, the group has no highlight. This keeps navigation available on pages without a corresponding link.',
    example: `<SegmentedLinks
  aria-label="Reports"
  currentHref="/reports/search/"
  options={pages}
/>`,
  }),
} satisfies DocsStates

export const api = uiPages.SegmentedLinks
