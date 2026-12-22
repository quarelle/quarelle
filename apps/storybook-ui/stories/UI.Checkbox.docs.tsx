import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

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
    ru: 'Клавиша `Tab` переводит фокус на флажок, пробел меняет выбор. Без видимой подписи задайте доступное имя через `label`.',
    en: 'Press `Tab` to focus the checkbox and Space to change the selection. Supply `label` when there is no visible label.',
  },
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Флажок позволяет выбрать один или несколько независимых пунктов.',
    en: 'A checkbox lets people select an option independently of other options.',
  },
  example: {
    ru: <Source language="tsx" code={usageExample('Добавить график')} />,
    en: <Source language="tsx" code={usageExample('Add chart')} />,
  },
  variantCode: {
    ru: variantCode('Добавить график'),
    en: variantCode('Add chart'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Пустой флажок означает, что пункт не выбран. Галочка подтверждает выбор. Черта в общем флажке показывает, что выбрана часть группы.',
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
  label: {
    title: { ru: 'Подпись', en: 'Visible label' },
    description: {
      ru: 'Передайте подпись через `children`. Флажок выровнен по первой строке. Нажатие на любую строку или промежуток рядом с флажком меняет выбор. Размещайте ссылки и кнопки отдельно. Смена подписи или подсказки сохраняет фокус.',
      en: 'Pass the label as `children`. The checkbox aligns with the first line. Click any line or the gap beside the checkbox to toggle it. Keep links and buttons outside the label. Changing the label or tooltip preserves focus.',
    },
    example: {
      ru: labelExample('Добавить в отчёт график за текущий месяц'),
      en: labelExample('Include a chart for the current month in the report'),
    },
  },
  indeterminate: {
    title: { ru: 'Частичный выбор', en: 'Partial selection' },
    description: {
      ru: 'Если выбрана часть группы, задайте общему флажку `indeterminate`. По нажатию на него можно выбрать все пункты, а по повторному нажатию снять выбор.',
      en: 'Derive `indeterminate` from the selected items in the group. When only some items are selected, the group checkbox can select them all. A second press clears the selection.',
    },
    example: {
      ru: indeterminateExample(
        'Добавить график',
        'Добавить таблицу',
        'Добавить всё',
      ),
      en: indeterminateExample('Add chart', 'Add table', 'Add all'),
    },
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read-only' },
    description: {
      ru: 'В режиме `readOnly` флажок служит статическим индикатором. Клавиша Tab пропускает его. `ref` указывает на индикатор. В доступном имени укажите и название пункта, и результат выбора.',
      en: 'With `readOnly`, the checkbox becomes a static indicator that Tab skips. The `ref` points to the indicator. Include the option name and its selection state in the accessible name.',
    },
    example: {
      ru: readOnlyExample('График добавлен', 'Таблица не добавлена'),
      en: readOnlyExample('Chart included', 'Table excluded'),
    },
  },
  disabled: {
    title: { ru: 'Недоступный выбор', en: 'Disabled' },
    description: {
      ru: 'Если пункт временно недоступен, задайте `disabled` и объясните причину рядом. Флажок и подпись перестают реагировать на нажатие.',
      en: 'When an option is temporarily unavailable, set `disabled` and explain why nearby. Neither the box nor the label toggles the option.',
    },
    example: {
      ru: disabledExample('Добавить график', 'Для графика пока нет данных.'),
      en: disabledExample('Add chart', 'No chart data yet.'),
    },
  },
  invalid: {
    title: { ru: 'Ошибка выбора', en: 'Validation error' },
    description: {
      ru: 'Если выбор нарушает правило формы, `invalid` выделяет рамку флажка. Оставьте флажок доступным для исправления и свяжите его с сообщением через `aria-describedby`.',
      en: 'When a selection fails validation, `invalid` highlights the checkbox border. Keep the checkbox editable and connect it to the error message with `aria-describedby`.',
    },
    example: {
      ru: invalidExample('Добавить график', 'Для этого отчёта нужен график.'),
      en: invalidExample('Add chart', 'This report requires a chart.'),
    },
  },
  tooltip: {
    title: { ru: 'Подсказка', en: 'Tooltip' },
    description: {
      ru: 'В подсказке можно уточнить, как выбор повлияет на результат. Сам пункт должен быть понятен по подписи и без подсказки.',
      en: 'A tooltip can explain how the choice affects the result. The label should identify the option on its own.',
    },
    example: {
      ru: tooltipExample(
        'Добавить график',
        'На графике будут данные за текущий месяц.',
      ),
      en: tooltipExample(
        'Add chart',
        'The chart will show data for the current month.',
      ),
    },
  },
} satisfies DocsStates

export const api = {
  Checkbox: {
    checked: field.checked,
    indeterminate: [
      'Показывает частичный выбор.',
      'Displays a mixed selection.',
      'false',
    ],
    children: field.caption,
    label: [
      'Доступное имя. По умолчанию берётся из подписи.',
      'Accessible name. Falls back to the visible label.',
      'children',
    ],
    tooltip: ['Дополнительная подсказка.', 'Additional hint.'],
    onCheckedChange: [
      'Получает новое значение и исходное событие, если оно доступно.',
      'Receives the next value and the original event when available.',
    ],
    disabled: field.disabled,
    readOnly: [
      'Показывает значение как статический индикатор без фокуса.',
      'Displays a static, non-focusable indicator.',
      'false',
    ],
    invalid: [
      'Отмечает ошибку проверки.',
      'Marks a validation error.',
      'false',
    ],
    'aria-describedby': [
      'ID элементов, описывающих поле или ошибку.',
      'IDs of elements describing the field or error.',
    ],
    'aria-keyshortcuts': [
      'Названия доступных сочетаний клавиш.',
      'Names of available keyboard shortcuts.',
    ],
    tabIndex: [
      'Участие в обходе клавишей Tab.',
      'Participation in the tab order.',
    ],
    onFocus: ['Получение фокуса.', 'Called on focus.'],
    onBlur: ['Потеря фокуса.', 'Called on blur.'],
    onKeyDown: [
      'Нажатие клавиши в фокусе.',
      'Called on keydown while focused.',
    ],
    className: field.className,
  },
} satisfies ApiSections
