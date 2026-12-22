import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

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
const examples = (mode: Mode) => ({
  ru: example(mode, 'Формат выгрузки', 'Сохранить в', 'Имя файла'),
  en: example(mode, 'Export format', 'Save as', 'File name'),
})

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
    ru: 'Дайте группе доступное имя. При входе по Tab фокус получает выбранный доступный вариант. Если пункт в фокусе исчезает, фокус переходит к выбранному или ближайшему доступному варианту. Стрелки меняют выбор.',
    en: 'Give the group an accessible name. Tab enters on the selected available option. If the focused option disappears, focus moves to the selected option or an available neighbor. Arrow keys change the selection.',
  },
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Группа радиокнопок позволяет выбрать один вариант из нескольких.',
    en: 'A radio group lets people select one of several mutually exclusive options.',
  },
  example: {
    ru: usage('Формат выгрузки', 'Сохранить в'),
    en: usage('Export format', 'Save as'),
  },
  variantCode: {
    ru: variantCode('Формат выгрузки', 'Сохранить в'),
    en: variantCode('Export format', 'Save as'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Видимые подписи помогают сравнить варианты. Радиокнопки без подписей подходят, когда каждый вариант уже назван в строке или заголовке таблицы.',
    en: 'Visible labels help people compare options. Omit them when a row or column heading already identifies each option.',
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  label: {
    title: { ru: 'Подпись', en: 'Visible label' },
    description: {
      ru: 'Передайте название варианта в `children` радиокнопки. Кружок остаётся у первой строки. Нажатие на любую строку подписи или промежуток рядом с ней выбирает этот вариант.',
      en: 'Pass the option name as `children`. The radio button aligns with the first line. Click any line of the label or the gap beside it to select the option.',
    },
    example: {
      ru: `<RadioGroup aria-label="Формат выгрузки" defaultValue="PDF">
  <RadioGroup.Item value="PDF">PDF для печати</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">XLSX с формулами и форматированием ячеек</RadioGroup.Item>
  <RadioGroup.Item value="CSV">CSV для импорта</RadioGroup.Item>
</RadioGroup>`,
      en: `<RadioGroup aria-label="Export format" defaultValue="PDF">
  <RadioGroup.Item value="PDF">PDF for printing</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">XLSX with formulas and cell formatting</RadioGroup.Item>
  <RadioGroup.Item value="CSV">CSV for import</RadioGroup.Item>
</RadioGroup>`,
    },
  },
  controlled: {
    title: { ru: 'Управление выбором', en: 'Controlled selection' },
    description: {
      ru: 'Если от выбора зависит другая часть интерфейса, храните значение в приложении и передавайте его в `RadioGroup` через `value`. Для начального выбора достаточно `defaultValue`.',
      en: 'When another part of the interface depends on the selection, store it in the application and pass it to `RadioGroup` as `value`. Use `defaultValue` for an initial selection only.',
    },
    example: examples('controlled'),
  },
  typed: {
    title: { ru: 'Типизированные значения', en: 'Typed values' },
    description: {
      ru: 'Для чисел, логических значений, смешанных ключей и узких строковых типов используйте `Item` из функции. Обработчик получает исходные ключи. Если у группы есть `name` и возможны нестроковые ключи, задайте `getFormValue`. Каждый ключ должен давать уникальную и стабильную строку.',
      en: 'Use the supplied `Item` for numbers, booleans, mixed keys or string literal unions. Change handlers receive the original keys. If you set `name` and allow non-string keys, supply `getFormValue`. Return a unique, stable string for each key.',
    },
    example: {
      ru: `<RadioGroup<number>
  aria-label="Формат выгрузки"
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
      en: `<RadioGroup<number>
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
    },
  },
  form: {
    title: { ru: 'Проверка и сброс формы', en: 'Validation and reset' },
    description: {
      ru: 'Если выбор обязателен, укажите `required`. При отправке без выбора `Form` покажет одну ошибку и переведёт фокус на первый доступный вариант. `name` нужен для передачи значения в `FormData`. Сброс возвращает `defaultValue` или снимает выбор. В управляемой группе значение задаёт приложение.',
      en: 'Set `required` to require a selection. On an empty submission, `Form` shows one error and focuses the first available option. Use `name` to include the selection in `FormData`. Reset restores `defaultValue` or clears the selection. Controlled groups follow the application value.',
    },
    example: {
      ru: `<Form onSubmit={saveFormat}>
  <RadioGroup required name="format" aria-label="Формат выгрузки">
    <RadioGroup.Item value="PDF">PDF</RadioGroup.Item>
    <RadioGroup.Item value="XLSX">XLSX</RadioGroup.Item>
    <RadioGroup.Item value="CSV">CSV</RadioGroup.Item>
  </RadioGroup>
  <Button type="submit">Сохранить</Button>
  <Button type="reset" variant="ghost">Сбросить</Button>
</Form>`,
      en: `<Form onSubmit={saveFormat}>
  <RadioGroup required name="format" aria-label="Export format">
    <RadioGroup.Item value="PDF">PDF</RadioGroup.Item>
    <RadioGroup.Item value="XLSX">XLSX</RadioGroup.Item>
    <RadioGroup.Item value="CSV">CSV</RadioGroup.Item>
  </RadioGroup>
  <Button type="submit">Save</Button>
  <Button type="reset" variant="ghost">Reset</Button>
</Form>`,
    },
  },
  disabled: {
    title: { ru: 'Недоступный вариант', en: 'Disabled option' },
    description: {
      ru: 'Если недоступен один вариант, задайте `disabled` только у соответствующей радиокнопки. При перемещении стрелками фокус пропустит её. Остальные варианты останутся доступны.',
      en: 'Set `disabled` on an individual radio button to make just that option unavailable. Arrow keys skip it and the other options remain selectable.',
    },
    example: examples('disabled'),
  },
  disabledGroup: {
    title: { ru: 'Недоступная группа', en: 'Disabled group' },
    description: {
      ru: 'Задайте `disabled` у `RadioGroup`, когда недоступны все варианты. Клавиша Tab по-прежнему переводит фокус на выбранный вариант. Изменить выбор нельзя.',
      en: 'Set `disabled` on `RadioGroup` when all options are unavailable. Tab still focuses the selected option. The selection cannot change.',
    },
    example: examples('disabledGroup'),
  },
  readOnly: {
    title: { ru: 'Только чтение', en: 'Read-only' },
    description: {
      ru: 'Режим `readOnly` позволяет просмотреть варианты, сохранив текущее значение. Стрелки перемещают фокус, а отметка остаётся у выбранного варианта.',
      en: 'Use `readOnly` to let people review options while preserving the selection. Arrow keys move focus and the selected option stays marked.',
    },
    example: examples('readOnly'),
  },
} satisfies DocsStates

export const api = {
  RadioGroup: {
    children: [
      'Строковые пункты RadioGroup.Item или функция с типизированным Item.',
      'String RadioGroup.Item options or a function receiving a typed Item.',
    ],
    getFormValue: [
      'Для группы с name преобразует ключ в строку. Обязательно для чисел и логических значений.',
      'Serializes a key for a named group. Required for numeric and boolean keys.',
    ],
    value: [
      'Значение выбранного варианта при управлении из приложения.',
      'Selected value when controlled by the application.',
    ],
    defaultValue: [
      'Начальный выбор при внутреннем управлении.',
      'Initial uncontrolled selection.',
    ],
    onValueChange: [
      'Получает (value, details) с исходным ключом. Чтобы сохранить прежний выбор, вызовите details.cancel() до выхода из обработчика.',
      'Receives (value, details) with the original key. Call details.cancel() before returning to keep the previous selection.',
    ],
    'aria-label': field.ariaLabel,
    'aria-labelledby': field.labelledBy,
    disabled: field.disabled,
    readOnly: field.readOnly,
    required: field.required,
    name: field.name,
    form: field.form,
    inputRef: field.inputRef,
    className: field.className,
    style: field.style,
  },
  RadioGroupItem: {
    value: [
      'Значение, передаваемое группе при выборе.',
      'Value reported to the group when selected.',
    ],
    children: field.caption,
    'aria-label': field.ariaLabel,
    disabled: field.disabled,
    readOnly: field.readOnly,
    required: field.required,
    inputRef: field.inputRef,
    nativeButton: field.nativeButton,
    render: field.render,
    className: field.className,
    style: field.style,
  },
} satisfies ApiSections
