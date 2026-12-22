import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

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
    ru: 'Назовите группу через `aria-label` или свяжите её с видимым заголовком через `aria-labelledby`. При входе по Tab фокус получает выбранный доступный вариант. Если пункт в фокусе исчезает, фокус переходит к выбранному или ближайшему доступному варианту. Стрелки меняют выбор.',
    en: 'Name the group with `aria-label` or reference a visible heading with `aria-labelledby`. Tab enters on the selected available option. If the focused option disappears, focus moves to the selected option or an available neighbor. Arrow keys change the selection.',
  },
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Сегменты объединяют несколько вариантов в одну строку и позволяют выбрать один из них.',
    en: 'A segmented control presents mutually exclusive options in a single row and highlights the current selection.',
  },
  example: { ru: usage('Формат выгрузки'), en: usage('Export format') },
  variantCode: {
    ru: variantCode('Формат выгрузки'),
    en: variantCode('Export format'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Сегменты подходят для коротких подписей, которые легко сравнить в одной строке. Для развёрнутых названий подойдёт группа радиокнопок. Если каждый вариант ведёт на отдельную страницу, выберите `SegmentedLinks`.',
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
const examples = (mode: Parameters<typeof example>[0]) => ({
  ru: example(mode, 'Формат выгрузки', 'Книга Excel (XLSX)'),
  en: example(mode, 'Export format', 'Excel workbook (XLSX)'),
})
export const states = {
  disabledOption: {
    title: { ru: 'Недоступный вариант', en: 'Disabled option' },
    description: {
      ru: 'Свойство `disabled` у отдельного варианта исключает его из выбора. Стрелки пропускают недоступный сегмент и переводят выбор на следующий доступный.',
      en: 'Set `disabled` on an individual option to make it unavailable. Arrow keys skip that segment and select the next available one.',
    },
    example: examples('disabledOption'),
  },
  disabled: {
    title: { ru: 'Недоступная группа', en: 'Disabled group' },
    description: {
      ru: 'Если менять выбор временно нельзя, задайте `disabled` у всей группы. Рамка остаётся на выбранном сегменте. Нажатия и клавиши со стрелками не меняют значение.',
      en: 'Set `disabled` on the group to lock the selection temporarily. The selected segment keeps its border. Clicks and arrow keys leave the value unchanged.',
    },
    example: examples('disabled'),
  },
  longLabel: {
    title: { ru: 'Если подпись не помещается', en: 'When a label overflows' },
    description: {
      ru: 'Группа растёт по самой длинной подписи. Оставляйте место для полных названий на всех языках. При ограниченной ширине появляется многоточие. Наведение или фокус с клавиатуры показывают полный текст. Варианты должны различаться без подсказки. Для длинных названий используйте группу радиокнопок.',
      en: 'The longest label sets the width of each segment. Allow enough space for every translation. When space is limited, clipped labels end in an ellipsis. Hover or focus a segment with the keyboard to read its full label. Keep options distinct without relying on tooltips. Use a radio group for long labels.',
    },
    example: examples('longLabel'),
  },
} satisfies DocsStates

export const api = {
  Segments: {
    value: ['Значение выбранного сегмента.', 'Value of the selected segment.'],
    options: ['Сегменты в порядке отображения.', 'Segments in display order.'],
    onValueChange: [
      'Получает выбранное значение. Обновите value в приложении.',
      'Receives the selected value. Update value in the application.',
    ],
    'aria-label': field.ariaLabel,
    'aria-labelledby': field.labelledBy,
    disabled: field.disabled,
    className: field.className,
    'data-testid': [
      'Идентификатор группы для тестов.',
      'Test ID of the group.',
    ],
  },
  SegmentOption: {
    value: [
      'Уникальная строка, по которой определяется выбор.',
      'Unique string identifying the selection.',
    ],
    label: ['Видимое содержимое сегмента.', 'Visible segment content.'],
    disabled: [
      'Исключает сегмент из выбора.',
      'Prevents selecting this segment.',
      'false',
    ],
  },
} satisfies ApiSections
