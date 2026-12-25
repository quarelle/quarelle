import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Spinner.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const example = (
  <Source
    language="tsx"
    code={"import { Spinner } from '@quarelle/ui'\n\n<Spinner />"}
  />
)
const variantCode = (
  <Source
    language="tsx"
    code={
      '<>\n  <Spinner size={12} />\n  <Spinner />\n  <Spinner size={24} />\n</>'
    }
  />
)
export const spinnerDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Spinner indicates that an operation is in progress when its duration is unknown.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: example,
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Match the diameter to nearby text or icons. The default is 16 px.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode,
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  label: guide.state({
    title: { ru: 'Доступное имя', en: 'Accessible name' },
    description:
      'Keep the spinner decorative when nearby text already conveys progress. For a standalone spinner, use `label` to name the operation for screen readers. This name is not displayed on screen.',
    example:
      '<>\n  <span role="status"><Spinner /> Preparing file</span>\n  <Spinner label="Preparing file" />\n</>',
  }),
  longLabel: guide.state({
    title: { ru: 'Длинное название процесса', en: 'Long process names' },
    description:
      'Start with the action. If people need to distinguish between files, include the file name and allow it to wrap within a long word. Keep the spinner beside the first line. Put a single `role="status"` on the wrapper for the visible message.',
    example: `<span role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
  <Spinner />
  <span style={{ overflowWrap: 'anywhere' }}>Preparing {fileName}</span>
</span>`,
  }),
} satisfies DocsStates

export const api = uiPages.Spinner
