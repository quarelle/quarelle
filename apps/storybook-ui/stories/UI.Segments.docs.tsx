import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Segments.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const usage = (name: string) => (
  <Source
    language="tsx"
    code={`import { useState } from 'react'
import { Segments } from '@quarelle/ui'

export function ExportFormat() {
  const [format, setFormat] = useState('csv')

  return (
    <Segments
      aria-label="${name}"
      value={format}
      onValueChange={setFormat}
      options={[
        { value: 'csv', label: 'CSV' },
        { value: 'xlsx', label: 'XLSX' },
      ]}
    />
  )
}`}
  />
)

const variantCode = (label1: string) => (
  <Source
    language="tsx"
    code={`<Segments
  aria-label="${label1}"
  disabled={exporting}
  value={format}
  onValueChange={setFormat}
  options={[
    { value: 'csv', label: 'CSV' },
    { value: 'json', label: 'JSON', disabled: !canExportJson },
    { value: 'xlsx', label: 'XLSX' },
  ]}
/>`}
  />
)

export const segmentsDocs = {
  accessibilityText: {
    ru: guide.description('Доступность'),
    en: 'Name the group with `aria-label` or reference a visible heading with `aria-labelledby`. Tab enters on the selected available option. If the focused option disappears, focus moves to the selected option or an available neighbor. Arrow keys change the selection.',
  },
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A segmented control presents mutually exclusive options in a single row and highlights the current selection.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: usage('Export format'),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Export format'),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Use segments for short labels that are easy to compare in one row. A radio group works better for longer labels. Choose `SegmentedLinks` when each option leads to a separate page.',
  },
} satisfies Record<string, DocsTranslation>

function example(
  mode: 'disabledOption' | 'disabled' | 'longLabel',
  name: string,
  workbook: string,
) {
  return `<Segments
  aria-label="${name}"
  value={format}
  onValueChange={setFormat}
${mode === 'disabled' ? '  disabled\n' : ''}  options={[
    { value: 'csv', label: 'CSV' },
${mode === 'disabledOption' ? "    { value: 'json', label: 'JSON', disabled: true },\n" : ''}    { value: 'xlsx', label: '${mode === 'longLabel' ? workbook : 'XLSX'}' },
  ]}
/>`
}
const examples = (mode: Parameters<typeof example>[0]) =>
  example(mode, 'Export format', 'Excel workbook (XLSX)')
export const states = {
  disabledOption: guide.state({
    title: { ru: 'Недоступный вариант', en: 'Disabled option' },
    description:
      'Set `disabled` on an individual option to make it unavailable. Arrow keys skip that segment and select the next available one.',
    example: examples('disabledOption'),
  }),
  disabled: guide.state({
    title: { ru: 'Недоступная группа', en: 'Disabled group' },
    description:
      'Set `disabled` on the group to lock the selection temporarily. The selected segment keeps its border. Clicks and arrow keys leave the value unchanged.',
    example: examples('disabled'),
  }),
  longLabel: guide.state({
    title: { ru: 'Если подпись не помещается', en: 'When a label overflows' },
    description:
      'The longest label sets the width of each segment. Allow enough space for every translation. When space is limited, clipped labels end in an ellipsis. Hover or focus a segment with the keyboard to read its full label. Keep options distinct without relying on tooltips. Use a radio group for long labels.',
    example: examples('longLabel'),
  }),
} satisfies DocsStates

export const api = uiPages.Segments
