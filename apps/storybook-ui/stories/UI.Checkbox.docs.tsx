import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Checkbox.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const usageExample = (chart: string) => `import { useState } from 'react'
import { Checkbox } from '@quarelle/ui'

export function ReportChoice() {
  const [selected, setSelected] = useState(false)
  return (
    <Checkbox
      checked={selected}
      onCheckedChange={setSelected}
      label="${chart}"
    />
  )
}`

const variantCode = (label1: string) => (
  <Source
    language="tsx"
    code={`<>
  <Checkbox label="${label1}" checked={selected} onCheckedChange={setSelected} />
  <Checkbox checked={includeChart} onCheckedChange={setIncludeChart}>
    ${label1}
  </Checkbox>
</>`}
  />
)

export const checkboxDocs = {
  accessibilityText: {
    ru: guide.description('Доступность'),
    en: 'Press `Tab` to focus the checkbox and Space to change the selection. Supply `label` when there is no visible label.',
  },
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A checkbox lets people select an option independently of other options.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: <Source language="tsx" code={usageExample('Add chart')} />,
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Add chart'),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'An empty box marks an unselected item. A check mark indicates selection. A dash in a group checkbox means that some items are selected.',
  },
} satisfies Record<string, DocsTranslation>

const labelExample = (
  chart: string,
) => `<Checkbox checked={selected} onCheckedChange={setSelected}>
  ${chart}
</Checkbox>`

const indeterminateExample = (
  chart: string,
  tableLabel: string,
  all: string,
) => `const [chart, setChart] = useState(true)
const [table, setTable] = useState(false)

return (
  <>
    <Checkbox
      checked={chart && table}
      indeterminate={chart !== table}
      onCheckedChange={next => {
        setChart(next)
        setTable(next)
      }}
    >
      ${all}
    </Checkbox>
    <Checkbox checked={chart} onCheckedChange={setChart}>
      ${chart}
    </Checkbox>
    <Checkbox checked={table} onCheckedChange={setTable}>
      ${tableLabel}
    </Checkbox>
  </>
)`

const readOnlyExample = (chart: string, tableLabel: string) => `<>
  <Checkbox readOnly checked>
    ${chart}
  </Checkbox>
  <Checkbox readOnly checked={false}>
    ${tableLabel}
  </Checkbox>
</>`

const disabledExample = (
  chart: string,
  tableLabel: string,
) => `const reasonId = useId()

return (
  <>
    <Checkbox checked={false} disabled aria-describedby={reasonId}>
      ${chart}
    </Checkbox>
    <span id={reasonId}>${tableLabel}</span>
  </>
)`

const invalidExample = (
  chart: string,
  tableLabel: string,
) => `const [selected, setSelected] = useState(false)
const errorId = useId()

return (
  <>
    <Checkbox
      checked={selected}
      invalid={!selected}
      aria-describedby={selected ? undefined : errorId}
      onCheckedChange={setSelected}
    >
      ${chart}
    </Checkbox>
    {!selected && <span id={errorId}>${tableLabel}</span>}
  </>
)`

const tooltipExample = (chart: string, tableLabel: string) => `<Checkbox
  tooltip="${tableLabel}"
  checked={selected}
  onCheckedChange={setSelected}
>
  ${chart}
</Checkbox>`

export const states = {
  label: guide.state({
    title: { ru: 'Подпись', en: 'Visible label' },
    description:
      'Pass the label as `children`. The checkbox aligns with the first line. Click any line or the gap beside the checkbox to toggle it. Keep links and buttons outside the label. Changing the label or tooltip preserves focus.',
    example: labelExample(
      'Include a chart for the current month in the report',
    ),
  }),
  indeterminate: guide.state({
    title: { ru: 'Частичный выбор', en: 'Partial selection' },
    description:
      'Derive `indeterminate` from the selected items in the group. When only some items are selected, the group checkbox can select them all. A second press clears the selection.',
    example: indeterminateExample('Add chart', 'Add table', 'Add all'),
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read-only' },
    description:
      'With `readOnly`, the checkbox becomes a static indicator that Tab skips. The `ref` points to the indicator. Include the option name and its selection state in the accessible name.',
    example: readOnlyExample('Chart included', 'Table excluded'),
  }),
  disabled: guide.state({
    title: { ru: 'Недоступный выбор', en: 'Disabled' },
    description:
      'When an option is temporarily unavailable, set `disabled` and explain why nearby. Neither the box nor the label toggles the option.',
    example: disabledExample('Add chart', 'No chart data yet.'),
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка выбора', en: 'Validation error' },
    description:
      'When a selection fails validation, `invalid` highlights the checkbox border. Keep the checkbox editable and connect it to the error message with `aria-describedby`.',
    example: invalidExample('Add chart', 'This report requires a chart.'),
  }),
  tooltip: guide.state({
    title: { ru: 'Подсказка', en: 'Tooltip' },
    description:
      'A tooltip can explain how the choice affects the result. The label should identify the option on its own.',
    example: tooltipExample(
      'Add chart',
      'The chart will show data for the current month.',
    ),
  }),
} satisfies DocsStates

export const api = uiPages.Checkbox
