import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/DecimalField.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const copy = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'DecimalField preserves exact decimal values, including trailing zeros.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" />'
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
      "import { DecimalField } from '@quarelle/ui'\n\n<DecimalField\n  label=\"Weight\"\n  defaultValue=\"12.50\"\n  format={{ style: 'unit', unit: 'kilogram' }}\n/>",
  }),
  customUnit: guide.state({
    title: { ru: 'Своя единица измерения', en: 'Custom unit' },
    description:
      'For labels outside the `Intl` unit list, pass localized text in `format.label`. Forms and callbacks receive only the numeric value.',
    example:
      "import { DecimalField } from '@quarelle/ui'\n\n<DecimalField\n  label=\"Price per square meter\"\n  defaultValue=\"250.00\"\n  format={{ style: 'unit', label: 'RUB/m²' }}\n/>",
  }),
  form: guide.state({
    title: { ru: 'Отправка и сброс формы', en: 'Submitting and resetting' },
    description:
      'Use `onSubmit` to save the whole form. `requestSubmit()` submits the current valid value without moving focus. Leaving the field later can still trigger `onValueCommitted`. Save in one handler to avoid duplicate requests. Clicking Reset restores `defaultValue` without committing the edit. For a controlled field, set `value` in `onReset`. Tabbing out of the field commits a valid edit before the button is activated.',
    example:
      '<Form\n  onSubmit={event => {\n    event.preventDefault()\n    save(new FormData(event.currentTarget).get(\'amount\'))\n  }}\n>\n  <DecimalField\n    name="amount"\n    label="Amount"\n    defaultValue="12.50"\n    min="0"\n    maxFractionDigits={2}\n    required\n  />\n  <Button type="submit">Apply</Button>\n  <Button type="reset" variant="ghost">Reset</Button>\n</Form>',
  }),
  events: guide.state({
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description:
      'Typing, step buttons and arrow keys report valid changes through `onValueChange`. Press Enter in the input or move focus outside the group to trigger `onValueCommitted` once. Escape undoes the entire edit.',
    example:
      "import { useState } from 'react'\nimport { DecimalField } from '@quarelle/ui'\n\nfunction Editor() {\n  const [value, setValue] = useState<string | null>('12.50')\n  const [saved, save] = useState<string | null>('12.50')\n\n  return (\n    <>\n      <DecimalField\n        label=\"Weight\"\n        value={value}\n        onValueChange={setValue}\n        onValueCommitted={save}\n      />\n      <output>{JSON.stringify(value)}</output>\n      <output>{JSON.stringify(saved)}</output>\n    </>\n  )\n}",
  }),
  formatting: guide.state({
    title: { ru: 'Региональный формат', en: 'Regional format' },
    description:
      '`locale` determines grouping and decimal separators. Paste numbers in the field’s format. An edit in progress retains its original separators until committed.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField label="ru-RU" locale="ru-RU" defaultValue={\'1234567.5\'} minFractionDigits={2} />\n  <DecimalField label="en-US" locale="en-US" defaultValue={\'1234567.5\'} minFractionDigits={2} />\n</>',
  }),
  currency: guide.state({
    title: { ru: 'Валюта', en: 'Currency' },
    description:
      '`currency` identifies the currency. `locale` controls symbol placement and separators. Set `currencyDisplay` to `code` in `format` to avoid ambiguous symbols. Forms and callbacks receive only the decimal string.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField\n    label="ru-RU"\n    locale="ru-RU"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\' }}\n  />\n  <DecimalField\n    label="en-US"\n    locale="en-US"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\' }}\n  />\n  <DecimalField\n    label="en-US · USD"\n    locale="en-US"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\', currencyDisplay: \'code\' }}\n  />\n</>',
  }),
  currencyPrecision: guide.state({
    title: { ru: 'Точность суммы', en: 'Currency precision' },
    description:
      'The default step is 1 for JPY, 0.01 for USD and 0.001 for KWD. `maxFractionDigits` sets the allowed precision and default step. Use `step` to override the step separately. Changing currency preserves the amount and flags excess decimal places.',
    example:
      "import { DecimalField } from '@quarelle/ui'\n\n<>\n  <DecimalField label=\"JPY\" defaultValue=\"12\" format={{ style: 'currency', currency: 'JPY' }} />\n  <DecimalField label=\"USD\" defaultValue=\"12\" format={{ style: 'currency', currency: 'USD' }} />\n  <DecimalField label=\"KWD\" defaultValue=\"12\" format={{ style: 'currency', currency: 'KWD' }} />\n</>",
  }),
  currencyPaste: guide.state({
    title: { ru: 'Вставка суммы', en: 'Pasting an amount' },
    description:
      'Select the entire amount and paste `$1,234.50`, `1234.50 USD` or `1234.50`. The field rejects other currencies and keeps the original amount.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField\n  label="USD"\n  locale="en-US"\n  defaultValue="12"\n  format={{ style: \'currency\', currency: \'USD\' }}\n/>',
  }),
  percent: guide.state({
    title: { ru: 'Проценты', en: 'Percentages' },
    description:
      'Use `format={{ style: \'percent\' }}` for a ratio of `"0.125"`. If the application stores `"12.5"`, add `format={{ style: \'unit\', unit: \'percent\' }}`. Enter 15 in each field and press Enter. The first returns `"0.15"`, the second returns `"15"`.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField\n    label="Ratio"\n    defaultValue="0.125"\n    format={{ style: \'percent\' }}\n  />\n  <DecimalField\n    label="Percentage"\n    defaultValue="12.5"\n    format={{ style: \'unit\', unit: \'percent\' }}\n  />\n</>',
  }),
  percentPrecision: guide.state({
    title: {
      ru: 'Шаг и точность процентов',
      en: 'Percentage step and precision',
    },
    description:
      'Bounds and steps use ratios. A step of 0.01 adds one percentage point. Precision applies to the displayed percentage. Select the entire value and paste `12.50%` or `12.50`. Both return `"0.1250"`.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField\n  label="Rate"\n  format={{ style: \'percent\' }}\n  defaultValue="0.125"\n  min="0"\n  max="1"\n  minFractionDigits={2}\n  maxFractionDigits={2}\n/>',
  }),
  limits: guide.state({
    title: { ru: 'Диапазон и шаг', en: 'Range and step' },
    description:
      'Use ↑ and ↓ or the buttons to step. The final step stops at the limit. Typed values within the range may fall between steps.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12" min="0" max="20" step="5" />',
  }),
  precision: guide.state({
    title: { ru: 'Точность', en: 'Precision' },
    description:
      '`minFractionDigits` pads the display after commit. `maxFractionDigits` limits typed decimal places, including trailing zeros. Excess digits remain visible for correction.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" minFractionDigits={2} maxFractionDigits={2} />',
  }),
  exactStep: guide.state({
    title: { ru: 'Шаг без округления', en: 'Exact step' },
    description:
      'The string preserves every digit and trailing zero. Add one hundredth to a value beyond the JavaScript safe integer range, then subtract it again.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="9007199254740993.01" step="0.01" />',
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. A narrow field keeps the unit after the ellipsis. Hover or tab into the field to see the full value. While editing, the text scrolls with the caret. Press plus or minus to see the last digits after a step.',
    example:
      "import { DecimalField } from '@quarelle/ui'\n\n<div style={{ width: 184, maxWidth: '100%' }}>\n  <DecimalField\n    label=\"Price per square meter of floor space\"\n    defaultValue=\"123456789012345.00\"\n    format={{ style: 'unit', label: 'RUB/m²' }}\n  />\n</div>",
  }),
  required: guide.state({
    title: { ru: 'Обязательное поле', en: 'Required field' },
    description:
      'An empty field blocks form submission. Press Enter to see the error, then type a number. Arrow keys still work when the step buttons are hidden.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" required showStepper={false} />',
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка', en: 'Invalid value' },
    description:
      'Enter a value outside the range and press Enter or leave the group to see the error. The error stays visible until the number is in range. Press Escape to cancel the edit. For an application error, set `invalid` and link the message with `aria-describedby`.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="20" max="12" />',
  }),
  readOnly: guide.state({
    title: { ru: 'Только для чтения', en: 'Read only' },
    description:
      'The value can be selected and copied. Buttons and arrow keys cannot change it.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" readOnly />',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: 'Tab skips the field and the form omits its value.',
    example:
      'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" disabled />',
  }),
} satisfies DocsStates

export const api = uiPages.DecimalField
