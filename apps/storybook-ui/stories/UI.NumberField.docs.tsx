import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/NumberField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const costExample = `import { useState } from 'react'
import { NumberField } from '@quarelle/ui'

const unitPrice = 100
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function total(count: number | null) {
  return count === null ? '—' : money.format(count * unitPrice)
}

function Order() {
  const [quantity, setQuantity] = useState<number | null>(2)
  const [confirmed, setConfirmed] = useState<number | null>(2)

  return (
    <>
      <NumberField
        label="Quantity"
        min={0}
        max={9999}
        maxFractionDigits={0}
        value={quantity}
        onValueChange={setQuantity}
        onValueCommitted={setConfirmed}
      />
      <p>Unit price · {money.format(unitPrice)}</p>
      <p>Estimated total · <output>{total(quantity)}</output></p>
      <p>Confirmed total · <output>{total(confirmed)}</output></p>
    </>
  )
}`

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'NumberField accepts typed numbers and lets users adjust them by a step.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  composition: guide.state({
    title: { ru: 'Единицы измерения', en: 'Units' },
    description:
      'Choose a unit with `unit`. The field displays it next to the number using `locale`. Paste a number alone or with the matching unit. The application handles conversions.',
    example:
      "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Weight\"\n  defaultValue={12}\n  format={{ style: 'unit', unit: 'kilogram' }}\n/>",
  }),
  customUnit: guide.state({
    title: { ru: 'Своя единица измерения', en: 'Custom unit' },
    description:
      'For labels outside the `Intl` unit list, pass localized text in `format.label`. Forms and callbacks receive only the numeric value.',
    example:
      "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Quantity\"\n  defaultValue={12}\n  format={{ style: 'unit', label: 'pcs' }}\n/>",
  }),
  form: guide.state({
    title: { ru: 'Отправка и сброс формы', en: 'Submitting and resetting' },
    description:
      'Use `onSubmit` to save the whole form. `requestSubmit()` submits the current valid value without moving focus. Leaving the field later can still trigger `onValueCommitted`. Save in one handler to avoid duplicate requests. Clicking Reset restores `defaultValue` without committing the edit. For a controlled field, set `value` in `onReset`. Tabbing out of the field commits a valid edit before the button is activated.',
    example:
      '<Form\n  onSubmit={event => {\n    event.preventDefault()\n    save(new FormData(event.currentTarget).get(\'amount\'))\n  }}\n>\n  <NumberField\n    name="amount"\n    label="Quantity"\n    defaultValue={12}\n    min={0}\n    maxFractionDigits={0}\n    required\n  />\n  <Button type="submit">Apply</Button>\n  <Button type="reset" variant="ghost">Reset</Button>\n</Form>',
  }),
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description:
      'Press + three times. The estimated total rises from $200 to $500 while the confirmed total stays at $200. Press Enter in the input or move focus outside the group to confirm. Escape undoes the entire edit.',
    example: costExample,
  }),
  formatting: guide.state({
    title: { ru: 'Региональный формат', en: 'Regional format' },
    description:
      '`locale` determines grouping and decimal separators. Paste numbers in the field’s format. An edit in progress retains its original separators until committed.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<>\n  <NumberField label="ru-RU" locale="ru-RU" defaultValue={1234567.5} minFractionDigits={2} />\n  <NumberField label="en-US" locale="en-US" defaultValue={1234567.5} minFractionDigits={2} />\n</>',
  }),
  percent: guide.state({
    title: { ru: 'Проценты', en: 'Percentages' },
    description:
      "Use `format={{ style: 'percent' }}` for a ratio of `0.125`. If the application stores `12.5`, add `format={{ style: 'unit', unit: 'percent' }}`. Enter 15 in each field and press Enter. The first returns `0.15`, the second returns `15`.",
    example:
      "import { NumberField } from '@quarelle/ui'\n\n<>\n  <NumberField\n    label=\"Ratio\"\n    defaultValue={0.125}\n    format={{ style: 'percent' }}\n  />\n  <NumberField\n    label=\"Percentage\"\n    defaultValue={12.5}\n    format={{ style: 'unit', unit: 'percent' }}\n  />\n</>",
  }),
  percentPrecision: guide.state({
    title: {
      ru: 'Шаг и точность процентов',
      en: 'Percentage step and precision',
    },
    description:
      'Bounds and steps use ratios. A step of 0.01 adds one percentage point. Precision applies to the displayed percentage. Select the entire value and paste `12.50%` or `12.50`. Both return `0.125`.',
    example:
      "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Rate\"\n  format={{ style: 'percent' }}\n  defaultValue={0.125}\n  min={0}\n  max={1}\n  minFractionDigits={2}\n  maxFractionDigits={2}\n/>",
  }),
  limits: guide.state({
    title: { ru: 'Диапазон и шаг', en: 'Range and step' },
    description:
      'Use ↑ and ↓ or the buttons to step. The final step stops at the limit. Typed values within the range may fall between steps.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} min={0} max={20} step={5} />',
  }),
  precision: guide.state({
    title: { ru: 'Точность', en: 'Precision' },
    description:
      '`minFractionDigits` pads the display after commit. `maxFractionDigits` limits typed decimal places, including trailing zeros. Excess digits remain visible for correction.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} minFractionDigits={2} maxFractionDigits={2} />',
  }),
  integer: guide.state({
    title: { ru: 'Целые числа', en: 'Whole numbers' },
    description:
      'Set `maxFractionDigits={0}` to accept whole numbers only. A step of 1 still allows fractions. Use DecimalField for values that would lose precision.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} maxFractionDigits={0} />',
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. A narrow field keeps the unit after the ellipsis. Hover or tab into the field to see the full value. While editing, the text scrolls with the caret. Press plus or minus to see the last digits after a step.',
    example:
      "import { NumberField } from '@quarelle/ui'\n\n<div style={{ width: 184, maxWidth: '100%' }}>\n  <NumberField\n    label=\"Shipment weight including packaging\"\n    defaultValue={123456789012345}\n    format={{ style: 'unit', unit: 'kilogram' }}\n  />\n</div>",
  }),
  required: guide.state({
    title: { ru: 'Обязательное поле', en: 'Required field' },
    description:
      'An empty field blocks form submission. Press Enter to see the error, then type a number. Arrow keys still work when the step buttons are hidden.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" required showStepper={false} />',
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка', en: 'Invalid value' },
    description:
      'Enter a value outside the range and press Enter or leave the group to see the error. The error stays visible until the number is in range. Press Escape to cancel the edit. For an application error, set `invalid` and link the message with `aria-describedby`.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={20} max={12} />',
  }),
  readOnly: guide.state({
    title: { ru: 'Только для чтения', en: 'Read only' },
    description:
      'The value can be selected and copied. Buttons and arrow keys cannot change it.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} readOnly />',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: 'Tab skips the field and the form omits its value.',
    example:
      'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} disabled />',
  }),
} satisfies DocsStates

export const api = uiPages.NumberField
