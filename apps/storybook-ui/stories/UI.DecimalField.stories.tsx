import { NumericForm } from './__mocks__/NumericForm'
import { WidthComparison } from './__mocks__/WidthComparison'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { useArgs } from 'storybook/preview-api'
import { DecimalField, type DecimalFieldProps } from '@quarelle/ui'
import { PercentComparison } from './__mocks__/PercentComparison'
import { useFieldPlayground } from './__mocks__/useFieldPlayground'
import styles from './__mocks__/NumericFields.module.css'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

function Example(props: DecimalFieldProps) {
  const lang = useStoryLocale()
  return (
    <div style={{ width: 290, maxWidth: '100%' }}>
      <DecimalField
        label={lang === 'ru' ? 'Масса' : 'Weight'}
        lang={lang}
        {...props}
      />
    </div>
  )
}

function PlaygroundField(props: DecimalFieldProps) {
  const local = useFieldPlayground(props.value)
  return <Example {...props} {...local} />
}

const meta = {
  title: 'Quarelle/UI Kit/DecimalField',
  id: 'tessera-ui-decimalfield',
  component: DecimalField,
  args: {
    value: '12.50',

    showStepper: true,
    useGrouping: true,

    disabled: false,
    readOnly: false,
    invalid: false,
    required: false,
  },
  argTypes: {
    format: {
      control: 'select',
      options: [
        'decimal',
        'kilogram',
        'percent unit',
        'percent',
        'USD',
        'RUB',
        'JPY',
        'KWD',
        'USD code',
      ],
      mapping: {
        decimal: undefined,
        kilogram: { style: 'unit', unit: 'kilogram' },
        'percent unit': { style: 'unit', unit: 'percent' },
        percent: { style: 'percent' },
        USD: { style: 'currency', currency: 'USD' },
        RUB: { style: 'currency', currency: 'RUB' },
        JPY: { style: 'currency', currency: 'JPY' },
        KWD: { style: 'currency', currency: 'KWD' },
        'USD code': {
          style: 'currency',
          currency: 'USD',
          currencyDisplay: 'code',
        },
      },
    },
    value: { control: 'text' },
    step: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
    minFractionDigits: {
      control: { type: 'number', min: 0, max: 100, step: 1 },
    },
    maxFractionDigits: { control: { type: 'number', min: 0, step: 1 } },
    locale: { control: 'select', options: ['ru-RU', 'en-US'] },
    showStepper: { control: 'boolean' },
    useGrouping: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    required: { control: 'boolean' },
  },
} satisfies Meta<typeof DecimalField>
export default meta
type Story = StoryObj<typeof meta>
export const DecimalFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'min',
    'max',
    'step',
    'minFractionDigits',
    'maxFractionDigits',
    'locale',
    'format',
    'useGrouping',
    'showStepper',
    'readOnly',
    'disabled',
    'invalid',
    'required',
  ),
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <PlaygroundField
          {...args}
          onValueCommitted={value => updateArgs({ value })}
        />
      </UiCanvas>
    )
  },
}
export const DecimalFieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div className={styles.matrix}>
          <VariantGrid
            rows={[
              {
                label: ru ? 'С кнопками' : 'With buttons',
                cells: [<Example key="buttons" defaultValue="12.50" />],
              },
              {
                label: ru ? 'Без кнопок' : 'Without buttons',
                cells: [
                  <Example
                    key="plain"
                    defaultValue="12.50"
                    showStepper={false}
                  />,
                ],
              },
            ]}
          />
        </div>
      </UiCanvas>
    )
  },
}

