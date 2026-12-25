import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Stub.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const stubDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A placeholder explains why content is missing and what the user can do next.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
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
    ru: guide.description('Композиция'),
    en: 'Choose `EmptyState` for an empty result or `LoadErrorState` for an initial load failure. Each includes its own illustration. To supply your own, pass `media` to `Stub`.',
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Choose Default for a page or table. Compact uses tighter spacing, smaller text and a smaller illustration for panels and popovers.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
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
  retry: guide.state({
    title: { ru: 'Ошибка загрузки и повтор', en: 'Load error and retry' },
    description:
      'If loading fails, name the missing content in the title and explain the cause in the description. Offer a retry only when the request can run again.',
    example:
      '<LoadErrorState title="Could not load documents" description="The server timed out." retryLabel="Retry" onRetry={reload} pending={pending} />',
  }),
  description: guide.state({
    title: {
      ru: 'Длинный заголовок, описание и действие',
      en: 'Long titles, descriptions and actions',
    },
    description:
      'The title and button label wrap in full. The description shows up to two lines. Hover over clipped text or press Tab to focus it and read the full message. Escape closes the tooltip. If the text becomes shorter, focus stays on it. Press Tab again to reach the action. If the description fits, Tab goes straight to the action.',
    example:
      '<LoadErrorState\n  size="compact"\n  style={{ width: 220, height: 140 }}\n  title="Could not load documents from the shared project folder"\n  description={reason}\n  retryLabel="Try loading the documents again"\n  onRetry={reload}\n  pending={pending}\n/>',
  }),
  responsive: guide.state({
    title: { ru: 'Нехватка места', en: 'Limited space' },
    description:
      'When the container is too narrow or too short, the illustration disappears. The title, description and button move to the center together. They move back to make room for the illustration when it fits again. If scrolling is needed, the content moves into place immediately.',
    example:
      '<LoadErrorState\n  style={{ width, height }}\n  title="Could not load documents"\n  description="The server timed out."\n  retryLabel="Retry"\n  onRetry={reload}\n  pending={pending}\n/>',
  }),
} satisfies DocsStates

export const api = uiPages.Stub
