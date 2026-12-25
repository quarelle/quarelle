import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Bubble.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const example = (
  <Source
    language="tsx"
    code={`import { Bubble } from '@quarelle/ui'

export function RowCount({ count }: { count: number }) {
  return <Bubble>{count}</Bubble>
}`}
  />
)

const dot = (
  label: string,
  all: string,
) => `import { Funnel } from 'lucide-react'

<>
  <IconButton
    label="${label}"
    active={active}
    aria-pressed={active}
    onClick={() => setActive(!active)}
  >
    <Funnel />
  </IconButton>
  <span>{active ? '${label}' : '${all}'}</span>
</>`

const count = (prefix: string) => `import { Funnel } from 'lucide-react'

const label = '${prefix}' + count

return (
  <>
    <Bubble tone="active" max={Infinity}>{count}</Bubble>
    <IconButton
      active
      count={count}
      label={count > 99 ? label + ' · 99+' : label}
      tooltip={label}
      onClick={openFilters}
    >
      <Funnel />
    </IconButton>
  </>
)`

const limit = `import { Bubble } from '@quarelle/ui'

export function BalanceChange({ delta }: { delta: number }) {
  return <Bubble max={999}>{delta}</Bubble>
}`

const compact = `import { Bubble } from '@quarelle/ui'

export function BalanceChange({ delta }: { delta: number }) {
  return <Bubble compact lang="ru">{delta}</Bubble>
}`

const variantCode = () => (
  <Source
    language="tsx"
    code={`<>
  <Bubble size="dot" tone="active" />
  <Bubble tone="draft">3</Bubble>
  <Bubble tone="error" max={999}>128</Bubble>
</>`}
  />
)

export const bubbleDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A badge shows a status or count next to an interface element.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: example,
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode(),
  },
  variants: guide.variants,
  accent: {
    ru: guide.variant('accent'),
    en: 'The default tone for a count, such as the number of selected rows.',
  },
  active: {
    ru: guide.variant('active'),
    en: 'A setting is in effect, such as a filter applied to a list.',
  },
  draft: {
    ru: guide.variant('draft'),
    en: 'Changes have yet to be applied.',
  },
  error: {
    ru: guide.variant('error'),
    en: 'Errors are present. A count can show how many.',
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  dot: guide.state({
    title: { ru: 'Точка', en: 'Dot' },
    description:
      'Use `size="dot"` without `children` to indicate a state. For example, a dot on a filter button can indicate that only some orders are visible.',
    example: dot('Open orders only', 'All orders'),
  }),
  count: guide.state({
    title: { ru: 'Счётчик', en: 'Count' },
    description:
      'Show a count when the quantity matters to a decision. For example, users may want to know how many filters they will clear. If a button abbreviates the count, include the exact number in its tooltip and accessible name.',
    example: count('Active filters, total '),
  }),
  limit: guide.state({
    title: { ru: 'Ограничение значения', en: 'Count limit' },
    description:
      'Use `max` to set the threshold. Values above 99 display as “99+” by default. Negative numbers remain intact. Set `max={Infinity}` to show the full value.',
    example: limit,
  }),
  compact: guide.state({
    title: { ru: 'Компактная запись', en: 'Compact notation' },
    description:
      'Use `compact` when an approximate magnitude is enough. The displayed value rounds to at most one decimal place. Screen readers get the exact number. An explicit `lang` overrides the regional format from `UiLocaleProvider` and the inherited language. Compact formatting ignores `max`.',
    example: compact.replace('lang="ru"', 'lang="en"'),
  }),
  overflow: guide.state({
    title: { ru: 'В узкой строке', en: 'Narrow rows' },
    description:
      'The dot and count keep their width when space is tight. Let the adjacent label wrap. If the number itself is too wide, choose `max` or `compact` with the language and sign in mind.',
    example: `<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  <span>Messages this week</span>
  <Bubble compact lang="en">{1250}</Bubble>
</div>`,
  }),
} satisfies DocsStates

export const api = uiPages.Bubble