function EventsExample() {
  const ru = useStoryLocale() === 'ru'
  const [value, setValue] = useState<string | null>('12.50')
  const [saved, save] = useState<string | null>('12.50')
  return (
    <UiCanvas>
      <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
        <Example
          value={value}
          onValueChange={setValue}
          onValueCommitted={save}
        />
        <output style={storyCaption}>
          {ru ? 'Значение' : 'Value'} · <code>{JSON.stringify(value)}</code>
        </output>
        <output style={storyCaption}>
          {ru ? 'Подтверждено' : 'Committed'} ·{' '}
          <code>{JSON.stringify(saved)}</code>
        </output>
      </div>
    </UiCanvas>
  )
}
export const DecimalFieldComposition: Story = {
  name: 'Composition',
  parameters: noControls(),
  render: function Composition() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <Example
          label={ru ? 'Масса' : 'Weight'}
          defaultValue="12.50"
          format={{ style: 'unit', unit: 'kilogram' }}
        />
      </UiCanvas>
    )
  },
}
export const DecimalFieldCustomUnit: Story = {
  name: 'Custom unit',
  parameters: noControls(),
  render: function CustomUnit() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <Example
          label={ru ? 'Цена за квадратный метр' : 'Price per square meter'}
          defaultValue="250.00"
          format={{ style: 'unit', label: ru ? '₽/м²' : 'RUB/m²' }}
        />
      </UiCanvas>
    )
  },
}
export const DecimalFieldEvents: Story = {
  name: 'Events',
  parameters: noControls(),
  render: () => <EventsExample />,
}
export const DecimalFieldForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: () => <NumericForm decimal />,
}
export const DecimalFieldFormatting: Story = {
  name: 'Formatting',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.formats}>
        <Example
          label="ru-RU"
          locale="ru-RU"
          defaultValue="1234567.5"
          minFractionDigits={2}
        />
        <Example
          label="en-US"
          locale="en-US"
          defaultValue="1234567.5"
          minFractionDigits={2}
        />
      </div>
    </UiCanvas>
  ),
}
export const DecimalFieldCurrency: Story = {
  name: 'Currency',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.formats}>
        <Example
          label="ru-RU"
          locale="ru-RU"
          defaultValue="-1234.5"
          format={{ style: 'currency', currency: 'USD' }}
        />
        <Example
          label="en-US"
          locale="en-US"
          defaultValue="-1234.5"
          format={{ style: 'currency', currency: 'USD' }}
        />
        <Example
          label="en-US · USD"
          locale="en-US"
          defaultValue="-1234.5"
          format={{
            style: 'currency',
            currency: 'USD',
            currencyDisplay: 'code',
          }}
        />
      </div>
    </UiCanvas>
  ),
}
export const DecimalFieldCurrencyPrecision: Story = {
  name: 'Currency precision',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.formats}>
        <Example
          label="JPY"
          defaultValue="12"
          format={{ style: 'currency', currency: 'JPY' }}
        />
        <Example
          label="USD"
          defaultValue="12"
          format={{ style: 'currency', currency: 'USD' }}
        />
        <Example
          label="KWD"
          defaultValue="12"
          format={{ style: 'currency', currency: 'KWD' }}
        />
      </div>
    </UiCanvas>
  ),
}
export const DecimalFieldCurrencyPaste: Story = {
  name: 'Currency paste',
  parameters: noControls(),
  render: function Paste() {
    const ru = useStoryLocale() === 'ru'
    const currency = ru ? 'RUB' : 'USD'
    return (
      <UiCanvas>
        <Example
          label={currency}
          locale={ru ? 'ru-RU' : 'en-US'}
          defaultValue="12"
          format={{ style: 'currency', currency }}
        />
      </UiCanvas>
    )
  },
}

export const DecimalFieldPercent: Story = {
  name: 'Percent',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <PercentComparison ratio="0.125" amount="12.5">
        {props => <Example {...props} />}
      </PercentComparison>
    </UiCanvas>
  ),
}
export const DecimalFieldPercentPrecision: Story = {
  name: 'Percent precision',
  parameters: noControls(),
  render: function Precision() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <Example
          label={ru ? 'Ставка' : 'Rate'}
          format={{ style: 'percent' }}
          defaultValue="0.125"
          min="0"
          max="1"
          minFractionDigits={2}
          maxFractionDigits={2}
        />
      </UiCanvas>
    )
  },
}
export const DecimalFieldLimits: Story = {
  name: 'Limits',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue="12" min="0" max="20" step="5" />
    </UiCanvas>
  ),
}
export const DecimalFieldPrecision: Story = {
  name: 'Precision',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example
        defaultValue="12.50"
        minFractionDigits={2}
        maxFractionDigits={2}
      />
    </UiCanvas>
  ),
}
export const DecimalFieldExactStep: Story = {
  name: 'Exact step',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue="9007199254740993.01" step="0.01" />
    </UiCanvas>
  ),
}
export const DecimalFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <WidthComparison wide={480} limit={184}>
          <DecimalField
            lang={ru ? 'ru' : 'en'}
            label={
              ru
                ? 'Стоимость квадратного метра помещения'
                : 'Price per square meter of floor space'
            }
            defaultValue="123456789012345.00"
            format={{ style: 'unit', label: ru ? '₽/м²' : 'RUB/m²' }}
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
export const DecimalFieldRequired: Story = {
  name: 'Required',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example required showStepper={false} />
    </UiCanvas>
  ),
}
export const DecimalFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue="20" max="12" />
    </UiCanvas>
  ),
}
export const DecimalFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue="12.50" readOnly />
    </UiCanvas>
  ),
}
export const DecimalFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue="12.50" disabled />
    </UiCanvas>
  ),
}
