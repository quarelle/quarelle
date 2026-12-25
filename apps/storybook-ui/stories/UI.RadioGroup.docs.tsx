import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/RadioGroup.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const usage = (name: string, action: string) => (
  <Source
    language="tsx"
    code={`import { RadioGroup } from '@quarelle/ui'

export function ExportFormat() {
  return (
    <RadioGroup aria-label="${name}" defaultValue="PDF">
      <RadioGroup.Item value="PDF" aria-label="${action} PDF" />
      <RadioGroup.Item value="XLSX" aria-label="${action} XLSX" />
      <RadioGroup.Item value="CSV" aria-label="${action} CSV" />
    </RadioGroup>
  )
}`}
  />
)

type Mode = 'controlled' | 'disabled' | 'disabledGroup' | 'readOnly'
function example(mode: Mode, name: string, action: string, file: string) {
  const options = ['PDF', 'XLSX', 'CSV']
    .map(
      format =>
        `  <RadioGroup.Item value="${format}"${mode === 'disabled' && format === 'XLSX' ? ' disabled' : ''}>${action} ${format}</RadioGroup.Item>`,
    )
    .join('\n')
  if (mode === 'controlled')
    return `const [format, setFormat] = useState('PDF')

return (
  <>
    <RadioGroup
      aria-label="${name}"
      value={format}
      onValueChange={setFormat}
    >
${options
  .split('\n')
  .map(line => '    ' + line)
  .join('\n')}
    </RadioGroup>
    <output>${file} — report.{format.toLowerCase()}</output>
  </>
)`
  const flag =
    mode === 'disabledGroup'
      ? ' disabled'
      : mode === 'readOnly'
        ? ' readOnly'
        : ''
  return `<RadioGroup aria-label="${name}" defaultValue="PDF"${flag}>
${options}
</RadioGroup>`
}
const examples = (mode: Mode) =>
  example(mode, 'Export format', 'Save as', 'File name')

const variantCode = (label1: string, label2: string) => (
  <Source
    language="tsx"
    code={`<RadioGroup aria-label="${label1}" defaultValue="PDF">
  <RadioGroup.Item value="PDF">${label2} PDF</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">${label2} XLSX</RadioGroup.Item>
  <RadioGroup.Item value="CSV">${label2} CSV</RadioGroup.Item>
</RadioGroup>`}
  />
)

export const radioDocs = {
  accessibilityText: {
    ru: guide.description('Доступность'),
    en: 'Give the group an accessible name. Tab enters on the selected available option. If the focused option disappears, focus moves to the selected option or an available neighbor. Arrow keys change the selection.',
  },
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A radio group lets people select one of several mutually exclusive options.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: usage('Export format', 'Save as'),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Export format', 'Save as'),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Visible labels help people compare options. Omit them when a row or column heading already identifies each option.',
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  label: guide.state({
    title: { ru: 'Подпись', en: 'Visible label' },
    description:
      'Pass the option name as `children`. The radio button aligns with the first line. Click any line of the label or the gap beside it to select the option.',
    example: `<RadioGroup aria-label="Export format" defaultValue="PDF">
  <RadioGroup.Item value="PDF">PDF for printing</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">XLSX with formulas and cell formatting</RadioGroup.Item>
  <RadioGroup.Item value="CSV">CSV for import</RadioGroup.Item>
</RadioGroup>`,
  }),
  controlled: guide.state({
    title: { ru: 'Управление выбором', en: 'Controlled selection' },
    description:
      'When another part of the interface depends on the selection, store it in the application and pass it to `RadioGroup` as `value`. Use `defaultValue` for an initial selection only.',
    example: examples('controlled'),
  }),
  typed: guide.state({
    title: { ru: 'Типизированные значения', en: 'Typed values' },
    description:
      'Use the supplied `Item` for numbers, booleans, mixed keys or string literal unions. Change handlers receive the original keys. If you set `name` and allow non-string keys, supply `getFormValue`. Return a unique, stable string for each key.',
    example: `<RadioGroup<number>
  aria-label="Export format"
  name="format"
  defaultValue={1}
  getFormValue={id => 'format-' + id}
>
  {Item => (
    <>
      <Item value={1}>PDF</Item>
      <Item value={2}>XLSX</Item>
    </>
  )}
</RadioGroup>`,
  }),
  form: guide.state({
    title: { ru: 'Проверка и сброс формы', en: 'Validation and reset' },
    description:
      'Set `required` to require a selection. On an empty submission, `Form` shows one error and focuses the first available option. Use `name` to include the selection in `FormData`. Reset restores `defaultValue` or clears the selection. Controlled groups follow the application value.',
    example: `<Form onSubmit={saveFormat}>
  <RadioGroup required name="format" aria-label="Export format">
    <RadioGroup.Item value="PDF">PDF</RadioGroup.Item>
    <RadioGroup.Item value="XLSX">XLSX</RadioGroup.Item>
    <RadioGroup.Item value="CSV">CSV</RadioGroup.Item>
  </RadioGroup>
  <Button type="submit">Save</Button>
  <Button type="reset" variant="ghost">Reset</Button>
</Form>`,
  }),
  disabled: guide.state({
    title: { ru: 'Недоступный вариант', en: 'Disabled option' },
    description:
      'Set `disabled` on an individual radio button to make just that option unavailable. Arrow keys skip it and the other options remain selectable.',
    example: examples('disabled'),
  }),
  disabledGroup: guide.state({
    title: { ru: 'Недоступная группа', en: 'Disabled group' },
    description:
      'Set `disabled` on `RadioGroup` when all options are unavailable. Tab still focuses the selected option. The selection cannot change.',
    example: examples('disabledGroup'),
  }),
  readOnly: guide.state({
    title: { ru: 'Только чтение', en: 'Read-only' },
    description:
      'Use `readOnly` to let people review options while preserving the selection. Arrow keys move focus and the selected option stays marked.',
    example: examples('readOnly'),
  }),
} satisfies DocsStates

export const api = uiPages.RadioGroup
