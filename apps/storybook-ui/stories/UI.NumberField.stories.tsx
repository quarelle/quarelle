import { NumericForm } from './__mocks__/NumericForm'
import { WidthComparison } from './__mocks__/WidthComparison'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { useArgs } from 'storybook/preview-api'
import { NumberField, type NumberFieldProps } from '@quarelle/ui'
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

function Example(props: NumberFieldProps) {
  const lang = useStoryLocale()
  return (
    <div style={{ width: 230, maxWidth: '100%' }}>
      <NumberField
        label={lang === 'ru' ? 'Количество' : 'Quantity'}
        lang={lang}
        {...props}
      />
    </div>
  )
}

function PlaygroundField(props: NumberFieldProps) {
  const local = useFieldPlayground(props.value)
  return <Example {...props} {...local} />
}

const meta = {
  title: 'Quarelle/UI Kit/NumberField',
  id: 'tessera-ui-numberfield',
  component: NumberField,
  args: {
    value: 12,
    showStepper: true,
    useGrouping: true,
    minFractionDigits: 0,
    disabled: false,
    readOnly: false,
    invalid: false,
    required: false,
  },
  argTypes: {
    format: {
      control: 'select',
      options: ['decimal', 'kilogram', 'percent unit', 'percent'],
      mapping: {
        decimal: undefined,
        kilogram: { style: 'unit', unit: 'kilogram' },
        'percent unit': { style: 'unit', unit: 'percent' },
        percent: { style: 'percent' },
      },
    },
    value: { control: 'number' },
    step: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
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
} satisfies Meta<typeof NumberField>
export default meta
type Story = StoryObj<typeof meta>
export const NumberFieldPlayground: Story = {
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
export const NumberFieldVariants: Story = {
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
                cells: [<Example key="buttons" defaultValue={12} />],
              },
              {
                label: ru ? 'Без кнопок' : 'Without buttons',
                cells: [
                  <Example key="plain" defaultValue={12} showStepper={false} />,
                ],
              },
            ]}
          />
        </div>
      </UiCanvas>
    )
  },
}

const costRow = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  whiteSpace: 'normal',
} as const

function EventsExample() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [quantity, setQuantity] = useState<number | null>(2)
  const [confirmed, setConfirmed] = useState<number | null>(2)
  const unitPrice = 100
  const money = new Intl.NumberFormat(ru ? 'ru-RU' : 'en-US', {
    style: 'currency',
    currency: ru ? 'RUB' : 'USD',
    maximumFractionDigits: 0,
  })
  const total = (count: number | null) =>
    count === null ? '—' : money.format(count * unitPrice)

  return (
    <UiCanvas>
      <div
        style={{
          ...storyCaption,
          display: 'grid',
          gap: 8,
          width: 280,
          maxWidth: '100%',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <NumberField
          lang={lang}
          label={ru ? 'Количество' : 'Quantity'}
          min={0}
          max={9999}
          maxFractionDigits={0}
          value={quantity}
          onValueChange={setQuantity}
          onValueCommitted={setConfirmed}
        />
        <div style={costRow}>
          {ru ? 'Цена за штуку' : 'Unit price'}
          <span>{money.format(unitPrice)}</span>
        </div>
        <output style={costRow}>
          {ru ? 'Предварительная стоимость' : 'Estimated total'}
          <span>{total(quantity)}</span>
        </output>
        <output style={costRow}>
          {ru ? 'Подтверждённая стоимость' : 'Confirmed total'}
          <span>{total(confirmed)}</span>
        </output>
      </div>
    </UiCanvas>
  )
}

export const NumberFieldComposition: Story = {
  name: 'Composition',
  parameters: noControls(),
  render: function Composition() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <Example
          label={ru ? 'Масса' : 'Weight'}
          defaultValue={12}
          format={{ style: 'unit', unit: 'kilogram' }}
        />
      </UiCanvas>
    )
  },
}
export const NumberFieldCustomUnit: Story = {
  name: 'Custom unit',
  parameters: noControls(),
  render: function CustomUnit() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <Example
          label={ru ? 'Количество' : 'Quantity'}
          defaultValue={12}
          format={{ style: 'unit', label: ru ? 'шт.' : 'pcs' }}
        />
      </UiCanvas>
    )
  },
}
export const NumberFieldEvents: Story = {
  name: 'Events',
  parameters: noControls(),
  render: () => <EventsExample />,
}
export const NumberFieldForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: () => <NumericForm />,
}
export const NumberFieldFormatting: Story = {
  name: 'Formatting',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.formats}>
        <Example
          label="ru-RU"
          locale="ru-RU"
          defaultValue={1234567.5}
          minFractionDigits={2}
        />
        <Example
          label="en-US"
          locale="en-US"
          defaultValue={1234567.5}
          minFractionDigits={2}
        />
      </div>
    </UiCanvas>
  ),
}

export const NumberFieldPercent: Story = {
  name: 'Percent',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <PercentComparison ratio={0.125} amount={12.5}>
        {props => <Example {...props} />}
      </PercentComparison>
    </UiCanvas>
  ),
}
export const NumberFieldPercentPrecision: Story = {
  name: 'Percent precision',
  parameters: noControls(),
  render: function Precision() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <Example
          label={ru ? 'Ставка' : 'Rate'}
          format={{ style: 'percent' }}
          defaultValue={0.125}
          min={0}
          max={1}
          minFractionDigits={2}
          maxFractionDigits={2}
        />
      </UiCanvas>
    )
  },
}
export const NumberFieldLimits: Story = {
  name: 'Limits',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue={12} min={0} max={20} step={5} />
    </UiCanvas>
  ),
}
export const NumberFieldPrecision: Story = {
  name: 'Precision',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue={12} minFractionDigits={2} maxFractionDigits={2} />
    </UiCanvas>
  ),
}
export const NumberFieldInteger: Story = {
  name: 'Integer',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue={12} maxFractionDigits={0} />
    </UiCanvas>
  ),
}
export const NumberFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <WidthComparison wide={480} limit={184}>
          <NumberField
            lang={ru ? 'ru' : 'en'}
            label={
              ru
                ? 'Масса груза вместе с упаковкой'
                : 'Shipment weight including packaging'
            }
            defaultValue={123456789012345}
            format={{ style: 'unit', unit: 'kilogram' }}
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
export const NumberFieldRequired: Story = {
  name: 'Required',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example required showStepper={false} />
    </UiCanvas>
  ),
}
export const NumberFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue={20} max={12} />
    </UiCanvas>
  ),
}
export const NumberFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue={12} readOnly />
    </UiCanvas>
  ),
}
export const NumberFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example defaultValue={12} disabled />
    </UiCanvas>
  ),
}
